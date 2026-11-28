'use client';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, Film, X } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import { useToast } from '@/components/ui/Toast';
import { ShortCard, CommentsPanel, ContactSheet } from '@/components/shorts/ShortsShared';
import api from '@/services/api';

function ShortsFeed() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);

  const workerFilter = params.get('worker');
  const focusShort = params.get('short');

  const [shorts, setShorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all'); // all | following
  const [activeId, setActiveId] = useState(null);
  const [muted, setMuted] = useState(true);
  const [commentsFor, setCommentsFor] = useState(null);
  const [contactFor, setContactFor] = useState(null);
  const feedRef = useRef(null);
  const itemRefs = useRef(new Map());
  const focused = useRef(false);

  useEffect(() => {
    api.get('/shorts')
      .then((r) => setShorts(r.data.shorts || []))
      .catch(() => toast('Erro ao carregar os Shorts', 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    let list = shorts;
    if (workerFilter) list = list.filter((s) => String(s.worker_id) === String(workerFilter));
    else if (tab === 'following') list = list.filter((s) => s.following);
    return list;
  }, [shorts, tab, workerFilter]);

  // Qual item está na tela → toca o vídeo dele e conta a visualização.
  useEffect(() => {
    const root = feedRef.current;
    if (!root || visible.length === 0) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => { if (en.isIntersecting && en.intersectionRatio >= 0.6) setActiveId(Number(en.target.dataset.id)); });
      },
      { root, threshold: [0.6] }
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => { if (activeId == null && visible[0]) setActiveId(visible[0].id); }, [visible, activeId]);

  useEffect(() => {
    if (activeId == null) return undefined;
    const t = setTimeout(() => api.post(`/shorts/${activeId}/view`).catch(() => {}), 1200);
    return () => clearTimeout(t);
  }, [activeId]);

  // ?short=ID → rola até a publicação compartilhada
  useEffect(() => {
    if (!focusShort || focused.current || visible.length === 0) return;
    const el = itemRefs.current.get(Number(focusShort));
    if (el) { focused.current = true; el.scrollIntoView(); setActiveId(Number(focusShort)); }
  }, [focusShort, visible]);

  const updateShort = useCallback((next, follow) => {
    setShorts((list) => list.map((s) => {
      if (follow && s.worker_id === follow.followWorker) return { ...s, following: follow.following, ...(s.id === next.id ? next : {}) };
      return s.id === next.id ? { ...s, ...next } : s;
    }));
  }, []);

  const setCommentCount = useCallback((id, n) => setShorts((list) => list.map((s) => (s.id === id ? { ...s, comments_count: n } : s))), []);

  const step = useCallback((dir) => {
    const idx = visible.findIndex((s) => s.id === activeId);
    const target = visible[Math.max(0, Math.min(visible.length - 1, idx + dir))];
    if (target) itemRefs.current.get(target.id)?.scrollIntoView({ behavior: 'smooth' });
  }, [visible, activeId]);

  // Atalhos: ↑ ↓ navegam, M som
  useEffect(() => {
    const onKey = (e) => {
      if (commentsFor || contactFor) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
      if (e.key.toLowerCase() === 'm') setMuted((m) => !m);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, commentsFor, contactFor]);

  const chip = (id, label) => (
    <button
      key={id} onClick={() => setTab(id)}
      style={{
        padding: '6px 16px', borderRadius: 999, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 800,
        color: tab === id ? '#fff' : (darkMode ? 'rgba(255,255,255,0.8)' : '#17241A'), background: tab === id ? 'linear-gradient(135deg,#FF7A00,#FF9A33)' : (darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.07)'),
      }}
    >
      {label}
    </button>
  );

  const liveComments = commentsFor ? shorts.find((s) => s.id === commentsFor.id) || commentsFor : null;

  return (
    <div style={{ position: 'relative', background: darkMode ? '#0b110a' : '#efefe8' }}>
      {/* abas */}
      <div style={{ height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: darkMode ? '#0b110a' : '#efefe8' }}>
        {workerFilter ? (
          <button onClick={() => router.push('/client/shorts')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 999, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 800, color: '#fff', background: 'rgba(0,0,0,0.6)' }}>
            Publicações de {visible[0]?.worker_name?.split(' ')[0] || 'profissional'} <X size={14} />
          </button>
        ) : (
          <>{chip('all', 'Para você')}{chip('following', 'Seguindo')}</>
        )}
      </div>

      {/* navegação (desktop) */}
      <div className="hidden lg:flex" style={{ position: 'absolute', zIndex: 5, right: 28, top: '55%', transform: 'translateY(-50%)', flexDirection: 'column', gap: 10 }}>
        <button onClick={() => step(-1)} aria-label="Anterior" style={navBtn(darkMode)}><ChevronUp size={22} /></button>
        <button onClick={() => step(1)} aria-label="Próximo" style={navBtn(darkMode)}><ChevronDown size={22} /></button>
      </div>

      <div ref={feedRef} className="shorts-feed">
        {loading && <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.textMuted }}>Carregando Shorts…</div>}

        {!loading && visible.length === 0 && (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, color: theme.text }}>
            <Film size={48} color="#FF7A00" />
            <h2 style={{ margin: '14px 0 6px', fontSize: 20, fontWeight: 800 }}>
              {tab === 'following' && !workerFilter ? 'Você ainda não segue ninguém' : 'Nenhuma publicação por aqui'}
            </h2>
            <p style={{ margin: 0, maxWidth: 320, fontSize: 14, color: theme.textMuted }}>
              {tab === 'following' && !workerFilter ? 'Toque no “+” do avatar de um profissional para seguir e acompanhar as publicações dele aqui.' : 'Quando os profissionais publicarem, os Shorts aparecem aqui.'}
            </p>
            {tab === 'following' && !workerFilter && (
              <button onClick={() => setTab('all')} style={{ marginTop: 16, padding: '10px 22px', borderRadius: 999, border: 'none', color: '#fff', fontWeight: 800, cursor: 'pointer', background: 'linear-gradient(135deg,#FF7A00,#FF9A33)' }}>Explorar “Para você”</button>
            )}
          </div>
        )}

        {visible.map((s) => (
          <section key={s.id} data-id={s.id} ref={(el) => { if (el) itemRefs.current.set(s.id, el); else itemRefs.current.delete(s.id); }} className="shorts-item">
            <div className="shorts-stage">
              <ShortCard
                short={s} active={activeId === s.id} muted={muted} onToggleMute={() => setMuted((m) => !m)}
                onChange={updateShort} onOpenComments={setCommentsFor} onContact={setContactFor}
              />
            </div>
          </section>
        ))}
      </div>

      <CommentsPanel short={liveComments} open={!!commentsFor} onClose={() => setCommentsFor(null)} onCountChange={setCommentCount} />
      <ContactSheet short={contactFor} open={!!contactFor} onClose={() => setContactFor(null)} />
    </div>
  );
}

const navBtn = (dark) => ({
  width: 44, height: 44, borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)', color: dark ? '#fff' : '#17241A',
});

export default function ClientShortsPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={null}>
        <ShortsFeed />
      </Suspense>
    </DashboardLayout>
  );
}
