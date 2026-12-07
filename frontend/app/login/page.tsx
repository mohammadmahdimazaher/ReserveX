'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1').replace(/\\/$/, '');

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registered, setRegistered] = useState(false);
  useEffect(() => { const params = new URLSearchParams(window.location.search); setEmail(params.get('email') || ''); setRegistered(params.get('registered') === '1'); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const response = await fetch(`${API}/auth/token/`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error('ایمیل یا رمز عبور صحیح نیست.');
      localStorage.setItem('reservex_access', data.access);
      localStorage.setItem('reservex_refresh', data.refresh);
      const next = new URLSearchParams(window.location.search).get('next');\n      window.location.href = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'ارتباط با سرور برقرار نشد.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><Link href="/" className="auth-brand"><span className="brand-mark">R</span>Reserve<span className="brand-accent">X</span></Link><section className="auth-shell"><div className="auth-aside"><span className="eyebrow">WELCOME BACK</span><h1>خوش برگشتی،<br/><em>همه‌چیز مرتبه.</em></h1><p>وارد حساب کاربریت شو و برنامه‌هات رو ادامه بده.</p><div className="auth-decoration">RX</div><small>YOUR TIME. YOUR CHOICE.</small></div><div className="auth-form-wrap"><span className="eyebrow">ورود به حساب</span><h2>دوباره ببینیمت؟</h2><p className="auth-subtitle">ایمیل و رمز عبورت رو وارد کن.</p>{registered&&<div className="auth-success">حسابت با موفقیت ساخته شد. حالا وارد شو.</div>}<form className="auth-form" onSubmit={submit}><label>ایمیل<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" dir="ltr"/></label><label>رمز عبور<input type={showPassword?'text':'password'} required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="رمز عبور"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword?'پنهان کن':'نمایش'}</button></label>{error&&<div className="auth-error" role="alert">{error}</div>}<button className="auth-submit" disabled={busy}>{busy?'در حال ورود...':'ورود به حساب'} <span>←</span></button></form><p className="auth-switch">حساب کاربری نداری؟ <Link href="/register">ثبت‌نام کن</Link></p><Link href="/" className="back-home">بازگشت به صفحه اصلی</Link></div></section><footer className="auth-footer">© ReserveX · رزرو آسان، تجربه بهتر</footer></main>;
}
