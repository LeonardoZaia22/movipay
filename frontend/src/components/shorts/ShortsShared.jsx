'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BadgeCheck, ChevronLeft, ChevronRight, Heart, MapPin, MessageCircle, MessageSquare, Pause, Phone, Play,
  Plus, Check, Send, Share2, Star, Trash2, Volume2, VolumeX, X, FileText, Crown, Sparkles, Zap, Flame, MessageSquareDashed
} from 'lucide-react';
import api from '@/services/api';
import { mediaStore } from '@/services/mediaStore';
import { useAuth } from '@/context/AuthContext';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';

/* ─── utilidades ────────────────────────────────────────────────── */
export function timeAgo(iso) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'agora';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} d`;
  return new Date(iso).toLocaleDateString('pt-BR');
}

export function compact(n) {
  n = Number(n) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.0', '')} mi`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.0', '')} mil`;
  return String(n);
}

/** Resolve "idb:..." (arquivo enviado pelo trabalhador) em URL utilizável. */
export function useMediaSrc(src) {
  const [url, setUrl] = useState(() => (mediaStore.isLocalRef(src) ? null : src));
  useEffect(() => {
    let alive = true;
    if (!mediaStore.isLocalRef(src)) { setUrl(src); return undefined; }
    mediaStore.resolve(src).then((u) => { if (alive) setUrl(u); }).catch(() => alive && setUrl(null));
    return () => { alive = false; };
  }, [src]);
  return url;
}

export function Avatar({ name = '?', src, size = 44, ring = false }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  return (
    <span
      style={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg,#FF7A00,#22D31B)', color: '#fff', fontWeight: 800, fontSize: size * 0.38, overflow: 'hidden',
        boxShadow: ring ? '0 0 0 2px #fff' : 'none',
        position: 'relative',
      }}
    >
      {src ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
    </span>
  );
}

export function PlanChip({ slug, label, small }) {
  if (!slug || slug === 'formiga') return null;
  const queen = slug === 'rainha';
  return (
    <motion.span
      whileHover={{ scale: 1.05, rotate: [-1, 1, -1] }}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4, padding: small ? '1px 7px' : '2px 9px', borderRadius: 999,
        fontSize: small ? 10 : 11, fontWeight: 800, letterSpacing: 0.3, color: '#fff',
        background: queen ? 'linear-gradient(135deg,#F59E0B,#EF4444)' : 'linear-gradient(135deg,#FF7A00,#22D31B)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        cursor: 'default',
      }}
    >
      {queen ? <Crown size={small ? 10 : 12} /> : <Star size={small ? 10 : 12} />}
      {label || (queen ? 'Rainha' : 'Operária')}
    </motion.span>
  );
}

/* ─── mídia (foto / vídeo / carrossel) ──────────────────────────── */
function MediaItem({ item, active, paused, muted, onProgress, onVideoRef, onEnded }) {
  const src = useMediaSrc(item.src);
  const ref = useRef(null);

  useEffect(() => { if (item.type === 'video') onVideoRef?.(ref.current); }, [item.type, onVideoRef, src]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active && !paused) {
      const p = v.play();
      if (p?.catch) p.catch(() => {});
    } else {
      v.pause();
      if (!active) { try { v.currentTime = 0; } catch { /* ainda sem metadata */ } }
    }
  }, [active, paused, src]);

  if (!src) {
    return <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 13 }}>Carregando…</div>;
  }
  if (item.type === 'video') {
    return (
      <video
        ref={ref} src={src} loop playsInline muted={muted} preload="metadata"
        onTimeUpdate={(e) => onProgress?.(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
        onEnded={onEnded}
        style={{ width: '100%', height: '100%', objectFit: 'cover', background: '#000' }}
      />
    );
  }
  return <img src={src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', userSelect: 'none' }} />;
}

/* ─── Estilos Globais para o Shorts ──────────────────────────────── */
const SHORTS_CSS = `
  @keyframes floatBg {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(20px, -20px) scale(1.1); }
  }
  @keyframes neonGlow {
    0%, 100% { box-shadow: 0 0 10px rgba(255,122,0,0.3), 0 0 20px rgba(34,211,27,0.2); }
    50% { box-shadow: 0 0 20px rgba(255,122,0,0.6), 0 0 40px rgba(34,211,27,0.4); }
  }
  @keyframes shimmerText {
    0% { background-position: 0% 50%; }
    100% { background-position: 200% 50%; }
  }
  .shorts-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 10;
    width: 34px; height: 34px; border-radius: 50%; border: none;
    background: rgba(0,0,0,0.4); backdrop-filter: blur(8px); color: #fff;
    display: flex; align-items: center; justify-content: center; cursor: pointer;
    transition: all 0.2s;
  }
  .shorts-arrow:hover { background: rgba(255,122,0,0.6); transform: translateY(-50%) scale(1.1); }
  .shorts-sheet {
    position: fixed; z-index: 61; bottom: 0; left: 0; right: 0; height: 65vh;
    border-radius: 24px 24px 0 0; display: flex; flex-direction: column;
    box-shadow: 0 -10px 40px rgba(0,0,0,0.2);
  }
  @media (min-width: 768px) {
    .shorts-sheet { left: auto; right: 0; top: 0; bottom: 0; height: 100vh; width: 400px; border-radius: 0; border-left: 1px solid rgba(255,255,255,0.1); }
  }
  .shorts-hscroll::-webkit-scrollbar { display: none; }
  .shorts-hscroll { -ms-overflow-style: none; scrollbar-width: none; }
`;

/* ─── cartão de um short ────────────────────────────────────────── */
export function ShortCard({ short, active, muted, onToggleMute, onChange, onOpenComments, onContact, readOnly = false, compactMode = false }) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [slide, setSlide] = useState(0);
  const [burst, setBurst] = useState(0);
  const [busy, setBusy] = useState(false);
  const scroller = useRef(null);
  const isVideo = short.media_type === 'video';
  const isCarousel = short.media.length > 1;

  useEffect(() => { if (!active) { setPaused(false); setProgress(0); } }, [active]);

  const goSlide = (i) => {
    const el = scroller.current;
    if (!el) return;
    const idx = Math.max(0, Math.min(short.media.length - 1, i));
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  const toggleLike = useCallback(async () => {
    if (readOnly || busy) return;
    setBusy(true);
    const next = !short.liked_by_me;
    onChange?.({ ...short, liked_by_me: next, likes_count: short.likes_count + (next ? 1 : -1) });
    if (next) setBurst((b) => b + 1);
    try {
      const { data } = next ? await api.post(`/shorts/${short.id}/like`) : await api.delete(`/shorts/${short.id}/like`);
      onChange?.({ ...short, liked_by_me: data.liked, likes_count: data.likes_count });
    } catch {
      onChange?.(short);
      toast('Não foi possível curtir agora.', 'error');
    } finally { setBusy(false); }
  }, [short, readOnly, busy, onChange, toast]);

  const toggleFollow = async () => {
    if (readOnly || short.is_mine) return;
    const next = !short.following;
    onChange?.({ ...short, following: next }, { followWorker: short.worker_id, following: next });
    try {
      const { data } = next ? await api.post(`/workers/${short.worker_id}/follow`) : await api.delete(`/workers/${short.worker_id}/follow`);
      onChange?.({ ...short, following: data.following, worker_followers: data.followers }, { followWorker: short.worker_id, following: data.following });
      toast(next ? `Você agora segue ${short.worker_name.split(' ')[0]}` : 'Você deixou de seguir', next ? 'success' : 'info');
    } catch {
      onChange?.(short, { followWorker: short.worker_id, following: short.following });
      toast('Não foi possível atualizar agora.', 'error');
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/client/shorts?short=${short.id}`;
    const text = `${short.worker_name} no MoviPay: ${short.caption || 'confira esta publicação'}`;
    try {
      if (navigator.share) { await navigator.share({ title: 'MoviPay', text, url }); return; }
      await navigator.clipboard.writeText(url);
      toast('Link copiado!', 'success');
    } catch { /* usuário cancelou */ }
  };

  const onMediaClick = () => { if (isVideo) setPaused((p) => !p); };
  const profileHref = `/client/workers/${short.worker_id}`;

  const actionBtnStyle = {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer', color: '#fff',
    fontSize: 11, fontWeight: 700, textShadow: '0 1px 6px rgba(0,0,0,0.6)', position: 'relative'
  };
  const circleStyle = { width: 46, height: 46, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.38)', backdropFilter: 'blur(6px)', transition: 'transform .15s' };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: compactMode ? 18 : 22, overflow: 'hidden', background: '#000', boxShadow: '0 18px 50px rgba(0,0,0,0.35)' }}>
      <style>{SHORTS_CSS}</style>

      {/* Fundo animado do card */}
      <div style={{ position: 'absolute', inset: -20, background: 'linear-gradient(135deg, rgba(255,122,0,0.15), rgba(34,211,27,0.15))', filter: 'blur(40px)', animation: 'floatBg 8s ease-in-out infinite', zIndex: 0, pointerEvents: 'none' }} />

      {/* mídia */}
      <div
        onClick={onMediaClick}
        onDoubleClick={() => { if (!short.liked_by_me) toggleLike(); else setBurst((b) => b + 1); }}
        style={{ position: 'absolute', inset: 0, cursor: isVideo ? 'pointer' : 'default', zIndex: 1 }}
      >
        {isCarousel ? (
          <div
            ref={scroller}
            onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="shorts-hscroll"
            style={{ display: 'flex', width: '100%', height: '100%', overflowX: 'auto', scrollSnapType: 'x mandatory' }}
          >
            {short.media.map((m, i) => (
              <div key={i} style={{ flex: '0 0 100%', height: '100%', scrollSnapAlign: 'start' }}>
                <MediaItem item={m} active={active && slide === i} paused={paused} muted={muted} />
              </div>
            ))}
          </div>
        ) : (
          <MediaItem
            item={short.media[0]} active={active} paused={paused} muted={muted}
            onProgress={isVideo ? setProgress : undefined}
          />
        )}
      </div>

      {/* gradientes sobrepostos */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2, background: 'linear-gradient(180deg,rgba(0,0,0,0.4) 0%,transparent 25%,transparent 55%,rgba(0,0,0,0.85) 100%)' }} />

      {/* topo */}
      <div style={{ position: 'absolute', top: 16, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none', zIndex: 5 }}>
        <motion.span initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} style={{ fontSize: 11, fontWeight: 800, color: '#fff', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 999, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Zap size={12} color="#FFB627" /> {short.category_name}
        </motion.span>
        {isVideo && (
          <motion.button
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring' }}
            onClick={(e) => { e.stopPropagation(); onToggleMute?.(); }}
            aria-label={muted ? 'Ativar som' : 'Desativar som'}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            style={{ ...circleStyle, width: 38, height: 38, border: '1px solid rgba(255,255,255,0.2)', color: '#fff', cursor: 'pointer', pointerEvents: 'auto' }}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </motion.button>
        )}
      </div>

      {/* pausa */}
      <AnimatePresence>
        {isVideo && paused && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 1.5 }} transition={{ duration: 0.2 }}
            style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 5 }}
          >
            <span style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', border: '2px solid rgba(255,255,255,0.3)' }}>
              <Play size={38} fill="#fff" style={{ marginLeft: 6 }} />
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* coração do duplo toque */}
      <AnimatePresence>
        {burst > 0 && (
          <motion.div
            key={burst} initial={{ opacity: 1, scale: 0.2, y: 50 }} animate={{ opacity: 0, scale: 2, y: -100 }} transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 6 }}
          >
            <Heart size={120} fill="#FF3D5A" color="#FF3D5A" style={{ filter: 'drop-shadow(0 0 20px rgba(255,61,90,0.8))' }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* setas do carrossel */}
      {isCarousel && (
        <>
          {slide > 0 && <button aria-label="Anterior" onClick={(e) => { e.stopPropagation(); goSlide(slide - 1); }} className="shorts-arrow" style={{ left: 12, zIndex: 10 }}><ChevronLeft size={20} /></button>}
          {slide < short.media.length - 1 && <button aria-label="Próxima" onClick={(e) => { e.stopPropagation(); goSlide(slide + 1); }} className="shorts-arrow" style={{ right: 70, zIndex: 10 }}><ChevronRight size={20} /></button>}
          <div style={{ position: 'absolute', top: 60, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 6, pointerEvents: 'none', zIndex: 5 }}>
            {short.media.map((_, i) => (
              <motion.span key={i} animate={{ width: i === slide ? 20 : 6, background: i === slide ? '#fff' : 'rgba(255,255,255,0.4)' }} style={{ height: 6, borderRadius: 3, transition: 'all .2s' }} />
            ))}
          </div>
        </>
      )}

      {/* barra de progresso do vídeo */}
      {isVideo && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: 'rgba(255,255,255,0.2)', zIndex: 5 }}>
          <div style={{ width: `${Math.min(100, progress * 100)}%`, height: '100%', background: 'linear-gradient(90deg,#FF7A00,#FFB627)', boxShadow: '0 0 10px rgba(255,122,0,0.8)', transition: 'width .2s linear' }} />
        </div>
      )}

      {/* coluna de ações */}
      <div style={{ position: 'absolute', right: 12, bottom: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, zIndex: 10 }}>
        {/* avatar + seguir */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ position: 'relative', marginBottom: 12 }}>
          <Link href={profileHref} aria-label={`Ver perfil de ${short.worker_name}`} onClick={(e) => e.stopPropagation()}>
            <motion.div whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.9 }}>
              <Avatar name={short.worker_name} src={short.worker_avatar_url} size={50} ring />
            </motion.div>
          </Link>
          {!readOnly && !short.is_mine && (
            <motion.button
              onClick={(e) => { e.stopPropagation(); toggleFollow(); }}
              aria-label={short.following ? 'Deixar de seguir' : 'Seguir'}
              whileHover={{ scale: 1.2, rotate: 90 }}
              whileTap={{ scale: 0.8 }}
              style={{
                position: 'absolute', left: '50%', bottom: -12, transform: 'translateX(-50%)', width: 26, height: 26, borderRadius: '50%',
                border: '2px solid #fff', background: short.following ? '#22D31B' : '#FF7A00', color: '#fff', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, zIndex: 2,
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
              }}
            >
              {short.following ? <Check size={14} strokeWidth={3} /> : <Plus size={16} strokeWidth={3} />}
            </motion.button>
          )}
        </motion.div>

        {/* botões de ação com animação staggered */}
        {[
          { icon: Heart, label: compact(short.likes_count), active: short.liked_by_me, color: short.liked_by_me ? '#FF3D5A' : '#fff', onClick: toggleLike, disabled: readOnly },
          { icon: MessageCircle, label: compact(short.comments_count), onClick: () => onOpenComments?.(short) },
          { icon: MessageSquare, label: 'Contato', color: 'linear-gradient(135deg,#FF7A00,#FF9A33)', onClick: () => onContact?.(short), hide: readOnly || short.is_mine },
          { icon: isVideo && paused ? Play : isVideo ? Pause : null, label: isVideo ? (paused ? 'Play' : 'Pausar') : null, onClick: () => setPaused((p) => !p) },
          { icon: Share2, label: 'Share', onClick: share },
        ].map((btn, i) => {
          if (!btn || (btn.hide)) return null;
          const Icon = btn.icon;
          if (!Icon) return null;
          return (
            <motion.button
              key={i}
              initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + (i * 0.1), type: 'spring' }}
              onClick={(e) => { e.stopPropagation(); btn.onClick(); }} disabled={btn.disabled}
              style={{ ...actionBtnStyle, cursor: btn.disabled ? 'default' : 'pointer' }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.85 }}
            >
              <motion.span
                whileHover={{ background: 'rgba(255,255,255,0.2)' }}
                style={{
                  ...circleStyle,
                  background: btn.color?.includes('gradient') ? btn.color : circleStyle.background,
                  boxShadow: btn.active ? '0 0 15px rgba(255,61,90,0.5)' : 'none'
                }}
              >
                <Icon size={24} fill={btn.active ? '#FF3D5A' : 'none'} color={btn.active ? '#FF3D5A' : '#fff'} />
              </motion.span>
              <span style={{ background: 'rgba(0,0,0,0.4)', padding: '2px 6px', borderRadius: 10 }}>{btn.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* rodapé: autor + legenda */}
      <div style={{ position: 'absolute', left: 16, right: 80, bottom: 20, color: '#fff', pointerEvents: 'none', zIndex: 5 }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', pointerEvents: 'auto' }}>
          <Link href={profileHref} onClick={(e) => e.stopPropagation()} style={{ fontWeight: 900, fontSize: 18, textDecoration: 'none', background: 'linear-gradient(90deg,#FF7A00,#FFD700,#22D31B)', backgroundSize: '200% auto', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', animation: 'shimmerText 3s linear infinite' }}>
            {short.worker_name}
          </Link>
          {short.worker_verified && <BadgeCheck size={18} color="#22D31B" />}
          <PlanChip slug={short.worker_plan} label={short.worker_plan_badge} small />
        </motion.div>
        
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12.5, opacity: 0.95, marginTop: 6, flexWrap: 'wrap', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
          {short.worker_avg_rating && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Star size={14} fill="#FFB627" color="#FFB627" />{Number(short.worker_avg_rating).toFixed(1)}</span>}
          {short.worker_city && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><MapPin size={14} />{short.worker_city}</span>}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <motion.i animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ width: 8, height: 8, borderRadius: '50%', background: short.worker_is_available ? '#22D31B' : '#9ca3af', display: 'inline-block', boxShadow: short.worker_is_available ? '0 0 10px #22D31B' : 'none' }} />
            {short.worker_is_available ? 'Disponível' : 'Indisponível'}
          </span>
        </motion.div>

        {short.caption && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.4, textShadow: '0 1px 4px rgba(0,0,0,0.8)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {short.caption}
          </motion.p>
        )}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} style={{ fontSize: 11, opacity: 0.8, marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Sparkles size={12} /> {timeAgo(short.created_at)}{short.updated_at ? ' · editado' : ''}
        </motion.div>
      </div>
    </div>
  );
}

/* ─── comentários (gaveta lateral / folha inferior) ─────────────── */
export function CommentsPanel({ short, open, onClose, onCountChange }) {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open || !short) return;
    setLoading(true);
    api.get(`/shorts/${short.id}/comments`).then((r) => setItems(r.data.comments || [])).catch(() => toast('Erro ao carregar comentários', 'error')).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, short?.id]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/shorts/${short.id}/comments`, { content: text });
      const next = [data, ...items];
      setItems(next);
      onCountChange?.(short.id, next.length);
      setText('');
    } catch (err) {
      toast(err.response?.data?.message || 'Não foi possível comentar.', 'error');
    } finally { setSending(false); }
  }

  async function remove(c) {
    try {
      await api.delete(`/shorts/${short.id}/comments/${c.id}`);
      const next = items.filter((x) => x.id !== c.id);
      setItems(next);
      onCountChange?.(short.id, next.length);
    } catch (err) {
      toast(err.response?.data?.message || 'Não foi possível remover.', 'error');
    }
  }

  const canDelete = (c) => c.is_mine || short?.is_mine;

  return (
    <AnimatePresence>
      {open && short && (
        <>
          <motion.div
            key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 60 }}
          />
          <motion.aside
            key="panel" className="shorts-sheet"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            role="dialog" aria-label="Comentários"
            style={{
              background: darkMode ? 'rgba(22, 31, 19, 0.85)' : 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(20px) saturate(180%)',
              color: theme.text,
              borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}`,
              boxShadow: '0 -10px 40px rgba(0,0,0,0.3)'
            }}
          >
            <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: `1px solid ${theme.line}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: 16 }}>Comentários</strong>
                <span style={{ background: 'rgba(255,122,0,0.15)', color: '#FF7A00', fontWeight: 800, padding: '2px 8px', borderRadius: 99, fontSize: 12 }}>{items.length}</span>
              </div>
              <motion.button whileHover={{ rotate: 90, scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onClose} aria-label="Fechar" style={{ background: 'rgba(0,0,0,0.05)', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.textMuted, cursor: 'pointer' }}><X size={20} /></motion.button>
            </header>

            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px' }}>
              {loading && <div style={{ textAlign: 'center', padding: 20 }}><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} style={{ display: 'inline-block' }}><Sparkles size={24} color="#FF7A00" /></motion.div></div>}
              
              {!loading && items.length === 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', padding: '40px 8px', color: theme.textMuted }}>
                  <MessageSquareDashed size={48} style={{ opacity: 0.3, marginBottom: 12 }} />
                  <p style={{ fontSize: 15, margin: 0, fontWeight: 600 }}>Nenhum comentário ainda</p>
                  <p style={{ fontSize: 13, margin: '4px 0 0' }}>Seja o primeiro a deixar sua marca!</p>
                </motion.div>
              )}
              
              <AnimatePresence>
                {items.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: `1px solid ${theme.line}` }}>
                    <Avatar name={c.user_name} size={38} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                        <strong>{c.user_name}</strong>
                        {c.is_author && <span style={{ fontSize: 10, fontWeight: 800, color: '#fff', background: 'linear-gradient(90deg,#FF7A00,#FFB627)', borderRadius: 999, padding: '2px 8px' }}>Autor</span>}
                        <span style={{ color: theme.textMuted, fontSize: 11 }}>{timeAgo(c.created_at)}</span>
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.4, wordBreak: 'break-word' }}>{c.content}</p>
                    </div>
                    {canDelete(c) && (
                      <motion.button whileHover={{ scale: 1.1, color: '#EF4444' }} whileTap={{ scale: 0.9 }} onClick={() => remove(c)} aria-label="Remover comentário" style={{ background: 'none', border: 'none', color: theme.textMuted, cursor: 'pointer', alignSelf: 'flex-start', padding: 4 }}>
                        <Trash2 size={16} />
                      </motion.button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <form onSubmit={send} style={{ display: 'flex', gap: 10, padding: '16px 20px', borderTop: `1px solid ${theme.line}`, background: darkMode ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.5)' }}>
              <input
                ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder={`Comentar como ${user?.name?.split(' ')[0] || 'você'}…`}
                style={{ flex: 1, minWidth: 0, borderRadius: 999, border: `1px solid ${theme.line}`, background: darkMode ? 'rgba(255,255,255,0.08)' : '#f5f5f0', color: theme.text, padding: '12px 18px', fontSize: 14, outline: 'none', transition: 'border 0.2s' }}
                onFocus={(e) => e.target.style.borderColor = '#FF7A00'}
                onBlur={(e) => e.target.style.borderColor = theme.line}
              />
              <motion.button
                type="submit" disabled={!text.trim() || sending} aria-label="Enviar"
                whileHover={text.trim() ? { scale: 1.1, rotate: -10 } : {}}
                whileTap={text.trim() ? { scale: 0.9 } : {}}
                style={{ width: 46, height: 46, borderRadius: '50%', border: 'none', color: '#fff', cursor: text.trim() ? 'pointer' : 'default', background: 'linear-gradient(135deg,#FF7A00,#FF9A33)', opacity: !text.trim() || sending ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: text.trim() ? '0 4px 15px rgba(255,122,0,0.4)' : 'none' }}
              >
                <Send size={18} style={{ marginLeft: -2, marginTop: 2 }} />
              </motion.button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ─── contato com o trabalhador ─────────────────────────────────── */
export function ContactSheet({ short, open, onClose }) {
  const router = useRouter();
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);
  if (!short) return null;
  const digits = (short.worker_phone || '').replace(/\D/g, '');
  const wa = digits ? `https://wa.me/55${digits.replace(/^55/, '')}?text=${encodeURIComponent(`Olá, ${short.worker_name.split(' ')[0]}! Vi sua publicação no MoviPay e gostaria de um orçamento.`)}` : null;

  const option = (icon, title, sub, onClick, accent) => (
    <motion.button
      whileHover={{ scale: 1.02, y: -2, boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 14, width: '100%', textAlign: 'left', padding: '14px 16px', borderRadius: 16, cursor: 'pointer',
        border: `1px solid ${theme.cardBorder}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fafaf7', color: theme.text,
        position: 'relative', overflow: 'hidden'
      }}
    >
      <span style={{ width: 44, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: accent, flexShrink: 0, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>{icon}</span>
      <span style={{ flex: 1 }}>
        <strong style={{ display: 'block', fontSize: 15 }}>{title}</strong>
        <span style={{ fontSize: 12, color: theme.textMuted }}>{sub}</span>
      </span>
      <ChevronRight size={20} color={theme.textMuted} />
    </motion.button>
  );

  return (
    <Modal open={open} onClose={onClose} title={`Falar com ${short.worker_name.split(' ')[0]}`} size="sm">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, padding: '0 4px' }}>
        <Avatar name={short.worker_name} src={short.worker_avatar_url} size={54} />
        <div>
          <strong style={{ color: theme.text, fontSize: 17 }}>{short.worker_name}</strong>
          <div style={{ fontSize: 13, color: theme.textMuted, display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <Star size={13} fill="#FFB627" color="#FFB627" /> {short.category_name} {short.worker_city ? `· ${short.worker_city}` : ''}
          </div>
        </div>
      </motion.div>
      
      <div style={{ display: 'grid', gap: 10 }}>
        {option(<FileText size={20} />, 'Pedir orçamento / agendar', 'Abre o perfil para solicitar o serviço', () => { onClose(); router.push(`/client/workers/${short.worker_id}`); }, 'linear-gradient(135deg,#FF7A00,#FF9A33)')}
        {option(<MessageCircle size={20} />, 'Conversar no chat', 'Se você já tem um pedido, abre a conversa', () => { onClose(); router.push(`/client/chat?worker=${short.worker_id}`); }, 'linear-gradient(135deg,#22D31B,#15A80F)')}
        {wa && option(<Send size={20} />, 'WhatsApp', short.worker_phone, () => { window.open(wa, '_blank', 'noopener'); }, '#25D366')}
        {digits && option(<Phone size={20} />, 'Ligar', short.worker_phone, () => { window.location.href = `tel:+55${digits.replace(/^55/, '')}`; }, '#3B82F6')}
      </div>
    </Modal>
  );
}