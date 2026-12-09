import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, ListChecks, Sparkles, Trophy, XCircle } from 'lucide-react';
import { quizAPI } from '../services/api.js';
import { errorMessage } from '../services/api.js';
import { useApp } from '../context/useApp.js';
import { Card, Empty, Loader, Modal, Notice, PageHeader } from '../components/ui/Common.jsx';
import Confetti from '../components/ui/Confetti.jsx';
import FestiveStrip from '../components/ui/FestiveStrip.jsx';

export default function Tests() {
  const { toast, t, language } = useApp();
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [active, setActive] = useState(null);
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [gen, setGen] = useState({ topic: 'Atomic structure', difficulty: 'easy', count: 5, level: 'beginner' });
  const [showGen, setShowGen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const load = () => Promise.all([quizAPI.list(), quizAPI.results()]).then(([q, r]) => { setQuizzes(q.quizzes || []); setResults(r.results || []); }).catch(setError);
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!active || result) return;
    const id = setInterval(() => setRemaining((s) => { if (s <= 1) { clearInterval(id); submit(true); return 0; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, [active, result]);

  const start = async (id) => { setBusy(true); try { const d = await quizAPI.get(id, language); setActive(d.quiz); setAnswers({}); setResult(null); setRemaining(d.quiz.timeLimit || 120); } catch (e) { setError(e); } finally { setBusy(false); } };
  const generate = async (e) => { e.preventDefault(); setBusy(true); try { const d = await quizAPI.generate({ ...gen, language }); toast(t('AI quiz ready!')); setShowGen(false); load(); start(d.quiz._id); } catch (err) { setError(err); } finally { setBusy(false); } };
  const submit = async (auto = false) => {
    if (!active) return;
    setBusy(true); setError(null);
    try { const d = await quizAPI.submit(active._id, { answers, durationSeconds: (active.timeLimit || 120) - remaining, language }); setResult(d.result);
      setCelebrate(true); setTimeout(() => setCelebrate(false), 3500);
      if (d.result.percentage >= 80) toast(t('Achievement unlocked: Sharp Mind!'));
      toast(t(auto ? 'Time is up — results ready.' : 'Results ready.')); load(); }
    catch (e) { setError(e); } finally { setBusy(false); }
  };

  if (result && active) return <div>
    <Confetti active={celebrate} />
    <PageHeader eyebrow="CHEMVERSE · RESULT" title={t('yourResult')} subtitle={active.title} icon={Trophy} />
    <Card className="mx-auto max-w-2xl p-10 text-center">
      <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl ${result.percentage >= 70 ? 'bg-mint text-emerald' : 'bg-cream text-gold'}`}><Trophy size={36} /></div>
      <p className="font-display text-6xl font-semibold text-pine">{result.percentage}%</p>
      <p className="mt-2 text-pine/55">{result.score} / {result.total} {t('points')}</p>
      <div className="mt-8 space-y-2 text-left">{result.answers.map((a, i) => <div key={i} className={`flex gap-3 rounded-2xl border p-4 ${a.correct ? 'border-emerald bg-mint' : 'border-gold/30 bg-cream'}`}>
        {a.correct ? <CheckCircle2 size={18} className="text-emerald" /> : <XCircle size={18} className="text-gold" />}
        <div><p className="text-sm font-semibold text-pine">{active.questions[i]?.question}</p><p className="mt-1 text-xs text-pine/55">{a.explanation}</p></div></div>)}</div>
      <div className="mt-8 flex justify-center gap-3"><button className="btn-secondary" onClick={() => { setResult(null); setActive(null); }}>{t('allTests')}</button>
        <button className="btn-primary" onClick={() => start(active._id)}>{t('tryAgain')} <ArrowRight size={16} /></button></div>
    </Card>
  </div>;

  if (active) return <div>
    <PageHeader eyebrow="CHEMVERSE · TEST" title={active.title} subtitle={t('selectBest')} icon={ListChecks}
      action={<div className="flex items-center gap-2 rounded-2xl bg-forest px-4 py-2 text-sm text-gold"><Clock size={16} /> {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</div>} />
    <Notice error={error} />
    <div className="space-y-4">{active.questions.map((q, i) => <Card key={q._id} className="p-6">
      <p className="mb-4 font-semibold text-pine">{i + 1}. {q.question}</p>
      <div className="space-y-2">{q.options.map((o, j) => <motion.button key={j} whileHover={{ x: 3 }} whileTap={{ scale: .98 }} onClick={() => setAnswers((prev) => ({ ...prev, [q._id]: j }))}
        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${answers[q._id] === j ? 'border-emerald bg-mint text-emerald' : 'border-sand text-pine/70 hover:bg-cream'}`}
        data-option="true">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg border text-xs font-bold">{String.fromCharCode(65 + j)}</span>{o}</motion.button>)}</div>
    </Card>)}</div>
    <div className="mt-6 flex justify-end"><button className="btn-primary" disabled={busy || Object.keys(answers).length < active.questions.length} onClick={() => submit()}>{t('submitAnswers')} <ArrowRight size={16} /></button></div>
  </div>;

  return <div>
    <PageHeader eyebrow="CHEMVERSE · TESTS" title={t('testsTitle')} subtitle={t('testsSub')} icon={ListChecks}
      action={<button className="btn-gold" onClick={() => setShowGen(true)}><Sparkles size={16} /> {t('generateAiQuiz')}</button>} />
    <Notice error={error} />
    {!quizzes.length ? <Loader /> : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {quizzes.map((q, i) => <motion.div key={q._id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .05 }}>
        <Card className="p-6"><span className="chip !py-1 !text-[10px]">{t(q.difficulty)}</span>
          <h3 className="mt-4 font-display text-xl font-semibold text-pine">{q.title}</h3>
          <p className="mt-2 text-xs text-pine/50">{q.course?.title ? t(q.course.title) : t('AI generated')} · {q.timeLimit}s</p>
          <button className="btn-primary mt-5 w-full !py-2.5 text-xs" onClick={() => start(q._id)}>{t('startTest')} <ArrowRight size={14} /></button></Card>
      </motion.div>)}
    </div>}
    {results.length > 0 && <Card className="mt-6 p-6"><h2 className="font-display text-2xl font-semibold text-pine">{t('recentResults')}</h2>
      <div className="mt-4 flex flex-wrap gap-2">{results.slice(0, 10).map((r) => <span key={r._id} className="chip">{r.quiz?.title || t('Quiz')} — <b className="text-emerald">{r.percentage}%</b></span>)}</div></Card>}
    <Modal open={showGen} onClose={() => setShowGen(false)} title={t('Generate a quiz with AI')}>
      <form onSubmit={generate} className="space-y-4">
        <div><label className="label">{t('Topic')}</label><input className="input" value={gen.topic} onChange={(e) => setGen({ ...gen, topic: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3"><div><label className="label">{t('Difficulty')}</label><select className="input" value={gen.difficulty} onChange={(e) => setGen({ ...gen, difficulty: e.target.value })}><option value="easy">{t('easy')}</option><option value="medium">{t('medium')}</option><option value="hard">{t('hard')}</option></select></div>
          <div><label className="label">{t('Questions')}</label><input className="input" type="number" min={3} max={15} value={gen.count} onChange={(e) => setGen({ ...gen, count: Number(e.target.value) })} /></div></div>
        <button className="btn-gold w-full" disabled={busy}>{t('Generate')} <Sparkles size={15} /></button>
      </form>
    </Modal>
  </div>;
}
