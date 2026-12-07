'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '');

export default function RegisterPage() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '', username: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const change = (key: string, value: string) => setForm(old => ({ ...old, [key]: value }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch(`${API}/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, username: form.username || form.email.split('@')[0] }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const messages = Object.entries(data).flatMap(([key, value]) =>
          Array.isArray(value) ? value.map(String) : [typeof value === 'string' ? value : JSON.stringify(value)]
        );
        throw new Error(messages.join(' • ') || 'ثبت‌نام انجام نشد. اطلاعات را بررسی کن.');
      }
      setRegistered(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ارتباط با سرور برقرار نشد.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link href="/" className="auth-brand"><span className="brand-mark">R</span>Reserve<span className="brand-accent">X</span></Link>
      <section className="auth-shell">
        <div className="auth-aside">
          <span className="eyebrow">WELCOME TO RESERVEX</span>
          <h1>زمانت رو<br/><em>پس بگیر.</em></h1>
          <p>با ساخت حساب کاربری، رزروها و زمان‌های مهمت رو یک‌جا مدیریت کن.</p>
          <div className="auth-decoration">RX</div>
          <small>YOUR TIME. YOUR CHOICE.</small>
        </div>
        <div className="auth-form-wrap">
          <span className="eyebrow">ساخت حساب کاربری</span>
          <h2>به ReserveX خوش اومدی</h2>
          {registered ? (
            <div className="registration-complete">
              <div className="auth-success" role="status">حساب کاربری با موفقیت ساخته شد. حالا می‌تونی با همین ایمیل و رمزی که انتخاب کردی وارد بشی.</div>
              <Link className="auth-submit" href={`/login?email=${encodeURIComponent(form.email)}&registered=1`}>رفتن به صفحه ورود <span>←</span></Link>
              <Link href="/" className="back-home">بازگشت به صفحه اصلی</Link>
            </div>
          ) : (
            <>
              <p className="auth-subtitle">اطلاعاتت رو وارد کن تا حساب کاربریت ساخته بشه.</p>
              <form className="auth-form" onSubmit={submit}>
                <div className="auth-two">
                  <label>نام<input required value={form.first_name} onChange={e=>change('first_name',e.target.value)} placeholder="نام"/></label>
                  <label>نام خانوادگی<input required value={form.last_name} onChange={e=>change('last_name',e.target.value)} placeholder="نام خانوادگی"/></label>
                </div>
                <label>ایمیل<input type="email" required autoComplete="email" value={form.email} onChange={e=>change('email',e.target.value)} placeholder="name@example.com" dir="ltr"/></label>
                <label>شماره تماس <span className="optional">(اختیاری)</span><input type="tel" autoComplete="tel" value={form.phone} onChange={e=>change('phone',e.target.value)} placeholder="09..." dir="ltr"/></label>
                <label>رمز عبور<input type={showPassword?'text':'password'} required minLength={10} autoComplete="new-password" value={form.password} onChange={e=>change('password',e.target.value)} placeholder="حداقل ۱۰ کاراکتر"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword?'پنهان کن':'نمایش'}</button></label>
                <p className="password-hint">برای امنیت حساب، رمز عبور قوی و حداقل ۱۰ کاراکتری انتخاب کن.</p>
                {error&&<div className="auth-error" role="alert">{error}</div>}
                <button className="auth-submit" disabled={busy}>{busy?'در حال ساخت حساب...':'ساخت حساب کاربری'} <span>←</span></button>
              </form>
              <p className="auth-switch">قبلاً حساب ساختی؟ <Link href="/login">وارد شو</Link></p>
              <Link href="/" className="back-home">بازگشت به صفحه اصلی</Link>
            </>
          )}
        </div>
      </section>
      <footer className="auth-footer">© ReserveX · رزرو آسان، تجربه بهتر</footer>
    </main>
  );
}
