import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { NotebookPen, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { notesAPI } from '../services/api.js';
import { Card, Empty, Modal, PageHeader } from '../components/ui/Common.jsx';

const blank = { title: '', content: '', topic: 'General', color: 'emerald', pinned: false };
const COLORS = ['emerald', 'gold', 'forest', 'mint'];

export default function Notes() {
  const { toast, t } = useApp();
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...blank });
  const load = () => notesAPI.list({ search }).then((d) => setNotes(d.notes || [])).catch(() => {});
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [search]);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing?.isNew) await notesAPI.create(form);
      else await notesAPI.update(editing._id, form);
      toast(t('Note saved.')); setEditing(null); load();
    } catch { toast('Could not save.', 'error'); }
  };
  const remove = async (id) => { try { await notesAPI.remove(id); load(); toast('Note deleted.'); } catch { /* ignore */ } };

  return <div>
    <PageHeader eyebrow="CHEMVERSE · NOTES" title={t('Your chemistry notebook')} subtitle={t('Save formulas, ideas and reminders — stored safely in your account.')} icon={NotebookPen}
      action={<button className="btn-primary" onClick={() => { setForm({ ...blank }); setEditing({ isNew: true }); }}><Plus size={16} /> {t('New note')}</button>} />
    <div className="relative mb-6 max-w-md"><Search size={16} className="absolute left-4 top-3.5 text-pine/40" />
      <input className="input !pl-11" placeholder={t('Search notes...')} value={search} onChange={(e) => setSearch(e.target.value)} /></div>
    {notes.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {notes.map((n, i) => <motion.div key={n._id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .04 }}>
        <Card hover className="flex h-full flex-col p-5">
          <div className="flex items-start justify-between">
            <span className={`rounded-xl px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${n.color === 'gold' ? 'bg-gold/15 text-gold' : n.color === 'forest' ? 'bg-forest text-white' : n.color === 'mint' ? 'bg-mint text-emerald' : 'bg-emerald/10 text-emerald'}`}>{n.topic}</span>
            <button className="text-pine/30" onClick={() => remove(n._id)}><Trash2 size={14} /></button>
          </div>
          <button className="mt-4 text-left" onClick={() => { setForm(n); setEditing(n); }}>
            <h3 className="font-display text-lg font-semibold text-pine">{n.title}</h3>
            <p className="mt-2 line-clamp-4 flex-1 whitespace-pre-wrap text-sm text-pine/60">{n.content || 'Empty note'}</p>
          </button>
          <p className="mt-4 text-[10px] text-pine/40">{new Date(n.updatedAt).toLocaleDateString()}</p>
        </Card></motion.div>)}
    </div> : <Card><Empty icon={NotebookPen} title={t('No notes yet')} desc={t('Capture your first idea — it will stay in MongoDB.')} action={<button className="btn-primary" onClick={() => { setForm({ ...blank }); setEditing({ isNew: true }); }}>{t('Create note')}</button>} /></Card>}
    <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.isNew ? 'New note' : 'Edit note'}>
      <form onSubmit={save} className="space-y-4">
        <div><label className="label">{t('Title')}</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">{t('Topic')}</label><input className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} /></div>
        <div><label className="label">{t('Content')}</label><textarea className="input min-h-32" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></div>
        <div><label className="label">{t('Color')}</label><div className="flex gap-2">{COLORS.map((c) => <button type="button" key={c} onClick={() => setForm({ ...form, color: c })} className={`h-7 w-7 rounded-full border-2 border-line ${c === form.color ? 'ring-2 ring-emerald' : ''} ${c === 'gold' ? 'bg-gold' : c === 'forest' ? 'bg-forest' : c === 'mint' ? 'bg-mint' : 'bg-emerald'}`} />)}</div></div>
        <button className="btn-primary w-full">{t('Save note')}</button>
      </form>
    </Modal>
  </div>;
}
