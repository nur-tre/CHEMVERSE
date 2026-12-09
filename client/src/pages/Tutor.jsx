import { useEffect, useRef, useState } from 'react';

const VOICE_LANG = { en: 'en-US', uz: 'uz-UZ', ru: 'ru-RU' };
import { motion } from 'framer-motion';
import { Bot, Camera, Copy, ImagePlus, Mic, RefreshCw, Send, Sparkles, User, Volume2 } from 'lucide-react';
import { aiAPI } from '../services/api.js';
import { errorMessage } from '../services/api.js';
import { Card, CopyButton, Empty, Notice, PageHeader } from '../components/ui/Common.jsx';
import { useApp } from '../context/useApp.js';

const SUGGESTIONS = ['Explain atoms like I am 12', 'Why is water called H₂O?', 'Balance this equation step by step', 'What is a covalent bond?'];

export default function Tutor() {
  const { toast, language, t } = useApp();
  const [convos, setConvos] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [image, setImage] = useState(null);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const recognition = useRef(null);
  const end = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceSupported(false); return; }
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => { setInput(e.results[0][0].transcript); setListening(false); };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognition.current = rec;
    return () => rec.abort?.();
  }, []);

  const dictate = () => {
    if (!recognition.current) return;
    recognition.current.lang = VOICE_LANG[language] || 'en-US';
    if (listening) { recognition.current.stop(); setListening(false); }
    else { recognition.current.start(); setListening(true); }
  };
  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*#`>]/g, '').slice(0, 800));
    u.lang = VOICE_LANG[language] || 'en-US';
    window.speechSynthesis.speak(u);
  };
  useEffect(() => { aiAPI.conversations().then((d) => setConvos(d.conversations || [])).catch(() => {}); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);

  const ask = async (text) => {
    const q = (text ?? input).trim(); if (!q || busy) return;
    setInput(''); setBusy(true); setError(null);
    const id = `tmp-${Date.now()}`;
    setMessages((m) => [...m, { _id: id, role: 'user', content: q }]);
    try {
      const d = await aiAPI.ask({ message: q, conversationId: active, level: 'beginner', language });
      setMessages((m) => [...m.filter((x) => x._id !== id), d.userMessage, d.assistantMessage]);
      if (!active) { setActive(d.conversationId); aiAPI.conversations().then((r) => setConvos(r.conversations || [])); }
    } catch (e) { setMessages((m) => m.filter((x) => x._id !== id)); setError(e); }
    finally { setBusy(false); }
  };

  const open = async (id) => { setActive(id); try { const d = await aiAPI.conversation(id); setMessages(d.messages || []); } catch (e) { setError(e); } };
  const analyze = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const form = new FormData(); form.append('image', file);
    setBusy(true); setError(null);
    try { const d = await aiAPI.analyze(form); const a = d.analysis || {};
      const text = a.readable === false ? `I couldn't read this image clearly. ${a.explanation || ''}` : `**${a.topic || 'Homework'}**\n\n${a.answer || ''}\n\n${(a.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n${a.explanation || ''}`;
      setMessages((m) => [...m, { _id: `img-${Date.now()}`, role: 'user', content: '📷 Uploaded homework image' }, { _id: `ai-${Date.now()}`, role: 'assistant', content: text }]);
      toast('Homework analyzed.');
    } catch (err) { setError(err); } finally { setBusy(false); setImage(null); }
  };

  return <div>
    <PageHeader eyebrow="CHEMVERSE · AI TUTOR" title={t('ChemTutor')} subtitle={t('Ask anything — even your homework photo. Every answer is explained step by step.')} icon={Bot} />
    <Notice error={error} />
    <div className="grid gap-5 lg:grid-cols-4">
      <Card className="p-4 lg:col-span-1">
        <p className="eyebrow mb-3">Conversations</p>
        <button className="btn-secondary mb-3 w-full !py-2 text-xs" onClick={() => { setActive(null); setMessages([]); }}>New question</button>
        {convos.length ? <div className="space-y-1">{convos.map((c) => <button key={c._id} onClick={() => open(c._id)} className={`block w-full rounded-xl px-3 py-2 text-left text-xs ${active === c._id ? 'bg-mint text-emerald' : 'text-pine/60 hover:bg-cream'}`}>{c.title}</button>)}</div>
          : <p className="py-6 text-center text-xs text-pine/40">{t('No conversations yet')}</p>}
      </Card>
      <Card className="flex min-h-[520px] flex-col p-0 lg:col-span-3">
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.length === 0 ? <div className="py-10 text-center"><div className="mx-auto mb-4 w-fit rounded-2xl bg-mint p-5 text-emerald"><Sparkles size={28} /></div>
            <h2 className="font-display text-2xl font-semibold text-pine">{t('What are you curious about?')}</h2>
            <p className="mt-2 text-sm text-pine/50">{t('ChemTutor adapts to your level and explains things simply.')}</p>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">{SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)} className="rounded-2xl border border-sand p-3 text-left text-xs text-pine/60 hover:border-emerald">{s}</button>)}</div></div>
            : messages.map((m) => <motion.div key={m._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${m.role === 'user' ? 'bg-cream text-pine/50' : 'bg-forest text-gold'}`}>{m.role === 'user' ? <User size={16} /> : <Bot size={16} />}</div>
              <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'bg-mint text-pine' : 'border border-sand bg-white text-pine/80'}`}>{m.content}
                {m.role === 'assistant' && <div className="mt-3 flex items-center gap-3 border-t border-sand pt-2"><CopyButton text={m.content} />
                  <button className="text-xs font-semibold text-emerald" onClick={() => speak(m.content)}><Volume2 size={13} className="mr-1 inline" /> {t('Listen')}</button></div>}</div>
            </motion.div>)}
          {busy && <div className="flex items-center gap-2 text-sm text-pine/50"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald" /> ChemTutor is thinking…</div>}
          <div ref={end} />
        </div>
        <div className="border-t border-sand p-4">
          <div className="flex items-end gap-2">
            <label className="btn-secondary cursor-pointer !px-3 !py-3"><Camera size={17} /><input type="file" accept="image/*" hidden onChange={analyze} /></label>
            {voiceSupported && <button onClick={dictate} className={`btn !px-3 !py-3 ${listening ? 'bg-emerald text-white' : 'btn-secondary'}`} title={t('Speak your question')}><Mic size={17} /></button>}
            <textarea className="input min-h-[48px] max-h-32 flex-1 resize-none py-3.5" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } }} placeholder="Ask a chemistry question…" />
            <button className="btn-primary !px-4 !py-3.5" disabled={!input.trim() || busy} onClick={() => ask()}><Send size={17} /></button>
          </div>
        </div>
      </Card>
    </div>
  </div>;
}
