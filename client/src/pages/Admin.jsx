import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, BookOpen, Check, Database, LayoutDashboard, Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { adminAPI } from '../services/api.js';
import { errorMessage } from '../services/api.js';
import { useApp } from '../context/useApp.js';
import { Card, Modal, Notice, PageHeader, Stat } from '../components/ui/Common.jsx';
import { getEvents, getRules } from '../components/ui/monitorRules.js';
import ChristmasTree from '../components/ui/ChristmasTree.jsx';

const blankCourse = { title: '', slug: '', category: 'General', description: '', level: 'beginner', icon: 'Atom', color: 'emerald' };

export default function Admin() {
  const { toast, t } = useApp();
  const [stats, setStats] = useState(null); const [users, setUsers] = useState([]); const [content, setContent] = useState(null); const [health, setHealth] = useState(null);
  const [tab, setTab] = useState(0); const [error, setError] = useState(null);
  const [course, setCourse] = useState(null); const [form, setForm] = useState(blankCourse); const [show, setShow] = useState(false);
  const [topicForm, setTopicForm] = useState({ title: '', slug: '', simpleExplanation: '', summary: '' }); const [topicCourse, setTopicCourse] = useState(null);
  const [events, setEvents] = useState(getEvents);
  useEffect(() => { if (tab !== 3) return; const id = setInterval(() => setEvents(getEvents()), 5000); return () => clearInterval(id); }, [tab]);

  const load = () => Promise.all([adminAPI.stats(), adminAPI.users(), adminAPI.content(), adminAPI.health()])
    .then(([s, u, c, h]) => { setStats(s.stats); setUsers(u.users); setContent(c); setHealth(h); }).catch(setError);
  useEffect(() => { load(); }, []);

  const saveCourse = async (e) => { e.preventDefault(); try { if (course) { await adminAPI.updateCourse(course._id, form); toast(t('Course updated.')); } else { await adminAPI.createCourse(form); toast('Course created.'); } setShow(false); load(); } catch (err) { setError(err); } };
  const delCourse = async (id) => { try { await adminAPI.deleteCourse(id); toast('Course deleted.'); load(); } catch (err) { setError(err); } };
  const addTopic = async (e) => { e.preventDefault(); try { await adminAPI.createTopic(topicCourse._id, topicForm); toast(t('Topic added.')); setTopicCourse(null); load(); } catch (err) { setError(err); } };
  const status = async (u) => { try { await adminAPI.status(u._id, u.status === 'active' ? 'suspended' : 'active'); toast('Status updated.'); load(); } catch (err) { setError(err); } };

  return <div>
    <PageHeader eyebrow="CHEMVERSE · ADMIN" title={t('Platform control')} subtitle={t('Courses, students and analytics — all in one protected space.')} icon={ShieldCheck}
      action={<button className="btn-primary" onClick={() => { setCourse(null); setForm(blankCourse); setShow(true); }}><Plus size={16} /> {t('New course')}</button>} />
    <Notice error={error} />
    <div className="mb-6 flex justify-center"><div className="h-[180px] overflow-hidden"><div className="origin-top scale-75"><ChristmasTree /></div></div></div>
    <div className="mb-6 flex gap-2 rounded-2xl bg-white p-2 shadow-soft">{['Overview', 'Students', 'Content', 'System'].map((label, i) => <button key={label} onClick={() => setTab(i)} className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold ${tab === i ? 'bg-forest text-white' : 'text-pine/50'}`}>{t(label)}</button>)}</div>

    {tab === 0 && stats && <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t('Students')} value={stats.students} icon={Users} index={0} /><Stat label={t('Courses')} value={stats.courses} icon={BookOpen} index={1} />
        <Stat label={t('Topics')} value={stats.topics} icon={LayoutDashboard} index={2} /><Stat label={t('AI actions')} value={stats.aiActions} icon={Activity} index={3} />
      </div>
      <Card className="mt-6 p-6"><h2 className="font-display text-2xl font-semibold text-pine">{t('Registrations')}</h2>
        <div className="mt-5 flex h-48 items-end gap-2">{(stats.registrations || []).slice(-14).map((r) => <div key={r.date} className="flex flex-1 flex-col items-center gap-2">
          <div className="w-full rounded-t-lg bg-emerald" style={{ height: `${Math.max(8, r.count * 28)}px` }} /><span className="text-[8px] text-pine/40">{r.date.slice(5)}</span></div>)}</div></Card>
    </>}

    {tab === 1 && <Card className="overflow-hidden"><table className="w-full text-sm"><thead className="bg-cream text-left text-xs uppercase tracking-wider text-pine/50"><tr><th className="p-4">{t('Student')}</th><th className="p-4">{t('Contact')}</th><th className="p-4">XP</th><th className="p-4">{t('Status')}</th><th className="p-4">{t('Action')}</th></tr></thead>
      <tbody className="divide-y divide-sand/60">{users.map((u) => <tr key={u._id}><td className="p-4 font-semibold text-pine">{u.fullName}</td><td className="p-4 text-pine/55">{u.email || u.phone}</td><td className="p-4 text-emerald">{u.xp}</td>
        <td className="p-4"><span className={`chip !py-1 !text-[10px] ${u.status === 'active' ? '!text-emerald' : '!text-gold'}`}>{u.status}</span></td>
        <td className="p-4">{u.role !== 'admin' && <button onClick={() => status(u)} className="text-xs font-bold text-emerald">{t('Toggle')}</button>}</td></tr>)}</tbody></table></Card>}

    {tab === 2 && content && <div className="space-y-5">
      <div className="flex flex-wrap gap-2">{content.courses.map((c) => <div key={c._id} className="flex items-center gap-3 rounded-2xl border border-sand bg-white p-3">
        <div><p className="text-sm font-semibold text-pine">{c.title}</p><p className="text-xs text-pine/50">{c.category}</p></div>
        <button onClick={() => { setTopicCourse(c); }} className="btn-ghost !p-1.5 text-emerald" title={t('Add topic')}><Plus size={15} /></button>
        <button onClick={() => { setCourse(c); setForm({ title: c.title, slug: c.slug, category: c.category, description: c.description, level: c.level, icon: c.icon, color: c.color }); setShow(true); }} className="btn-ghost !p-1.5"><Pencil size={14} /></button>
        <button onClick={() => delCourse(c._id)} className="btn-ghost !p-1.5 text-amber-700"><Trash2 size={14} /></button></div>)}</div>
      <Card className="p-6"><h2 className="font-display text-2xl font-semibold text-pine">{t('Topics')}</h2>
        <div className="mt-4 grid gap-2 md:grid-cols-2">{content.topics.map((t) => <div key={t._1 || t._id} className="flex items-center justify-between rounded-xl border border-sand p-3">
          <div><p className="text-sm font-semibold text-pine">{t.title}</p><p className="text-xs text-pine/50">{t.course?.title}</p></div>
          <button onClick={async () => { await adminAPI.deleteTopic(t._id); toast('Topic deleted.'); load(); }} className="text-amber-700"><Trash2 size={14} /></button></div>)}</div></Card>
    </div>}

    {tab === 3 && health && <div className="grid gap-4 md:grid-cols-3">
      {[['MongoDB', health.database.connected, health.database.state, Database], ['AI Tutor', health.ai.configured, health.ai.model, Activity], ['Email', health.mail.configured, health.mail.mode, ShieldCheck]].map(([n, ok, d, I]) => <Card key={n} className="p-6"><div className="flex items-center justify-between"><I size={22} className={ok ? 'text-emerald' : 'text-gold'} /><span className={`chip !py-1 !text-[10px] ${ok ? '!text-emerald' : '!text-gold'}`}>{ok ? 'OK' : 'Dev mode'}</span></div>
        <p className="mt-4 font-display text-xl text-pine">{n}</p><p className="text-sm text-pine/50">{d}</p></Card>)}
    </div>}

    {tab === 3 && <div className="mt-6 space-y-5">
      <Card className="p-6">
        <h2 className="font-display text-2xl font-semibold text-pine">{t('Monitoring statuses')}</h2>
        <p className="mt-1 text-xs text-pine/50">{t('Monitoring statuses hint')}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">{['siteDown', 'slowPage', 'errors'].map((key) => {
          const rules = getRules(); const last = events.find((e) => e.type === key);
          return <div key={key} className="rounded-2xl border border-sand p-4">
            <p className="text-sm font-semibold text-pine">{t(key)}</p>
            <p className={`mt-1 text-xs font-bold ${rules[key] ? 'text-emerald' : 'text-gold'}`}>{rules[key] ? t('Enabled') : t('Disabled')}</p>
            <p className="mt-2 text-xs text-pine/50">{last ? `${t('Last issue')}: ${new Date(last.at).toLocaleString()}` : t('No issues')}</p>
          </div>;
        })}</div>
      </Card>
      <Card className="p-6"><h2 className="font-display text-xl font-semibold text-pine">{t('Recent events')}</h2>
        {events.length ? <div className="mt-4 space-y-2">{events.slice(0, 10).map((e, i) => <div key={i} className="flex items-center gap-3 rounded-xl border border-sand px-4 py-3">
          <Activity size={16} className="shrink-0 text-gold" />
          <p className="flex-1 text-sm text-pine">{t(e.key).replace('{ms}', String(e.params?.ms ?? ''))}</p>
          <span className="text-xs text-pine/40">{new Date(e.at).toLocaleString()}</span>
        </div>)}</div> : <p className="mt-3 text-sm text-pine/50">{t('No issues')}</p>}
      </Card>
    </div>}

    <Modal open={show} onClose={() => setShow(false)} title={course ? 'Edit course' : 'New course'}>
      <form onSubmit={saveCourse} className="space-y-4">
        <div><label className="label">{t('Title')}</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">{t('Slug')}</label><input className="input" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
        <div><label className="label">{t('Category')}</label><input className="input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
        <div><label className="label">{t('Description')}</label><textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <button className="btn-primary w-full">{course ? 'Save changes' : 'Create course'} <Check size={15} /></button></form>
    </Modal>
    <Modal open={Boolean(topicCourse)} onClose={() => setTopicCourse(null)} title={`Add topic to ${topicCourse?.title || ''}`}>
      <form onSubmit={addTopic} className="space-y-4">
        <div><label className="label">{t('Title')}</label><input className="input" required value={topicForm.title} onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })} /></div>
        <div><label className="label">{t('Slug')}</label><input className="input" required value={topicForm.slug} onChange={(e) => setTopicForm({ ...topicForm, slug: e.target.value })} /></div>
        <div><label className="label">{t('Summary')}</label><input className="input" value={topicForm.summary} onChange={(e) => setTopicForm({ ...topicForm, summary: e.target.value })} /></div>
        <div><label className="label">{t('Simple explanation')}</label><textarea className="input min-h-28" required value={topicForm.simpleExplanation} onChange={(e) => setTopicForm({ ...topicForm, simpleExplanation: e.target.value })} /></div>
        <button className="btn-primary w-full">Add topic <Plus size={15} /></button></form>
    </Modal>
  </div>;
}
