'use client';

import { useMemo, useState } from 'react';

type Category = 'همه' | 'زیبایی و سلامت' | 'ورزش' | 'مشاوره' | 'خدمات تخصصی';
type Place = { name: string; category: Exclude<Category, 'همه'>; description: string; rating: string; duration: string; tone: string; mark: string };

const categories: Category[] = ['همه', 'زیبایی و سلامت', 'ورزش', 'مشاوره', 'خدمات تخصصی'];
const places: Place[] = [
  { name: 'استودیو زیبایی آوید', category: 'زیبایی و سلامت', description: 'مراقبت و زیبایی، با آرامش و دقت', rating: '۴.۹', duration: '۳۰ تا ۹۰ دقیقه', tone: 'peach', mark: '✳' },
  { name: 'باشگاه فیت‌زون', category: 'ورزش', description: 'تمرین خصوصی و برنامه ورزشی', rating: '۴.۸', duration: '۴۵ تا ۶۰ دقیقه', tone: 'mint', mark: '↗' },
  { name: 'کلینیک تندرستی', category: 'زیبایی و سلامت', description: 'خدمات تخصصی سلامت و تندرستی', rating: '۴.۹', duration: '۳۰ دقیقه', tone: 'lavender', mark: '✦' },
];

export default function Home() {
  const [active, setActive] = useState<Category>('همه');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => places.filter((place) => (active === 'همه' || place.category === active) && `${place.name} ${place.category}`.includes(query.trim())), [active, query]);

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="ReserveX صفحه اصلی"><span className="brand-mark">R</span><span>Reserve<span className="brand-accent">X</span></span></a>
        <nav className="nav-links"><a href="#explore">کشف خدمات</a><a href="#how">راهنمای رزرو</a><a href="#business">ویژه کسب‌وکارها</a></nav>
        <div className="nav-actions"><a className="login-link" href="#login">ورود</a><a className="button button-dark button-small" href="#signup">ثبت‌نام</a></div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> وقتشه برای خودت وقت بذاری</span>
          <h1>قرار بعدی‌ات،<br /><span>فقط چند کلیک</span> فاصله داره.</h1>
          <p>از بین بهترین ارائه‌دهندگان خدمات انتخاب کن، زمان مناسب رو پیدا کن و بدون تماس تلفنی رزروت رو قطعی کن.</p>
          <div className="search-panel">
            <label className="search-field"><span>⌕</span><input value={query} onChange={(event) => { setQuery(event.target.value); document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' }); }} placeholder="چه خدمتی دنبالش هستی؟" /></label>
            <a className="button button-primary" href="#explore">جستجوی خدمات <span>←</span></a>
          </div>
          <div className="hero-proof"><div className="avatar-stack"><i>م</i><i>ن</i><i>س</i></div><span>رزرو ساده، تجربه‌ای مطمئن</span><span className="proof-stars">★★★★★</span></div>
        </div>
        <div className="hero-art" aria-label="تصویر گرافیکی رزرو آنلاین"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-sun">R<span>X</span></div><div className="floating-card card-top"><span className="mini-icon">✓</span><span><b>رزرو شما ثبت شد</b><small>همه‌چیز آماده‌ست!</small></span></div><div className="floating-card card-bottom"><span className="calendar-icon">▦</span><span><b>انتخاب زمان دلخواه</b><small>سریع و بدون تماس</small></span></div><div className="art-caption">YOUR TIME. YOUR CHOICE.</div></div>
      </section>

      <section className="trust-strip"><span>یک تجربه ساده برای</span><b>انتخاب آگاهانه</b><i /> <b>رزرو سریع</b><i /> <b>مدیریت زمان</b><span className="trust-note">همه در یک جا</span></section>

      <section className="explore section-wrap" id="explore">
        <div className="section-heading"><div><span className="eyebrow">انتخاب با توست</span><h2>از کجا شروع کنیم؟</h2><p>خدمات موردنظرت رو پیدا کن و برای زمان دلخواهت برنامه‌ریزی کن.</p></div><a className="text-link" href="#all">مشاهده همه خدمات <span>←</span></a></div>
        <div className="category-row">{categories.map((category) => <button key={category} className={`category-chip ${active === category ? 'selected' : ''}`} onClick={() => setActive(category)}>{category}</button>)}</div>
        <div className="place-grid">{filtered.length ? filtered.map((place) => <article className="place-card" key={place.name}><div className={`place-art ${place.tone}`}><span className="place-symbol">{place.mark}</span><span className="place-category">{place.category}</span></div><div className="place-info"><div className="place-title"><h3>{place.name}</h3><span>★ {place.rating}</span></div><p>{place.description}</p><div className="place-footer"><span>◷ {place.duration}</span><a href="#signup">مشاهده و رزرو <b>←</b></a></div></div></article>) : <div className="empty-state">موردی پیدا نشد؛ عبارت دیگه‌ای رو امتحان کن.</div>}</div>
        <p className="demo-note">نمونه نمایشی رابط کاربری — اتصال فهرست کسب‌وکارها به API در مرحله بعد انجام می‌شود.</p>
      </section>

      <section className="how-section" id="how"><div className="section-wrap"><div className="section-heading centered"><span className="eyebrow">فقط سه قدم</span><h2>رزرو کردن، همین‌قدر راحته</h2><p>بدون تماس و معطلی، همه‌چیز شفاف و در دسترسه.</p></div><div className="steps"><div className="step"><span>۰۱</span><h3>خدمتت رو پیدا کن</h3><p>کسب‌وکارها و خدمات مختلف رو بررسی و مقایسه کن.</p></div><div className="step"><span>۰۲</span><h3>زمان مناسب رو انتخاب کن</h3><p>برنامه زمانی رو ببین و ساعت دلخواهت رو انتخاب کن.</p></div><div className="step"><span>۰۳</span><h3>رزروت رو نهایی کن</h3><p>جزئیات رزروت رو ثبت کن و با خیال راحت آماده شو.</p></div></div></div></section>

      <section className="business-cta section-wrap" id="business"><div><span className="eyebrow">برای صاحبان کسب‌وکار</span><h2>زمان بیشتری برای رشد کسب‌وکارت داشته باش.</h2><p>رزروها، خدمات و برنامه کاری رو در یک فضای یکپارچه مدیریت کن.</p></div><a className="button button-light" href="mailto:hello@reservex.example">به‌زودی همراهت هستیم <span>←</span></a></section>

      <footer className="footer"><a className="brand" href="#home"><span className="brand-mark">R</span><span>Reserve<span className="brand-accent">X</span></span></a><span>رزرو آسان، تجربه بهتر.</span><span>© ReserveX</span></footer>
    </main>
  );
}
