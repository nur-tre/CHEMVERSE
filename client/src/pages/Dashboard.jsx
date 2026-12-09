import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Atom, BookOpen, Brain, Flame, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { progressAPI, contentAPI } from '../services/api.js';
import { Card, Empty, Loader, MagneticLink, Notice, PageHeader, ProgressBar, ProgressRing, Stat } from '../components/ui/Common.jsx';
import NewYearCountdown from '../components/ui/NewYearCountdown.jsx';
import Confetti from '../components/ui/Confetti.jsx';

export default function Dashboard() {
  const { user, t } = useApp();
  const [data, setData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState(null);
  useEffect(() => {
    Promise.all([progressAPI.overview(), contentAPI.courses()]).then(([p, c]) => { setData(p); setCourses(c.courses || []); }).catch(setError);
  }, []);
  const o = data?.overview || {};
  return <div>
    <PageHeader eyebrow="CHEMVERSE · YOUR SPACE" title={`${t('welcomeBack')}, ${user?.fullName?.split(' ')[0] || 'Chemist'}`}
      subtitle={t('yourSpaceSub')} icon={Atom}
      action={<MagneticLink to="/courses" className="btn-primary">{t('continue')} <ArrowRight size={16} /></MagneticLink>} />
    <Notice error={error} retry={() => window.location.reload()} />
    {!data ? <Loader /> : <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t('xp')} value={o.xp} icon={Zap} index={0} />
        <Stat label={t('level')} value={o.level} icon={Trophy} index={1} />
        <Stat label={t('topicsDone')} value={o.topicsCompleted} icon={BookOpen} index={2} />
        <Stat label={t('avgScore')} value={o.averageScore} suffix="%" icon={Target} index={3} />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2"><NewYearCountdown /></div>
        <Card className="flex items-center gap-4 p-5"><div className="rounded-2xl bg-mint p-3 text-emerald"><Sparkles size={22} /></div>
          <div><p className="font-display text-lg font-semibold text-pine">{t('New Year challenge')}</p><p className="text-xs text-pine/50">{t('Small steps, big discoveries.')}</p></div></Card>
      </div>

      <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-6 overflow-hidden rounded-3xl bg-gold p-6 text-white shadow-gold">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/80">✦ New Year learning challenge ✦</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">{t('Finish 5 topics, earn 250 bonus XP')}</h2>
            <p className="mt-1 text-sm text-white/80">Snow is falling outside — let's make this winter count.</p></div>
          <div className="flex items-center gap-4 rounded-2xl bg-white/20 px-5 py-3 backdrop-blur">
            <ProgressRing value={((o.topicsCompleted || 0) / 5) * 100} size={56} color="#ffffff" label={`${Math.min(5, o.topicsCompleted || 0)}/5`} />
            <p className="text-xs text-white/80">{t('topics done')}</p>
          </div>
        </div>
        <div className="mt-5"><ProgressBar value={((o.topicsCompleted || 0) / 5) * 100} color="rgba(255,255,255,.95)" height={8} /></div>
      </motion.div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between"><div><p className="eyebrow">Recommended for you</p><h2 className="mt-2 font-display text-2xl font-semibold text-pine">Keep the momentum</h2></div>
            <Link to="/courses" className="text-sm font-bold text-emerald">View all</Link></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {(data.recommended || []).slice(0, 4).map((t, i) => <motion.div key={t._id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06 }}>
              <Link to={t.slug ? `/topics/${t.slug}` : '/courses'} className="block rounded-2xl border border-sand bg-cream/50 p-4 hover:border-emerald">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gold">Lesson {i + 1}</p>
                <p className="mt-1 font-display text-lg font-semibold text-pine">{t.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-pine/55">{t.summary}</p>
              </Link></motion.div>)}
          </div>
        </Card>
        <Card className="overflow-hidden !bg-forest p-6 text-white">
          <div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-widest text-gold">{t('Learning streak')}</p>
            <p className="mt-2 font-display text-5xl font-semibold text-gold"><Zap size={30} className="mb-2 inline" /> {o.streak || 0}</p></div><Flame size={34} className="text-gold" /></div>
          <p className="mt-4 text-sm text-white/60">Study a little every day to keep your streak alive and earn bonus XP.</p>
          <Link to="/lab" className="btn-gold mt-6 w-full">{t('Open 3D lab')} <ArrowRight size={15} /></Link>
        </Card>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="p-6"><h2 className="font-display text-2xl font-semibold text-pine">Your courses</h2>
          <div className="mt-4 space-y-2">{courses.slice(0, 4).map((c) => <Link key={c._id} to={`/courses/${c.slug}`} className="flex items-center gap-3 rounded-2xl border border-sand p-3 hover:bg-mint">
            <div className="rounded-xl bg-mint p-2 text-emerald"><BookOpen size={17} /></div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-pine">{c.title}</p><p className="text-xs text-pine/50">{c.category}</p></div><ArrowRight size={15} /></Link>)}</div>
        </Card>
        <Card className="p-6"><h2 className="font-display text-2xl font-semibold text-pine">{t('Recent results')}</h2>
          {(data.results || []).length ? <div className="mt-4 space-y-2">{data.results.slice(0, 4).map((r) => <div key={r._id} className="flex items-center gap-3 rounded-2xl border border-sand p-3">
            <div className="rounded-xl bg-gold/10 p-2 text-gold"><Target size={17} /></div><div className="flex-1"><p className="text-sm font-semibold text-pine">{r.quiz?.title || 'Quiz'}</p><p className="text-xs text-pine/50">{new Date(r.createdAt).toLocaleDateString()}</p></div>
            <span className={`font-display text-lg ${r.percentage >= 70 ? 'text-emerald' : 'text-gold'}`}>{r.percentage}%</span></div>)}</div>
            : <Empty icon={Brain} title={t('No quizzes yet')} desc={t('Take a test to see your results here.')} action={<Link to="/tests" className="btn-primary">{t('Browse tests')}</Link>} />}
        </Card>
      </div>
    </>}
  </div>;
}
