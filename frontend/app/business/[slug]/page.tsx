'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';

type Business = { id:number; name:string; slug:string; description:string; timezone:string; email?:string; phone?:string };
type Service = { id:number; business:number; name:string; description:string; duration_minutes:number; price:string; currency:string };
type Staff = { id:number; business:number; name:string };
type Hours = { id:number; business:number; staff:number|null; weekday:number; opens_at:string; closes_at:string; is_closed:boolean };
const API=(process.env.NEXT_PUBLIC_API_URL||'http://127.0.0.1:8000/api/v1').replace(/\/$/,'');
function localDateString(){const date=new Date();return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}

function makeSlots(hours:Hours[], date:string, staffId:string, duration:number) {
  if(!date) return [];
  const day=new Date(`${date}T12:00:00`).getDay();
  const weekday=day===0?6:day-1;
  const staffWindows=staffId?hours.filter(h=>h.weekday===weekday&&h.staff===Number(staffId)):[];
  const dayHours=staffWindows.length?staffWindows.filter(h=>!h.is_closed):hours.filter(h=>h.weekday===weekday&&!h.is_closed&&h.staff===null);
  const slots:string[]=[];
  dayHours.forEach(window=>{
    const [oh,om]=window.opens_at.split(':').map(Number);
    const [ch,cm]=window.closes_at.split(':').map(Number);
    let cursor=oh*60+om, end=ch*60+cm;
    while(cursor+duration<=end){slots.push(`${String(Math.floor(cursor/60)).padStart(2,'0')}:${String(cursor%60).padStart(2,'0')}`);cursor+=30;}
  });
  return [...new Set(slots)].sort();
}

export default function BusinessPage(){
  const params=useParams<{slug:string}>();
  const [business,setBusiness]=useState<Business|null>(null);
  const [services,setServices]=useState<Service[]>([]);
  const [staff,setStaff]=useState<Staff[]>([]);
  const [hours,setHours]=useState<Hours[]>([]);
  const [selectedService,setSelectedService]=useState('');
  const [selectedStaff,setSelectedStaff]=useState('');
  const [date,setDate]=useState('');
  const [time,setTime]=useState('');
  const [note,setNote]=useState('');
  const [loading,setLoading]=useState(true);
  const [submitting,setSubmitting]=useState(false);
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');

  useEffect(()=>{
    const controller=new AbortController();
    async function load(){
      try{
        const response=await fetch(`${API}/businesses/${params.slug}/`,{signal:controller.signal});
        if(!response.ok) throw new Error('این کسب‌وکار پیدا نشد یا در حال حاضر فعال نیست.');
        const item:Business=await response.json();setBusiness(item);
        const [serviceResponse,staffResponse,hoursResponse]=await Promise.all([
          fetch(`${API}/services/?business=${item.id}`,{signal:controller.signal}),
          fetch(`${API}/staff/?business=${item.id}`,{signal:controller.signal}),
          fetch(`${API}/working-hours/?business=${item.id}`,{signal:controller.signal})
        ]);
        if(!serviceResponse.ok||!staffResponse.ok||!hoursResponse.ok) throw new Error('دریافت خدمات یا برنامه کاری ممکن نشد.');
        const [serviceData,staffData,hoursData]=await Promise.all([serviceResponse.json(),staffResponse.json(),hoursResponse.json()]);
        setServices(Array.isArray(serviceData)?serviceData:serviceData.results||[]);
        setStaff(Array.isArray(staffData)?staffData:staffData.results||[]);
        setHours(Array.isArray(hoursData)?hoursData:hoursData.results||[]);
      }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'خطای ارتباط با سرور');}
      finally{if(!controller.signal.aborted)setLoading(false);}
    }
    load();return()=>controller.abort();
  },[params.slug]);

  const selectedDuration=services.find(service=>String(service.id)===selectedService)?.duration_minutes||30;
  const slots=useMemo(()=>makeSlots(hours,date,selectedStaff,selectedDuration),[hours,date,selectedStaff,selectedDuration]);
  async function book(){
    setError('');setSuccess('');
    const token=localStorage.getItem('reservex_access');
    if(!token){window.location.href=`/login?next=${encodeURIComponent(window.location.pathname)}`;return;}
    if(!selectedService||!date||!time){setError('خدمت، تاریخ و ساعت رو انتخاب کن.');return;}
    setSubmitting(true);
    try{
      const startsAt=new Date(`${date}T${time}:00`).toISOString();
      const response=await fetch(`${API}/bookings/`,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({business:business?.id,service:Number(selectedService),staff:selectedStaff?Number(selectedStaff):null,starts_at:startsAt,customer_note:note})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:Array.isArray(data)?data.join('، '):'این زمان قابل رزرو نیست. زمان دیگری رو انتخاب کن.');
      setSuccess('رزروت با موفقیت ثبت شد. از پنل کاربری می‌تونی پیگیریش کنی.');setTime('');
    }catch(e){setError(e instanceof Error?e.message:'ثبت رزرو انجام نشد.');}
    finally{setSubmitting(false);}
  }

  if(loading)return <main className="detail-page"><div className="notice-state"><span className="loader"/>در حال بارگذاری اطلاعات مجموعه...</div></main>;
  if(error&&!business)return <main className="detail-page"><div className="notice-state error-state">{error}<Link href="/">بازگشت به صفحه اصلی</Link></div></main>;
  return <main className="detail-page">
    <header className="detail-header"><Link href="/" className="brand"><span className="brand-symbol">R<span>.</span></span><span>Reserve<span className="brand-x">X</span></span></Link><div><Link href="/">صفحه اصلی</Link><Link href="/dashboard">رزروهای من</Link><Link href="/login">ورود</Link></div></header>
    <section className="business-hero"><div><span className="eyebrow">مجموعه فعال در ReserveX</span><h1>{business?.name}</h1><p>{business?.description||'خدمات و زمان مناسب خودت رو انتخاب کن و رزروت رو آنلاین ثبت کن.'}</p><div className="business-meta"><span>◷ {business?.timezone||'زمان‌بندی آنلاین'}</span>{business?.phone&&<span>☎ {business.phone}</span>}</div></div><div className="business-monogram">{business?.name?.slice(0,1)||'R'}</div></section>
    <div className="booking-layout"><section className="service-panel"><div className="panel-title"><span className="eyebrow">مرحله اول</span><h2>خدمت موردنظرت رو انتخاب کن</h2></div>
      {services.length?services.map(service=><button type="button" key={service.id} onClick={()=>setSelectedService(String(service.id))} className={`service-option ${selectedService===String(service.id)?'selected':''}`}><span className="service-radio">{selectedService===String(service.id)?'✓':''}</span><span className="service-info"><b>{service.name}</b><small>{service.description||'جزئیات بیشتر هنگام مراجعه ارائه می‌شود.'}</small><small>{service.duration_minutes} دقیقه</small></span><strong>{Number(service.price).toLocaleString('fa-IR')} {service.currency}</strong></button>):<div className="notice-state">هنوز خدمتی برای این مجموعه ثبت نشده است.</div>}
      <div className="panel-title date-title"><span className="eyebrow">مرحله دوم</span><h2>روز و ساعت مناسب رو انتخاب کن</h2></div>
      <label className="date-label">تاریخ رزرو<input type="date" min={localDateString()} value={date} onChange={e=>{setDate(e.target.value);setTime('')}}/></label>
      {date&&<div className="time-picker"><span>ساعت‌های کاری قابل انتخاب</span><div>{slots.length?slots.map(slot=><button type="button" key={slot} className={time===slot?'active':''} onClick={()=>setTime(slot)}>{slot}</button>):<small>برای این روز ساعت کاری ثبت نشده است.</small>}</div></div>}
      {staff.length>0&&<label className="date-label staff-label">انتخاب همکار (اختیاری)<select value={selectedStaff} onChange={e=>setSelectedStaff(e.target.value)}><option value="">بدون انتخاب همکار</option>{staff.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></label>}
      <label className="date-label note-label">توضیحات (اختیاری)<textarea rows={3} value={note} onChange={e=>setNote(e.target.value)} placeholder="اگر نکته‌ای هست اینجا بنویس..."/></label>
      {error&&<div className="auth-error" role="alert">{error}</div>}{success&&<div className="auth-success" role="status">{success}<div><Link href="/dashboard">مشاهده رزروها ←</Link></div></div>}
      <button className="auth-submit booking-submit" disabled={submitting||!selectedService||!date||!time} onClick={book}>{submitting?'در حال ثبت رزرو...':'ثبت رزرو'}<span>←</span></button>
    </section><aside className="booking-aside"><span className="eyebrow">رزرو آسان، تجربه بهتر</span><h3>برنامه‌ات رو<br/>دست خودت بگیر.</h3><p>زمان‌های کاری نمایش‌داده‌شده بر اساس برنامه ثبت‌شده مجموعه هستند. ثبت نهایی رزرو پس از بررسی ظرفیت انجام می‌شود.</p><div className="aside-rule"/><div><b>۱</b><span>خدمت رو انتخاب کن</span></div><div><b>۲</b><span>تاریخ و ساعت رو مشخص کن</span></div><div><b>۳</b><span>رزروت رو ثبت و پیگیری کن</span></div></aside></div>
    <footer className="auth-footer">© ReserveX · رزرو آسان، تجربه بهتر</footer>
  </main>;
}
