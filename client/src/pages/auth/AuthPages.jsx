import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Atom, ArrowRight, KeyRound, Mail, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import Navbar from '../../components/layout/Navbar.jsx';
import { authAPI } from '../../services/api.js';
import { errorMessage } from '../../services/api.js';
import { useApp } from '../../context/useApp.js';
import GoogleButton from '../../components/auth/GoogleButton.jsx';

const Shell = ({ children, title, subtitle }) => {
  const { t } = useApp();
  return <div className="min-h-screen bg-ivory"><Navbar />
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2 md:px-8 md:py-20">
      <div className="hidden flex-col justify-between rounded-4xl bg-forest p-10 text-white md:flex">
        <div><div className="flex items-center gap-3"><div className="rounded-2xl bg-gold p-2.5 text-pine"><Atom size={22} /></div>
          <span className="font-display text-2xl">CHEMVERSE</span></div>
          <h2 className="mt-12 font-display text-4xl leading-tight">{t('A whole universe of chemistry, in your hands.')}</h2>
          <p className="mt-5 text-white/65">{t('ShellIntro')}</p></div>
        <div className="grid grid-cols-3 gap-3">{[['3D', Atom], ['AI', Sparkles], ['Safe', ShieldCheck]].map(([l, I]) => <div key={l} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center"><I size={20} className="mx-auto text-gold" /><p className="mt-2 text-xs text-white/70">{l}</p></div>)}</div>
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-md py-4">
        <p className="eyebrow">CHEMVERSE · ACCOUNT</p><h1 className="mt-3 font-display text-4xl font-semibold text-pine">{title}</h1>
        <p className="mt-2 text-sm text-pine/55">{subtitle}</p><div className="mt-8">{children}</div>
      </motion.div>
    </div>
  </div>;
};

const Err = ({ error }) => error ? <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{error}</div> : null;

export function Login() {
  const { signIn, toast, t } = useApp();
  const nav = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { const u = await signIn(form); toast(`${t('Welcome back')}, ${u.fullName.split(' ')[0]}!`); nav(u.role === 'admin' && u.email === 'nuurtren@gmail.com' ? '/adminNurmuhammad' : '/dashboard'); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };
  return <Shell title={t('welcomeBack')} subtitle={t('mySpace')}>
    <Err error={error} />
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label">{t('emailPhone')}</label><input className="input" required value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} placeholder="you@example.com or +998901234567" /></div>
      <div><label className="label">{t('password')}</label><input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" /></div>
      <div className="text-right"><Link to="/forgot" className="text-xs font-semibold text-emerald">{t('Forgot password?')}</Link></div>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : <>Log in <ArrowRight size={16} /></>}</button>
    </form>
    <GoogleButton />
    <p className="mt-6 text-center text-sm text-pine/55">New here? <Link to="/register" className="font-bold text-emerald">{t('Create an account')}</Link></p>
  </Shell>;
}

export function Register() {
  const { toast, t } = useApp();
  const nav = useNavigate();
  const [channel, setChannel] = useState('email');
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const d = channel === 'email'
        ? await authAPI.registerEmail({ fullName: form.fullName, email: form.email, password: form.password })
        : await authAPI.registerPhone({ fullName: form.fullName, phone: form.phone, password: form.password });
      toast(t('Account created. Verify to continue.'));
      nav('/verify', { state: { identifier: channel === 'email' ? form.email : form.phone, channel, devCode: d.devCode } });
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };
  return <Shell title={t('createAccount')} subtitle={t('heroSub')}>
    <div className="mb-6 flex gap-2 rounded-2xl bg-cream p-1.5">
      {[['email', Mail, 'Email'], ['phone', Phone, 'Phone']].map(([c, I, l]) => <button key={c} onClick={() => setChannel(c)} className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold ${channel === c ? 'bg-white text-pine shadow-soft' : 'text-pine/50'}`}><I size={15} /> {l}</button>)}
    </div>
    <Err error={error} />
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label">Full name</label><input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
      {channel === 'email' ? <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        : <div><label className="label">{t('Phone number')}</label><input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998901234567" /></div>}
      <div><label className="label">{t('Password')}</label><input className="input" type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={t('At least 8 chars with a number')} /></div>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : <>Create account <ArrowRight size={16} /></>}</button>
    </form>
    <GoogleButton />
    <p className="mt-6 text-center text-sm text-pine/55">Already a student? <Link to="/login" className="font-bold text-emerald">Log in</Link></p>
  </Shell>;
}

export function Verify() {
  const loc = useLocation();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { toast, setUser, t } = useApp();
  const [identifier, setIdentifier] = useState(loc.state?.identifier || params.get('identifier') || '');
  const [channel, setChannel] = useState(loc.state?.channel || params.get('channel') || 'email');
  const [code, setCode] = useState(loc.state?.devCode || '');
  const [hint, setHint] = useState(loc.state?.devCode ? 'Development code (not delivered):' : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { const d = await authAPI.verify({ identifier, code, channel }); localStorage.setItem('cv_access', d.access); localStorage.setItem('cv_refresh', d.refresh); setUser(d.user); toast(t('Verified! Welcome to CHEMVERSE.')); nav('/dashboard'); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };
  const resend = async () => { try { const d = await authAPI.resend({ identifier, channel }); if (d.devCode) { setCode(d.devCode); setHint(t('Development code (not delivered):')); } toast('New code sent.'); } catch (err) { setError(errorMessage(err)); } };
  return <Shell title={t('verify')} subtitle={`${t('messages')}: ${channel}`}>
    <Err error={error} />
    {hint && <p className="mb-4 rounded-2xl bg-mint p-3 text-xs text-emerald">{hint} <b className="tracking-widest">{code}</b></p>}
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label">{t('Email or phone')}</label><input className="input" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} /></div>
      <div><label className="label">{t('Verification code')}</label><input className="input text-center text-2xl font-bold tracking-[0.4em]" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></div>
      <button className="btn-primary w-full" disabled={busy || code.length !== 6}>{busy ? 'Verifying…' : 'Verify & continue'}</button>
    </form>
    <button onClick={resend} className="mt-5 text-sm font-semibold text-emerald">{t('Resend code')}</button>
  </Shell>;
}

export function Forgot() {
  const nav = useNavigate();
  const [identifier, setId] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setBusy(true); setError(''); try { const d = await authAPI.forgot(identifier); toast(t('Reset code sent.')); nav('/reset', { state: { identifier, devCode: d.devCode } }); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); } };
  const { toast } = useApp();
  return <Shell title={t('Reset your password')} subtitle="We'll send a 6-digit code to your email or phone.">
    <Err error={error} /><form onSubmit={submit} className="space-y-4">
      <div><label className="label">{t('Email or phone')}</label><input className="input" required value={identifier} onChange={(e) => setId(e.target.value)} /></div>
      <button className="btn-primary w-full" disabled={busy}>{t('Send reset code')}</button></form>
    <p className="mt-6 text-center"><Link to="/login" className="text-sm font-semibold text-emerald">{t('Back to login')}</Link></p>
  </Shell>;
}

export function Reset() {
  const loc = useLocation(); const nav = useNavigate(); const { toast } = useApp();
  const [form, setForm] = useState({ identifier: loc.state?.identifier || '', code: loc.state?.devCode || '', newPassword: '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setBusy(true); setError(''); try { await authAPI.reset(form); toast('Password reset. Log in now.'); nav('/login'); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); } };
  return <Shell title={t('Choose a new password')} subtitle={t('Enter the code and your new password.')}>
    <Err error={error} /><form onSubmit={submit} className="space-y-4">
      <div><label className="label">{t('Email or phone')}</label><input className="input" required value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} /></div>
      <div><label className="label">{t('Reset code')}</label><input className="input" required maxLength={6} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
      <div><label className="label">{t('New password')}</label><input className="input" type="password" required minLength={8} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} /></div>
      <button className="btn-primary w-full" disabled={busy}>{t('Reset password')}</button></form>
  </Shell>;
}
