'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type Business = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  timezone?: string;
  email?: string;
  phone?: string;
};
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
        if (!response.ok) throw new Error('دریافت فهرست کسب‌وکارها با مشکل روبه‌رو شد.');
        return response.json();
      })
      .then((data) => setBusinesses(Array.isArray(data) ? data : (data.results || [])))
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'ارتباط با سرور برقرار نشد.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => businesses.filter((item) =>
    `${item.name} ${item.description || ''}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
  ), [businesses, query]);

  return (
    <main>
      <header className="site-header">
        <Link href="/" className="brand" aria-label="ReserveX صفحه اصلی"><span className="brand-symbol">R<span>.</span></span><span>Reserve<span className="brand-x">X</span></span></Link>
        <nav className="main-nav" aria-label="ناوبری اصلی"><a href="#discover">کشف خدمات</a><a href="#how">چطور کار می‌کند؟</a><a href="#business">ویژه کسب‌وکارها</a></nav>
        <div className="header-actions"><Link href="/login" className="text-link">ورود</Link><Link href="/register" className="button button-dark">شروع رایگان <span>↗</span></Link></div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> وقتت رو هوشمندانه مدیریت کن</div>
          <h1>قرار بعدی‌ات،<br /><em>فقط چند کلیک</em> فاصله دارد.</h1>
          <p>خدمات موردنیازت رو پیدا کن، زمان‌های مناسب رو ببین و بدون تماس تلفنی رزروت رو ثبت کن. ساده، سریع و شفاف.</p>
          <div className="hero-search"><span className="search-icon">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="نام کسب‌وکار یا خدمت رو جستجو کن..." aria-label="جستجوی کسب‌وکارها" /><a href="#discover" aria-label="رفتن به نتایج">←</a></div>
          <div className="hero-proof"><span className="proof-check">✓</span> رزرو آنلاین در هر ساعت از شبانه‌روز <i /> بدون تماس و انتظار</div>
        </div>
        <div className="hero-art" aria-label="تصویرسازی رزرو آنلاین">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-card art-card-back"><span className="art-card-label">YOUR SCHEDULE</span><div className="mini-calendar"><b>دوشنبه</b><strong>۲۴</strong><span>آذر ۱۴۰۵</span></div><div className="mini-lines"><i /><i /><i /></div></div>
          <div className="art-card art-card-front"><div className="calendar-top"><span>رزرو شما</span><b>● تأیید شده</b></div><div className="calendar-date"><strong>۱۰:۳۰</strong><span>سه‌شنبه، ۲۵ آذر</span></div><div className="calendar-rule" /><div className="calendar-bottom"><span className="avatar-dot">R</span><span>زمان برای تو، انتخاب با تو</span><b>✓</b></div></div>
          <div className="art-stamp"><span>RX</span><small>BOOK<br />BETTER</small></div>
          <div className="art-caption"><b>01 — 02 — 03</b><span>پیدا کن · انتخاب کن · رزرو کن</span></div>
        </div>
      </section>

      <section className="trust-strip"><div><strong>۰۱</strong><span>جستجوی سریع</span></div><i /><div><strong>۰۲</strong><span>زمان‌بندی شفاف</span></div><i /><div><strong>۰۳</strong><span>مدیریت یکپارچه</span></div><i /><div><strong>۰۴</strong><span>رزرو مطمئن</span></div></section>

      <section className="discover-section" id="discover">
        <div className="section-heading"><div><span className="eyebrow">انتخاب با توست</span><h2>کسب‌وکار مناسب رو پیدا کن.</h2><p>از بین مجموعه‌های فعال، گزینه مناسب خودت رو انتخاب کن.</p></div><span className="result-count">{businesses.length.toLocaleString('fa-IR')} مجموعه فعال</span></div>
        <div className="directory-toolbar"><div><span className="toolbar-mark">⌕</span><span>فهرست مجموعه‌ها</span></div><span>به‌روز از پایگاه داده ReserveX</span></div>
        {loading ? <div className="notice-state"><span className="loader" /> در حال دریافت مجموعه‌ها...</div> : error ? <div className="notice-state error-state"><b>{error}</b><small>مطمئن شو سرور Django در حال اجراست و دوباره صفحه رو بارگذاری کن.</small></div> : filtered.length ? (
          <div className="business-grid">{filtered.map((business, index) => (
            <article className="business-card" key={business.id}>
              <div className="business-card-top"><span className="business-index">{String(index + 1).padStart(2, '0')}</span><span className="business-icon">⌂</span></div>
              <h3>{business.name}</h3><p>{business.description || 'برای مشاهده خدمات و زمان‌های قابل رزرو وارد صفحه این مجموعه شو.'}</p>
              <div className="business-card-bottom"><span>{business.timezone || 'رزرو آنلاین'}</span><Link href={`/business/${business.slug}`}>مشاهده و رزرو <b>↗</b></Link></div>
            </article>
          ))}</div>
        ) : <div className="empty-state"><span>＋</span><h3>{query ? 'نتیجه‌ای پیدا نشد' : 'هنوز مجموعه‌ای ثبت نشده'}</h3><p>{query ? 'عبارت جستجو رو تغییر بده و دوباره امتحان کن.' : 'به‌زودی مجموعه‌های فعال اینجا نمایش داده می‌شن.'}</p>{query && <button className="clear-search" onClick={() => setQuery('')}>پاک کردن جستجو</button>}</div>}
      </section>

      <section className="how-section" id="how"><div className="section-heading centered"><div><span className="eyebrow">ساده‌تر از همیشه</span><h2>رزرو در سه قدم.</h2><p>از جستجو تا ثبت نهایی، همه‌چیز روشن و قابل پیگیریه.</p></div></div><div className="steps-grid"><article><span>01</span><div className="step-icon">⌕</div><h3>جستجو کن</h3><p>مجموعه و خدمات موردنظرت رو پیدا کن و جزئیاتش رو ببین.</p></article><article><span>02</span><div className="step-icon">◷</div><h3>زمانت رو انتخاب کن</h3><p>زمان مناسب رو بر اساس برنامه کاری مجموعه انتخاب کن.</p></article><article><span>03</span><div className="step-icon">✓</div><h3>رزروت رو ثبت کن</h3><p>درخواستت رو آنلاین ثبت کن و از پنلت پیگیری کن.</p></article></div></section>

      <section className="business-cta" id="business"><div><span className="eyebrow">برای صاحبان کسب‌وکار</span><h2>نوبت‌دهی رو ساده کن.<br /><em>روی رشدت تمرکز کن.</em></h2><p>خدمات، برنامه کاری و رزروهای مشتری‌هات رو در یک پنل مدیریت کن.</p></div><Link href="/dashboard/business" className="button button-lime">ساخت حساب کسب‌وکار <span>↗</span></Link><div className="cta-watermark">RX</div></section>

      <footer className="site-footer"><Link href="/" className="brand"><span className="brand-symbol">R<span>.</span></span><span>Reserve<span className="brand-x">X</span></span></Link><span>رزرو آسان، تجربه بهتر.</span><small>© ۲۰۲۶ ReserveX · تمامی حقوق محفوظ است.</small></footer>
    </main>
  );
}
