import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, GraduationCap, Target, Trophy, XCircle } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { quizAPI } from '../services/api.js';
import { errorMessage } from '../services/api.js';
import { Card, Notice, PageHeader } from '../components/ui/Common.jsx';

export default function Exam() {
  const { toast, t, language } = useApp();
  const [config, setConfig] = useState({ topic: 'Atomic structure', difficulty: 'medium', duration: 180 });
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const started = quiz ? Date.now() : null;

  useEffect(() => {
    if (!quiz || result) return;
    const id = setInterval(() => setRemaining((s) => {
      if (s <= 1) { clearInterval(id); submit(true); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [quiz, result]);

  const start = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      const d = await quizAPI.generate({ topic: config.topic, difficulty: config.difficulty, count: 10, level: 'beginner', language });
      setQuiz(d.quiz); setAnswers({}); setResult(null); setRemaining(config.duration);
      toast(t('Exam ready. Good luck!'));
    } catch (err) { setError(err); } finally { setBusy(false); }
  };
  const submit = async (auto = false) => {
    if (!quiz || result) return;
    setBusy(true); setError(null);
    try {
      const d = await quizAPI.submit(quiz._id, { answers, durationSeconds: config.duration - remaining, language });
      setResult(d.result); toast(t(auto ? 'Time is up.' : 'Exam submitted.'));
    } catch (err) { setError(err); } finally { setBusy(false); }
  };

  if (result) return <div>
    <PageHeader eyebrow="CHEMVERSE · EXAM RESULT" title={t('Exam complete')} subtitle={quiz.title} icon={Trophy} />
    <Card className="mx-auto max-w-3xl p-8 text-center">
      <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl ${result.percentage >= 70 ? 'bg-mint text-emerald' : 'bg-cream text-gold'}`}><Trophy size={34} /></div>
      <p className="font-display text-6xl font-semibold text-pine">{result.percentage}%</p>
      <p className="mt-2 text-sm text-pine/55">{result.score} / {result.total} {t('points')}</p>
      <div className="mt-8 space-y-3 text-left">
        {result.answers.map((a, i) => <div key={i} className={`flex gap-3 rounded-2xl border p-4 ${a.correct ? 'border-emerald bg-mint' : 'border-gold/30 bg-cream'}`}>
          {a.correct ? <CheckCircle2 size={18} className="shrink-0 text-emerald" /> : <XCircle size={18} className="shrink-0 text-gold" />}
          <div><p className="text-sm font-semibold text-pine">{quiz.questions[i]?.question}</p>
            <p className="mt-1 text-xs text-pine/55">{a.explanation || `${t('Correct answer:')} ${quiz.questions[i]?.options[a.correctIndex]}`}</p></div>
        </div>)}
      </div>
      {result.percentage < 70 && <div className="mt-6 rounded-2xl bg-forest p-5 text-left text-sm text-white">
        <p className="font-semibold text-gold">{t('Recommended next step')}</p>
        <p className="mt-1 text-white/70">{t('Review')} <b>{t(config.topic)}</b> {t('in Courses, then try Flashcards to lock in the key ideas.')}</p>
      </div>}
      <button className="btn-primary mt-7" onClick={() => { setResult(null); setQuiz(null); }}>{t('New exam')} <ArrowRight size={16} /></button>
    </Card>
  </div>;

  if (quiz) return <div>
    <PageHeader eyebrow="CHEMVERSE · EXAM MODE" title={quiz.title} subtitle={t('Answer all 10 questions before the timer ends.')} icon={GraduationCap}
      action={<div className="flex items-center gap-2 rounded-2xl bg-forest px-4 py-2 text-sm text-gold"><Clock size={16} /> {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</div>} />
    <Notice error={error} />
    <div className="grid gap-4 md:grid-cols-2">
      {quiz.questions.map((q, i) => <Card key={q._id} className="p-5">
        <p className="mb-3 text-sm font-semibold text-pine">{i + 1}. {q.question}</p>
        <div className="space-y-2">{q.options.map((o, j) => <button key={j} data-option="true" onClick={() => setAnswers((prev) => ({ ...prev, [q._id]: j }))}
          className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition ${answers[q._id] === j ? 'border-emerald bg-mint text-emerald' : 'border-sand text-pine/70 hover:bg-cream'}`}>
          <span className="flex h-5 w-5 items-center justify-center rounded-lg border text-[10px] font-bold">{String.fromCharCode(65 + j)}</span>{o}</button>)}</div>
      </Card>)}
    </div>
    <div className="mt-6 flex justify-end"><button className="btn-primary" disabled={busy || Object.keys(answers).length < quiz.questions.length} onClick={() => submit()}>{t('Submit exam')} <ArrowRight size={16} /></button></div>
  </div>;

  return <div>
    <PageHeader eyebrow="CHEMVERSE · EXAM MODE" title={t('examTitle')} subtitle={t('examSub')} icon={Target} />
    <Notice error={error} />
    <Card className="mx-auto max-w-xl p-8">
      <form onSubmit={start} className="space-y-5">
        <div><label className="label">{t('Topic')}</label><input className="input" required value={config.topic} onChange={(e) => setConfig({ ...config, topic: e.target.value })} /></div>
        <div className="grid gap-4 sm:grid-cols-2"><div><label className="label">{t('Difficulty')}</label><select className="input" value={config.difficulty} onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}><option>easy</option><option>medium</option><option>hard</option></select></div>
          <div><label className="label">{t('Minutes')}</label><select className="input" value={config.duration} onChange={(e) => setConfig({ ...config, duration: Number(e.target.value) })}><option value={180}>3 min</option><option value={300}>5 min</option><option value={600}>10 min</option></select></div></div>
        <div className="rounded-2xl bg-mint p-4 text-sm text-emerald">10 questions · timer · instant explanations · result saved to your account.</div>
        <motion.button whileTap={{ scale: .97 }} className="btn-gold w-full" disabled={busy}>{busy ? 'Generating exam…' : <>{t('startExam')} <ArrowRight size={16} /></>}</motion.button>
      </form>
    </Card>
  </div>;
}
