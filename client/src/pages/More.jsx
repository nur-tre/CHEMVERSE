import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Bell, Check, Crown, Flame, KeyRound, Medal, Sparkles, Target, Trophy, User, Zap } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { progressAPI, quizAPI, userAPI, contentAPI, remindersAPI } from '../services/api.js';
import { errorMessage } from '../services/api.js';
import { Card, Empty, Loader, Notice, PageHeader, Stat } from '../components/ui/Common.jsx';
import { getRules, saveRules } from '../components/ui/monitorRules.js';

export function ProgressPage() {
  const [d, setD] = useState(null); const [ach, setAch] = useState([]); const [error, setError] = useState(null); const [tab, setTab] = useState('overview'); const { t } = useApp();
  useEffect(() => { Promise.all([progressAPI.overview(), contentAPI.achievements()]).then(([p, a]) => { setD(p); setAch(a.achievements || []); }).catch(setError); }, []);
  if (error) return <Notice error={error} />;
  if (!d) return <Loader />;
  const o = d.overview;
  return <div>
    <PageHeader eyebrow="CHEMVERSE · PROGRESS" title={t('Your learning journey')} subtitle={t('Every topic, quiz and achievement — saved permanently in your account.')} icon={Trophy} />
    <div className="mb-6 flex gap-2">
      {[['overview', t('Overview')], ['leaders', t('Top chemists')]].map(([id, label]) => <button key={id} onClick={() => setTab(id)} className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition ${tab === id ? 'bg-forest text-white' : 'border border-sand bg-white text-pine hover:bg-cream'}`}>{label}</button>)}
    </div>
    {tab === 'leaders' ? <LeaderboardPage embedded /> : <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Stat label={t('Total XP')} value={o.xp} icon={Zap} index={0} /><Stat label={t('Level')} value={o.level} icon={Crown} index={1} />
      <Stat label={t('Streak')} value={o.streak} icon={Flame} index={2} /><Stat label={t('Average score')} value={o.averageScore} suffix="%" icon={Target} index={3} />
    </div>
    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <Card className="p-6"><h2 className="font-display text-2xl font-semibold text-pine">{t('Achievements')}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">{ach.map((a) => {
          const earned = d.achievements.some((x) => x.achievement?._id === a._id || x.achievement === a._id);
          return <div key={a._id} className={`rounded-2xl border p-4 ${earned ? 'border-emerald bg-mint' : 'border-sand opacity-60'}`}>
            <Award size={22} className={earned ? 'text-emerald' : 'text-pine/40'} /><p className="mt-2 text-sm font-bold text-pine">{a.title}</p>
            <p className="text-xs text-pine/50">{a.description}</p><p className="mt-1 text-[10px] font-bold text-gold">+{a.xp} XP</p></div>;
        })}</div></Card>
      <Card className="p-6"><h2 className="font-display text-2xl font-semibold text-pine">{t('Completed topics')}</h2>
        {d.progress.filter((p) => p.completed).length ? <div className="mt-5 space-y-2">{d.progress.filter((p) => p.completed).map((p) => <div key={p._id} className="flex items-center gap-3 rounded-2xl border border-sand p-3">
          <Check size={17} className="text-emerald" /><div className="flex-1"><p className="text-sm font-semibold text-pine">{p.topic?.title || 'Topic'}</p><p className="text-xs text-pine/50">{p.course?.title || 'Course'}</p></div>
          <span className="text-xs font-bold text-emerald">best {p.bestScore}%</span></div>)}</div> : <Empty icon={Target} title={t('Nothing completed yet')} desc={t('Open a course and finish a topic.')} action={<Link to="/courses" className="btn-primary">{t('Browse courses')}</Link>} />}</Card>
    </div>
    </>}
  </div>;
}

export function LeaderboardPage({ embedded = false }) {
  const [list, setList] = useState([]); const { user, t } = useApp();
  useEffect(() => { progressAPI.leaderboard().then((d) => setList(d.leaderboard || [])); }, []);
  return <div>
    {!embedded && <PageHeader eyebrow="CHEMVERSE · LEADERBOARD" title={t('Top chemists')} subtitle={t('Learn, earn XP and climb the ranks.')} icon={Medal} />}
    <Card className="overflow-hidden"><div className="divide-y divide-sand/60">
      {list.map((u, i) => <div key={u._id} className={`flex items-center gap-4 px-5 py-4 ${u._id === user?.id ? 'bg-mint' : ''}`}>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl font-display text-lg font-semibold ${i < 3 ? 'bg-gold text-white' : 'bg-cream text-pine'}`}>{i + 1}</span>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-sm font-bold text-white">{u.fullName?.[0]}</div>
        <div className="flex-1"><p className="text-sm font-semibold text-pine">{u.fullName}</p><p className="text-xs text-pine/50">Level {u.level} · {u.streak} day streak</p></div>
        <span className="font-display text-xl font-semibold text-emerald">{u.xp} XP</span></div>)}
    </div></Card>
  </div>;
}

export function ProfilePage() {
  const { user, setUser, toast, t } = useApp();
  const [form, setForm] = useState({ fullName: user?.fullName || '', language: user?.preferences?.language || 'en', theme: user?.preferences?.theme || 'light' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [reminder, setReminder] = useState({ enabled: false, time: '19:00', channel: 'email' });
  const [rules, setRules] = useState(getRules);
  const [error, setError] = useState(null);
  useEffect(() => { remindersAPI.get().then((d) => setReminder(d.reminder || reminder)).catch(() => {}); }, []);
  const save = async (e) => { e.preventDefault(); try { const d = await userAPI.update(form); setUser(d.user); toast(t('Profile saved.')); } catch (err) { setError(err); } };
  const change = async (e) => { e.preventDefault(); try { await userAPI.password(pw); toast('Password changed.'); setPw({ currentPassword: '', newPassword: '' }); } catch (err) { setError(err); } };
  return <div>
    <PageHeader eyebrow="CHEMVERSE · PROFILE" title={t('Your profile')} subtitle={t('Manage your details and password.')} icon={User} />
    <Notice error={error} />
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="p-7 text-center"><div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-forest font-display text-3xl text-gold">{user?.fullName?.[0]}</div>
        <h2 className="mt-4 font-display text-2xl font-semibold text-pine">{user?.fullName}</h2>
        <p className="text-sm text-pine/50">{user?.email || user?.phone}</p>
        <div className="mt-5 flex justify-center gap-2"><span className="chip">Level {user?.level}</span><span className="chip">{user?.xp} XP</span></div>
        <p className="mt-4 text-xs text-gold">{user?.emailVerified ? '✓ Email verified' : 'Email unverified'} · {user?.phoneVerified ? '✓ Phone verified' : 'Phone unverified'}</p></Card>
      <Card className="p-7 lg:col-span-2"><h3 className="font-display text-xl font-semibold text-pine">{t('Personal details')}</h3>
        <form onSubmit={save} className="mt-5 space-y-4">
          <div><label className="label">Full name</label><input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><label className="label">{t('Language')}</label><select className="input" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}><option value="en">English</option><option value="uz">Oʻzbekcha</option><option value="ru">Русский</option></select></div>
            <div><label className="label">{t('Theme')}</label><select className="input" value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}><option value="light">{t('Light')}</option><option value="dark">{t('Dark')}</option></select></div></div>
          <button className="btn-primary">{t('Save changes')}</button></form>
        <div className="mt-8 border-t border-sand pt-7"><h3 className="font-display text-xl font-semibold text-pine">{t('Change password')}</h3>
          <form onSubmit={change} className="mt-4 space-y-4">
            <div><label className="label">{t('Current password')}</label><input className="input" type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
            <div><label className="label">{t('New password')}</label><input className="input" type="password" required minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
            <button className="btn-secondary"><KeyRound size={15} className="mr-1 inline" /> Update password</button></form></div>

        <div className="mt-8 border-t border-sand pt-7">
          <h3 className="font-display text-xl font-semibold text-pine">{t('Daily study reminder')}</h3>
          <p className="mt-1 text-xs text-pine/50">We'll send a gentle nudge at your chosen time.</p>
          <form onSubmit={async (e) => { e.preventDefault(); try { const d = await remindersAPI.set(reminder); setReminder(d.reminder); toast('Reminder saved.'); } catch (err) { setError(err); } }} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="flex items-center gap-2 text-sm text-pine"><input type="checkbox" checked={reminder.enabled} onChange={(e) => setReminder({ ...reminder, enabled: e.target.checked })} /> {t('Enabled')}</label>
            <div><label className="label">{t('Time')}</label><input className="input !w-32" type="time" value={reminder.time} onChange={(e) => setReminder({ ...reminder, time: e.target.value })} /></div>
            <div><label className="label">{t('Channel')}</label><select className="input !w-36" value={reminder.channel} onChange={(e) => setReminder({ ...reminder, channel: e.target.value })}><option value="email">Email</option><option value="phone">SMS</option></select></div>
            <button className="btn-primary">{t('Save reminder')}</button>
          </form>
        </div>

        <div className="mt-8 border-t border-sand pt-7">
          <h3 className="font-display text-xl font-semibold text-pine">{t('monitoring')}</h3>
          <p className="mt-1 text-xs text-pine/50">{t('monitoringHint')}</p>
          <div className="mt-4 space-y-2">
            {['siteDown', 'slowPage', 'errors'].map((key) => (
              <label key={key} className="flex items-center justify-between gap-4 rounded-2xl border border-sand px-4 py-3">
                <span className="text-sm text-pine">{t(key)}</span>
                <input type="checkbox" className="h-5 w-5 accent-emerald" checked={rules[key]}
                  onChange={(e) => { const next = { ...rules, [key]: e.target.checked }; setRules(next); saveRules(next); }} />
              </label>
            ))}
          </div>
        </div>
      </Card>
    </div>
  </div>;
}

export function NotificationsPage() {
  const { t } = useApp();
  const [items, setItems] = useState([]);
  useEffect(() => { progressAPI.notifications().then((d) => setItems(d.notifications || [])); }, []);
  return <div><PageHeader eyebrow="CHEMVERSE · UPDATES" title={t('Notifications')} subtitle={t('Everything that happened in your account.')} icon={Bell} />
    <Card className="divide-y divide-sand/60 overflow-hidden">{items.length ? items.map((n) => <button key={n._id} onClick={() => progressAPI.markRead(n._id)} className={`flex w-full items-start gap-4 p-5 text-left ${n.read ? '' : 'bg-mint/40'}`}>
      <div className="rounded-xl bg-cream p-2 text-gold"><Bell size={17} /></div><div className="flex-1"><p className="font-semibold text-pine">{n.title}</p><p className="text-sm text-pine/60">{n.message}</p><p className="mt-1 text-xs text-pine/40">{new Date(n.createdAt).toLocaleString()}</p></div></button>)
      : <Empty icon={Bell} title={t('All caught up')} desc={t('Notifications will appear here.')} />}</Card></div>;
}

export function About() {
  const { t } = useApp();
  return <div>
    <PageHeader eyebrow="CHEMVERSE · ABOUT" title={t('Chemistry, made human')} subtitle={t("We believe every student can love chemistry — if it's explained in a way that makes sense.")} icon={Sparkles} />
    <Card className="p-8"><p className="text-lg leading-relaxed text-pine/75">{t('AboutIntro')}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">{[['3D', 'Rotatable atoms and molecules'], ['AI', 'Step-by-step explanations'], ['Play', 'XP, levels and quizzes']].map(([label, d]) => <div key={label} className="rounded-2xl bg-cream p-5"><p className="font-display text-2xl text-emerald">{label}</p><p className="mt-2 text-sm text-pine/60">{t(d)}</p></div>)}</div></Card>
  </div>;
}
