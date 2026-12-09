import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Brain, Check, Layers, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { flashcardAPI } from '../services/api.js';
import { Card, Empty, Modal, PageHeader } from '../components/ui/Common.jsx';

export default function Flashcards() {
  const { toast, t } = useApp();
  const [cards, setCards] = useState([]);
  const [dueOnly, setDueOnly] = useState(true);
  const [flipped, setFlipped] = useState(null);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ front: '', back: '' });
  const load = () => flashcardAPI.list().then((d) => setCards(d.cards || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const due = cards.filter((c) => new Date(c.nextReviewAt) <= new Date());
  const list = dueOnly ? due : cards;
  const review = async (c, known) => { try { await flashcardAPI.review(c._id, known); setFlipped(null); load(); toast(known ? 'Great — scheduled later.' : 'We will show it again soon.'); } catch { toast('Error.', 'error'); } };
  const add = async (e) => { e.preventDefault(); try { await flashcardAPI.create(form); setForm({ front: '', back: '' }); setShow(false); load(); toast(t('Card added.')); } catch { toast('Error.', 'error'); } };
  const remove = async (id) => { try { await flashcardAPI.remove(id); load(); } catch { /* ignore */ } };

  return <div>
    <PageHeader eyebrow="CHEMVERSE · FLASHCARDS" title={t('Remember more, in less time')} subtitle={t('Flip cards, mark what you know, and let spaced repetition bring the rest back.')} icon={Layers}
      action={<button className="btn-primary" onClick={() => setShow(true)}><Plus size={16} /> {t('New card')}</button>} />
    <div className="mb-5 flex flex-wrap gap-2">
      <button onClick={() => setDueOnly(true)} className={`chip ${dueOnly ? '!border-emerald !bg-mint !text-emerald' : ''}`}>Due now ({due.length})</button>
      <button onClick={() => setDueOnly(false)} className={`chip ${!dueOnly ? '!border-emerald !bg-mint !text-emerald' : ''}`}>All cards ({cards.length})</button>
    </div>
    {list.length === 0 ? <Card><Empty icon={Brain} title={t('All caught up!')} desc={t('No cards due right now. Add your own or check all cards.')} action={<button className="btn-primary" onClick={() => setShow(true)}>{t('Add a card')}</button>} /></Card>
      : <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => <div key={c._id} className="relative">
          <motion.button whileHover={{ y: -4 }} onClick={() => setFlipped(flipped === c._id ? null : c._id)}
            className="h-44 w-full rounded-3xl border border-sand bg-white p-5 text-left shadow-soft">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold">{flipped === c._id ? 'Answer' : 'Question'} · Box {c.box}</p>
            <AnimatePresence mode="wait"><motion.p key={flipped === c._id ? 'b' : 'f'} initial={{ opacity: 0, rotateY: -30 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0 }}
              className="mt-4 text-sm font-semibold leading-relaxed text-pine">{flipped === c._id ? c.back : c.front}</motion.p></AnimatePresence>
            <p className="absolute bottom-4 left-5 text-[10px] text-pine/40">{t('Click to flip')}</p>
          </motion.button>
          {flipped === c._id && <div className="absolute bottom-2 right-2 flex gap-1">
            <button onClick={() => review(c, false)} className="btn-secondary !px-2 !py-1.5 !text-[10px]"><RotateCcw size={12} /> {t('Again')}</button>
            <button onClick={() => review(c, true)} className="btn-primary !px-2 !py-1.5 !text-[10px]"><Check size={12} /> {t('Know')}</button>
          </div>}
          <button onClick={() => remove(c._id)} className="absolute right-2 top-2 text-pine/30 hover:text-amber-700"><Trash2 size={13} /></button>
        </div>)}
      </div>}
    <Modal open={show} onClose={() => setShow(false)} title={t('New flashcard')}>
      <form onSubmit={add} className="space-y-4">
        <div><label className="label">{t('Question / front')}</label><input className="input" required value={form.front} onChange={(e) => setForm({ ...form, front: e.target.value })} /></div>
        <div><label className="label">{t('Answer / back')}</label><textarea className="input min-h-28" required value={form.back} onChange={(e) => setForm({ ...form, back: e.target.value })} /></div>
        <button className="btn-primary w-full">{t('Add card')}</button>
      </form>
    </Modal>
  </div>;
}
