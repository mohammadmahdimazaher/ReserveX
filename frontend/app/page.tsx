'use client';

import { useEffect, useMemo, useState } from 'react';

type Business = { id: number; name: string; slug: string; description: string; timezone: string; };
const API = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '');

export default function Home() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/businesses/`, { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) throw new Error('دریافت اطلاعات در حال حاضر ممکن نیست.');
        return response.json();
      })
      .then((data) => setBusinesses(Array.isArray(data) ? data : (data.results || [])))
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'ارتباط با سرور برقرار نشد.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const filtered = useMemo(() => businesses.filter((item) => `${item.name} ${item.description}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [businesses, query]);

  return <main>
    <header className="topbar"><a className="brand" href="#home" aria-label="ReserveX"><span className="brand-mark">R</span><span>Reserve<span className="brand-accent">X</span></span></a><nav><a href="#discover">کشف کسب‌وکارها</a><a href="#steps">راهنمای رزرو</a><a href="#owners">برای کسب‌وکارها</a></nav><div className="actions"><a href="http://127.0.0.1:8000/admin/" className="login">ورود مدیریت</a><a className="button dark" href="#owners">شروع همکاری <span>↗</span></a></div></header>
    <section className="hero" id="home"><div className="hero-copy"><span className="eyebrow"><i/> زمانت ارزشمنده</span><h1>برای کارهای مهم،<br/><em>وقت رزرو کن.</em></h1><p>کسب‌وکار موردنظرت رو پیدا کن، خدماتش رو ببین و زمان مناسب رو آنلاین انتخاب کن. ساده، شفاف و بدون تماس.</p><div className="search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="نام کسب‌وکار یا خدمت..." aria-label="جستجوی کسب‌وکار"/></div><div className="hero-meta"><span className="pulse"/> رزرو آنلاین، در زمان دلخواه تو</div></div><div className="hero-visual"><div className="visual-ring ring-a"/><div className="visual-ring ring-b"/><div className="visual-core"><span>R<span>X</span></span><small>YOUR TIME. YOUR CHOICE.</small></div><div className="float-note note-a"><b>۰۱</b><span>انتخاب خدمت</span></div><div className="float-note note-b"><b>۰۲</b><span>انتخاب زمان</span></div></div></section>
    <section className="intro" id="discover"><div><span className="eyebrow">شروع از اینجا</span><h2>جایی برای انتخاب بهتر.</h2><p>فهرست کسب‌وکارهای ثبت‌شده در ReserveX</p></div><span className="count">{businesses.length.toLocaleString('fa-IR')} کسب‌وکار</span></section>
    <section className="directory"><div className="directory-head"><h3>کسب‌وکارها</h3><span>اطلاعات از پایگاه داده زنده دریافت می‌شود</span></div>
      {loading ? <div className="state">در حال دریافت فهرست...</div> : error ? <div className="state"><b>{error}</b><small>مطمئن شو سرور Django در حال اجراست.</small></div> : filtered.length ? <div className="business-grid">{filtered.map((business) => <article className="business-card" key={business.id}><div className="card-mark">⌂</div><div className="card-content"><h4>{business.name}</h4><p>{business.description || 'توضیحاتی برای این کسب‌وکار ثبت نشده است.'}</p><small>{business.timezone || 'منطقه زمانی ثبت نشده'}</small></div><span className="arrow">↗</span></article>)}</div> : <div className="empty"><span>＋</span><h4>{query ? 'نتیجه‌ای پیدا نشد' : 'هنوز کسب‌وکاری ثبت نشده'}</h4><p>{query ? 'عبارت دیگری را جستجو کن.' : 'به‌محض ثبت‌نام و ایجاد کسب‌وکار توسط کاربران، اینجا نمایش داده می‌شود.'}</p></div>}
    </section>
    <section className="steps" id="steps"><div className="section-title"><span className="eyebrow">مسیر ساده رزرو</span><h2>سه قدم تا زمان دلخواهت</h2></div><div className="step-grid"><article><b>۰۱</b><h3>پیدا کن</h3><p>کسب‌وکار و خدمت مناسب رو جستجو کن.</p></article><article><b>۰۲</b><h3>انتخاب کن</h3><p>زمان‌های در دسترس رو بررسی کن.</p></article><article><b>۰۳</b><h3>رزرو کن</h3><p>درخواستت رو ثبت کن و پیگیری کن.</p></article></div></section>
    <section className="owner-cta" id="owners"><div><span className="eyebrow">ویژه صاحبان کسب‌وکار</span><h2>نوبت‌دهی کسب‌وکارت رو ساده کن.</h2><p>خدمات، کارکنان و برنامه کاری رو در یک فضای یکپارچه مدیریت کن.</p></div><a className="button lime" href="mailto:hello@reservex.example">به‌زودی ثبت‌نام کسب‌وکار <span>↗</span></a></section>
    <footer><a className="brand" href="#home"><span className="brand-mark">R</span><span>Reserve<span className="brand-accent">X</span></span></a><span>رزرو آسان، تجربه بهتر.</span><small>© ReserveX</small></footer>
  </main>;
}
