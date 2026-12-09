import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Layers, PlayCircle } from 'lucide-react';
import { contentAPI, progressAPI } from '../services/api.js';
import { Card, Loader, Notice, PageHeader } from '../components/ui/Common.jsx';
import Confetti from '../components/ui/Confetti.jsx';
import { useApp } from '../context/useApp.js';

export function Courses() {
  const { t } = useApp();
  const [courses, setCourses] = useState([]); const [filter, setFilter] = useState('All'); const [error, setError] = useState(null);
  useEffect(() => { contentAPI.courses().then((d) => setCourses(d.courses || [])).catch(setError); }, []);
  const cats = ['All', ...new Set(courses.map((c) => c.category))];
  const list = filter === 'All' ? courses : courses.filter((c) => c.category === filter);
  return <div>
    <PageHeader eyebrow="CHEMVERSE · COURSES" title={t('Explore the universe')} subtitle={t('Ten carefully crafted learning tracks — from atoms to organic chemistry.')} icon={BookOpen} />
    <Notice error={error} />
    <div className="mb-7 flex flex-wrap gap-2">{cats.map((c) => <button key={c} onClick={() => setFilter(c)} className={`chip ${filter === c ? '!border-emerald !bg-mint !text-emerald' : ''}`}>{c}</button>)}</div>
    {!courses.length ? <Loader /> : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {list.map((c, i) => <motion.div key={c._id} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .04 }}>
        <Link to={`/courses/${c.slug}`}><Card className="group h-full overflow-hidden p-6">
          <div className="mb-5 flex h-28 items-center justify-center rounded-2xl bg-forest text-gold"><Layers size={40} /></div>
          <div className="flex items-center gap-2"><span className="chip !py-1 !text-[10px]">{c.category}</span><span className="text-[10px] uppercase tracking-wider text-gold">{c.level}</span></div>
          <h3 className="mt-3 font-display text-xl font-semibold text-pine">{c.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-pine/55">{c.description}</p>
          <div className="mt-5 flex items-center justify-between text-xs text-pine/50"><span className="flex items-center gap-1"><Clock size={13} /> {c.duration}</span>
            <span className="flex items-center gap-1 font-bold text-emerald">Explore <ArrowRight size={14} /></span></div>
        </Card></Link></motion.div>)}
    </div>}
  </div>;
}

export function CourseDetail() {
  const { slug } = useParams();
  const { t } = useApp();
  const [data, setData] = useState(null); const [error, setError] = useState(null);
  useEffect(() => { contentAPI.course(slug).then(setData).catch(setError); }, [slug]);
  if (error) return <Notice error={error} />;
  if (!data) return <Loader />;
  return <div>
    <PageHeader eyebrow={`CHEMVERSE · ${data.course.category}`} title={data.course.title} subtitle={data.course.description} icon={BookOpen}
      action={<Link to="/tests" className="btn-primary">{t('Take a quiz')} <ArrowRight size={16} /></Link>} />
    <div className="grid gap-4 md:grid-cols-3">
      {data.topics.map((topic, i) => {
        const done = data.progress?.find((p) => p.topic?._id === topic._id || p.topic === topic._id)?.completed;
        return <Link key={topic._id} to={`/topics/${topic.slug}`}><Card className="h-full p-6">
          <div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-widest text-gold">{t('Lesson')} {i + 1}</span>
            {done ? <CheckCircle2 size={19} className="text-emerald" /> : <PlayCircle size={19} className="text-pine/30" />}</div>
          <h3 className="mt-4 font-display text-xl font-semibold text-pine">{topic.title}</h3>
          <p className="mt-2 line-clamp-3 text-sm text-pine/55">{topic.summary}</p>
          <p className="mt-5 text-xs font-bold text-emerald">{t('Open lesson →')}</p>
        </Card></Link>;
      })}
    </div>
  </div>;
}

export function TopicDetail() {
  const { slug } = useParams();
  const { t } = useApp();
  const [data, setData] = useState(null); const [error, setError] = useState(null); const [done, setDone] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  useEffect(() => { contentAPI.topic(slug).then(setData).catch(setError); }, [slug]);
  if (error) return <Notice error={error} />;
  if (!data) return <Loader />;
  const topic = data.topic;
  const complete = async () => { try { await progressAPI.complete(topic._id); setDone(true); setCelebrate(true); setTimeout(() => setCelebrate(false), 3500); } catch (e) { setError(e); } };
  return <div>
    <Confetti active={celebrate} />
    <PageHeader eyebrow={`CHEMVERSE · ${topic.course?.title || 'Lesson'}`} title={topic.title} subtitle={topic.summary} icon={BookOpen}
      action={<button onClick={complete} disabled={done} className="btn-primary">{done ? t('completed') : t('markComplete')} <CheckCircle2 size={16} /></button>} />
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="p-7 lg:col-span-2">
        <h2 className="font-display text-2xl font-semibold text-pine">{t('The simple version')}</h2>
        <p className="mt-4 text-lg leading-relaxed text-pine/80">{topic.simpleExplanation}</p>
        <div className="mt-8 border-t border-sand pt-7">
          <h2 className="font-display text-2xl font-semibold text-pine">{t('Go a little deeper')}</h2>
          <p className="mt-4 leading-relaxed text-pine/70 whitespace-pre-wrap">{topic.detailedExplanation}</p>
        </div>
      </Card>
      <div className="space-y-5">
        {topic.formulas?.length > 0 && <Card className="p-6"><p className="eyebrow">{t('Key formulas')}</p>
          <div className="mt-4 space-y-2">{topic.formulas.map((f) => <div key={f} className="rounded-xl bg-forest px-4 py-3 font-display text-lg text-gold">{f}</div>)}</div></Card>}
        {topic.realLifeExamples?.length > 0 && <Card className="p-6"><p className="eyebrow">{t('In real life')}</p>
          <ul className="mt-4 space-y-2">{topic.realLifeExamples.map((x) => <li key={x} className="text-sm text-pine/70">• {x}</li>)}</ul></Card>}
        {topic.modelType !== 'none' && <Card className="p-6"><p className="eyebrow">{t('3D model')}</p><p className="mt-3 text-sm text-pine/60">{t('Open the 3D lab to rotate this structure.')}</p>
          <Link to="/lab" className="btn-secondary mt-4 w-full">{t('Open lab')} <ArrowRight size={15} /></Link></Card>}
      </div>
    </div>
  </div>;
}
