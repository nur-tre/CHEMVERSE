import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Atom, Beaker, BookOpen, Brain, FlaskConical, Gift, Play, Sparkles, Star, Target, Trophy } from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Molecule3D from '../components/three/Molecule.jsx';
import Ornaments from '../components/ui/Ornaments.jsx';
import NewYearCountdown from '../components/ui/NewYearCountdown.jsx';

import { Card, CountUp, MagneticLink, ProgressBar, fadeUp } from '../components/ui/Common.jsx';
import { contentAPI } from '../services/api.js';
import { useApp } from '../context/useApp.js';

gsap.registerPlugin(ScrollTrigger);

function Snow() {
  const dots = Array.from({ length: 60 });
  return <div className="snow">{dots.map((_, i) => <i key={i} style={{
    left: `${(i * 37) % 100}%`, width: 3 + (i % 4), height: 3 + (i % 4),
    animationDuration: `${9 + (i % 7)}s`, animationDelay: `${-(i * 1.3)}s`,
  }} />)}</div>;
}

export default function Landing() {
  const root = useRef(null);
  const { theme, t } = useApp();
  const [courses, setCourses] = useState([]);
  useEffect(() => { contentAPI.courses().then((d) => setCourses((d.courses || []).slice(0, 6))).catch(() => {}); }, []);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.reveal').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
      gsap.to('.hero-visual', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero-visual', start: 'top top', end: 'bottom top', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="min-h-screen bg-ivory">
      <Navbar transparent />
      <section className="relative overflow-hidden bg-forest">
        <Snow /><Ornaments />
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full border border-gold/20" />
        <div className="absolute -bottom-40 right-0 h-[30rem] w-[30rem] rounded-full border border-emerald/30" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28">
          <div>
            <motion.div {...fadeUp} className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/15 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold backdrop-blur">
              ✦ 2027 New Year Edition ✦
            </motion.div>
            <motion.div {...fadeUp} className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-4 py-2 text-xs font-semibold text-gold backdrop-blur">
              <Sparkles size={14} /> {t('Welcome to the chemistry universe')}
            </motion.div>
            <h1 className="font-display text-5xl leading-[1.04] text-white md:text-7xl">
              {(t('heroTitle1') + ' ' + t('heroTitle2')).split(' ').map((word, i) => (
                <motion.span key={i} className={`inline-block mr-[0.25em] ${i >= t('heroTitle1').split(' ').length ? 'text-gold' : ''}`}
                  initial={{ opacity: 0, y: 24, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: .12 + i * .055, duration: .6, ease: [0.22, 1, 0.36, 1] }}>
                  {word}{' '}
                </motion.span>
              ))}
            </h1>
            <motion.p {...fadeUp} transition={{ delay: .18 }} className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
              {t('heroSub')}
            </motion.p>
            <motion.div {...fadeUp} transition={{ delay: .25 }} className="mt-9 flex flex-wrap gap-3">
              <MagneticLink to="/register" className="btn-gold">{t('startFree')} <ArrowRight size={17} /></MagneticLink>
              <MagneticLink to="/lab" className="btn border border-white/25 bg-white/10 text-white hover:bg-white/20"><Play size={16} /> {t('openLab')}</MagneticLink>
            </motion.div>
            <motion.div {...fadeUp} transition={{ delay: .32 }} className="mt-10 flex flex-wrap gap-8">
              {[['12k+', t('students')], ['40+', t('models')], ['9', t('tracks')]].map(([v, l]) => <div key={l}>
                <p className="font-display text-3xl font-semibold text-gold"><CountUp value={parseInt(v)} suffix={v.includes('+') ? '+' : ''} /></p>
                <p className="text-xs uppercase tracking-widest text-white/50">{l}</p></div>)}
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="hero-visual relative">
            <div className="absolute inset-0 rounded-full bg-emerald/20 blur-3xl" />
            <Molecule3D height={460} reduced={window.matchMedia?.('(prefers-reduced-motion: reduce)').matches} />
            {['✦', '❄', '✧', '❄', '✦'].map((s, i) => <motion.span key={i}
              className="absolute text-gold/80 text-xl"
              style={{ left: `${12 + i * 17}%`, top: `${12 + (i % 3) * 26}%` }}
              animate={{ y: [0, -18, 0], opacity: [.4, 1, .4], rotate: [0, 40, 0] }}
              transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}>
              {s}
            </motion.span>)}
            <div className="absolute bottom-6 left-0 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs text-white backdrop-blur">Move your mouse to rotate ⤢</div>
          </motion.div>
        </div>
      </section>

      <section className="section reveal">
        <p className="eyebrow text-center">{t('Why CHEMVERSE')}</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-center font-display text-4xl font-semibold text-pine md:text-5xl">{t('whyTitle')}</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Atom, t: t('f3d'), d: t('f3dD') },
            { icon: Brain, t: t('fai'), d: t('faiD') },
            { icon: FlaskConical, t: t('fexp'), d: t('fexpD') },
            { icon: Trophy, t: t('fgame'), d: t('fgameD') },
          ].map(({ icon: Icon, t, d }, i) => <motion.div key={t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07 }}>
            <Card className="h-full p-6"><div className="mb-4 w-fit rounded-2xl bg-mint p-3 text-emerald"><Icon size={22} /></div>
              <h3 className="font-display text-xl font-semibold text-pine">{t}</h3><p className="mt-2 text-sm leading-relaxed text-pine/55">{d}</p></Card>
          </motion.div>)}
        </div>
      </section>

      <section className="reveal bg-white py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">{t('Start here')}</p><h2 className="mt-3 font-display text-4xl font-semibold text-pine md:text-5xl">Popular chemistry courses</h2></div>
            <Link to="/courses" className="btn-secondary">{t('View all courses')} <ArrowRight size={15} /></Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(courses.length ? courses : Array.from({ length: 3 })).map((c, i) => <Link key={c?._id || i} to={c ? `/courses/${c.slug}` : '/courses'}>
              <Card className="h-full overflow-hidden p-6">
                <div className="mb-5 flex h-28 items-center justify-center rounded-2xl bg-forest text-gold"><Beaker size={44} /></div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold">{c?.category || 'Chemistry'}</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-pine">{c?.title || 'Loading course…'}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-pine/55">{c?.description || 'Explore this topic through simple explanations and 3D models.'}</p>
                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-emerald">Explore <ArrowRight size={15} /></div>
              </Card></Link>)}
          </div>
        </div>
      </section>

      <section className="section reveal">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div><p className="eyebrow">{t('Interactive lab')}</p><h2 className="mt-3 font-display text-4xl font-semibold text-pine md:text-5xl">Experiments you can actually touch</h2>
            <p className="mt-5 text-base leading-relaxed text-pine/60">{t('Click any element, rotate a molecule, watch electrons fill their shells. The lab turns abstract textbook pictures into things you can explore with your own hands.')}</p>
            <Link to="/lab" className="btn-primary mt-7">Enter the lab <ArrowRight size={17} /></Link></div>
          <Card className="overflow-hidden !bg-forest p-4"><Molecule3D height={340} interactive /></Card>
        </div>
      </section>

      <section className="reveal bg-forest py-20 text-white md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
          <div><div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs text-gold"><Sparkles size={14} /> {t('Meet ChemTutor')}</div>
            <h2 className="font-display text-4xl font-semibold md:text-5xl">Stuck on a formula? <span className="text-gold">Just ask.</span></h2>
            <p className="mt-5 text-white/65">{t('Upload a photo of your homework or type a question. ChemTutor explains it step by step, gives examples and adapts to your level — in the language that works for you.')}</p>
            <Link to="/tutor" className="btn-gold mt-7">Ask ChemTutor <ArrowRight size={17} /></Link></div>
          <div className="space-y-3">
            {[['Why does sodium react with water?', 'Sodium has one outer electron it really wants to give away…'], ['Explain H₂O step by step', 'Two hydrogen atoms share electrons with one oxygen atom…']].map(([q, a]) => <div key={q} className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p className="text-sm font-semibold text-gold">{q}</p><p className="mt-2 text-sm text-white/70">{a}</p></div>)}
          </div>
        </div>
      </section>

      <section className="reveal px-5 pb-20 md:px-8">
        <div className="mx-auto max-w-7xl rounded-4xl border border-gold/30 bg-cream p-8 md:p-12">
          <div className="text-center"><p className="eyebrow">✦ New Year gift for curious minds ✦</p>
            <h2 className="mt-3 font-display text-4xl font-semibold text-pine md:text-5xl">{t('Three gifts, one account')}</h2>
            <p className="mt-3 text-sm text-pine/60">{t('Everything you need to make 2027 your chemistry year.')}</p></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { icon: FlaskConical, title: 'The 3D Lab', text: 'Rotate molecules and inspect atoms whenever you like.', to: '/lab' },
              { icon: Brain, title: 'ChemTutor', text: 'A patient tutor that explains in your language, step by step.', to: '/tutor' },
              { icon: Target, title: 'AI Quizzes', text: 'Generate a quiz on any topic and track every result.', to: '/tests' },
            ].map(({ icon: Icon, title, text, to }, i) => <motion.div key={title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }}>
              <Link to={to} className="group block h-full rounded-3xl border border-sand bg-white p-6 shadow-soft transition hover:-translate-y-1">
                <div className="mb-4 flex items-center justify-between"><div className="rounded-2xl bg-forest p-3 text-gold"><Icon size={22} /></div><Gift size={20} className="text-gold" /></div>
                <h3 className="font-display text-xl font-semibold text-pine">{title}</h3><p className="mt-2 text-sm text-pine/55">{text}</p>
                <p className="mt-5 flex items-center gap-1 text-sm font-bold text-emerald">{t('Unwrap')} <ArrowRight size={14} /></p>
              </Link></motion.div>)}
          </div>
        </div>
      </section>

      <section className="section reveal">
        <h2 className="text-center font-display text-4xl font-semibold text-pine md:text-5xl">{t('Students love learning this way')}</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            ['“I finally understand electron shells. The 3D model made it click in five minutes.”', 'Dilshod, Grade 9'],
            ['“ChemTutor explains things my teacher explained in 10 minutes — but in a way I actually get.”', 'Malika, Grade 10'],
            ['“Quizzes feel like a game. I kept coming back until I hit 100%.”', 'Sardor, Grade 8'],
          ].map(([text, who]) => <Card key={who} className="p-6">
            <div className="mb-4 flex gap-1 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</div>
            <p className="text-sm leading-relaxed text-pine/75">{text}</p><p className="mt-4 text-xs font-bold uppercase tracking-wider text-emerald">{who}</p></Card>)}
        </div>
      </section>

      <section className="px-5 pb-20 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 rounded-4xl bg-gold px-8 py-12 text-white">
          <div><h2 className="font-display text-3xl font-semibold md:text-4xl">Your chemistry universe is waiting.</h2>
            <p className="mt-2 text-white/80">Free to start. No credit card. Just curiosity.</p></div>
          <Link to="/register" className="btn bg-white text-pine">{t('Create free account')} <ArrowRight size={17} /></Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
