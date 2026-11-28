'use client';
import { useEffect, useState, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useInView, MotionConfig, useReducedMotion } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useForm, rules } from '@/hooks/useForm';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import api from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/formatters';

/* ─── FOLHAS — moeda de desconto do MoviPay ────────────────────────
   1 folha = R$ 0,04 em desconto acumulado. Resgatável em cupons por
   faixa de saldo. */
const FOLHA_VALUE = 0.04;
const FOLHA_COUPONS = [
  { id: 'c1', cost: 100, label: '5% off',  desc: 'em qualquer serviço',        icon: 'gift' },
  { id: 'c2', cost: 250, label: '10% off', desc: 'em serviços acima de R$100', icon: 'sparkle' },
  { id: 'c3', cost: 400, label: 'Frete grátis', desc: 'em serviços de mudança', icon: 'briefcase' },
  { id: 'c4', cost: 600, label: '20% off', desc: 'em qualquer serviço',        icon: 'crown' },
];

/* ─── DESIGN TOKENS ─────────────────────────────────────────────── */
// Display: Fraunces · Body: Inter · Mono: IBM Plex Mono
// Acentos: Laranja #FF7A00 · Verde #22D31B

/* ─── SVG ICONS ─────────────────────────────────────────────────── */
function Icon({ name, size = 24, color = 'currentColor', strokeWidth = 1.8, style }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', style };
  switch (name) {
    case 'star': return <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none" style={style}><polygon points="12 2 15.09 8.63 22 9.24 16.5 14.14 18.18 21 12 17.27 5.82 21 7.5 14.14 2 9.24 8.91 8.63 12 2" /></svg>;
    case 'check': return <svg {...p}><polyline points="20 6 9 17 4 12" /></svg>;
    case 'x': return <svg {...p}><line x1="4" y1="4" x2="20" y2="20" /><line x1="20" y1="4" x2="4" y2="20" /></svg>;
    case 'clock': return <svg {...p}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 16 14" /></svg>;
    case 'clock2': return <svg {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    case 'users': return <svg {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'edit': return <svg {...p}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>;
    case 'phone': return <svg {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
    case 'mail': return <svg {...p}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>;
    case 'mapPin': return <svg {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>;
    case 'calendar': return <svg {...p}><rect x="3" y="4" width="18" height="17" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'trophy': return <svg {...p}><path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" /><path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" /><path d="M6 3h12v6a6 6 0 0 1-12 0V3z" /><line x1="12" y1="15" x2="12" y2="21" /><polyline points="9 21 15 21" /></svg>;
    case 'sparkle': return <svg {...p}><path d="M12 2l1.5 5h5L14 10.5l1.5 5L12 13l-3.5 2.5L10 10.5 5.5 7h5z" /></svg>;
    case 'shield': return <svg {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
    case 'crown': return <svg {...p}><path d="M2 18h20l-2-10-5 4-3-7-3 7-5-4z" /></svg>;
    case 'heart': return <svg {...p}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>;
    case 'award': return <svg {...p}><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></svg>;
    case 'gift': return <svg {...p}><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></svg>;
    case 'trendingUp': return <svg {...p}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>;
    case 'lock': return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case 'logout': return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>;
    case 'swap': return <svg {...p}><polyline points="16 3 21 3 21 8" /><line x1="4" y1="14" x2="21" y2="14" /><polyline points="8 21 3 21 3 16" /><line x1="20" y1="10" x2="3" y2="10" /></svg>;
    case 'settings': return <svg {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
    case 'info': return <svg {...p}><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>;
    case 'briefcase': return <svg {...p}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>;
    case 'chevronRight': return <svg {...p}><polyline points="9 18 15 12 9 6" /></svg>;
    case 'leaf': return <svg {...p}><path d="M5 21c0-9 6-15 15-15-1 9-7 15-15 15z" /><path d="M5 21c3-3 6-6 9-9" /></svg>;
    default: return null;
  }
}

/* ─── LEVEL CONFIG ─────────────────────────────────────────────── */
const LEVELS = [
  { name: 'Iniciante', icon: '🌱', color: '#22C55E', min: 0, max: 100, desc: 'Bem-vindo à MoviPay!' },
  { name: 'Bronze', icon: '🥉', color: '#CD7F32', min: 100, max: 300, desc: 'Você está evoluindo!' },
  { name: 'Prata', icon: '🥈', color: '#C0C0C0', min: 300, max: 600, desc: 'Cliente experiente' },
  { name: 'Ouro', icon: '🥇', color: '#FFD700', min: 600, max: 1000, desc: 'Cliente de ouro!' },
  { name: 'Platina', icon: '💎', color: '#22D3EE', min: 1000, max: 2000, desc: 'Quase no topo!' },
  { name: 'Diamante', icon: '👑', color: '#A855F7', min: 2000, max: Infinity, desc: 'Nível máximo alcançado!' },
];

/* ─── ACHIEVEMENTS ─────────────────────────────────────────────── */
const ACHIEVEMENTS = [
  { id: 'first_order', name: 'Primeiro Pedido', desc: 'Fez seu primeiro pedido', icon: 'sparkle', color: '#FF7A00', unlocked: false },
  { id: 'five_orders', name: 'Cliente Frequente', desc: '5 pedidos concluídos', icon: 'users', color: '#3B82F6', unlocked: false },
  { id: 'ten_orders', name: 'Veterano', desc: '10 pedidos concluídos', icon: 'award', color: '#22D31B', unlocked: false },
  { id: 'reviewer', name: 'Avaliador', desc: 'Avaliou 3 serviços', icon: 'star', color: '#FFD700', unlocked: false },
  { id: 'loyal', name: 'Cliente Fiel', desc: 'Membro há mais de 1 ano', icon: 'heart', color: '#EC4899', unlocked: false },
  { id: 'big_spender', name: 'Investidor', desc: 'Gastou mais de R$ 5.000', icon: 'trendingUp', color: '#FF7A00', unlocked: false },
];

/* ─── ANIMATED COUNTER ──────────────────────────────────────────── */
function Counter({ target, suffix = '', prefix = '', duration = 1.2 }) {
  const [v, setV] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const steps = 60, dur = duration * 1000;
    let cur = 0;
    const inc = target / steps;
    const t = setInterval(() => {
      cur += inc;
      if (cur >= target) { setV(target); clearInterval(t); }
      else setV(cur);
    }, dur / steps);
    return () => clearInterval(t);
  }, [inView, target, duration, reduceMotion]);

  return <span ref={ref}>{prefix}{Math.floor(reduceMotion ? target : v).toLocaleString('pt-BR')}{suffix}</span>;
}

/* ─── FOLHAS CAINDO ─────────────────────────────────────────────── */
function FloatingLeaf({ delay, x, size, color, duration }) {
  return (
    <motion.div style={{ position: 'absolute', top: 0, left: x + '%', pointerEvents: 'none', zIndex: 0 }} initial={{ y: -40, opacity: 0, rotate: 0 }} animate={{ y: '120vh', x: [0, 30, -20, 20], opacity: [0, 0.55, 0.55, 0], rotate: [0, 180, 360, 540] }} transition={{ duration, delay, repeat: Infinity, ease: 'linear' }}>
      <span style={{ fontSize: size, color, opacity: 0.55 }}>🍃</span>
    </motion.div>
  );
}

/* ─── FORMIGA ANDANDO ───────────────────────────────────────────── */
function MiniAnt({ size = 44, leaf = true }) {
  const legs = [[-6, -14], [0, 0], [6, 14]];
  return (
    <svg className="ant" width={size} height={size * 0.7} viewBox="0 0 60 42" aria-hidden="true" style={{ overflow: 'visible' }}>
      {legs.map((l, i) => (
        <line key={i} className={`ant-leg ${i % 2 ? 'b' : 'a'}`} x1={30 + l[0]} y1={24} x2={30 + l[1]} y2={38} stroke="#7A2E00" strokeWidth="2" strokeLinecap="round" style={{ transformOrigin: `${30 + l[0]}px 24px` }} />
      ))}
      <ellipse cx="14" cy="24" rx="11" ry="8" fill="#C2410C" />
      <ellipse cx="30" cy="22" rx="6" ry="5.5" fill="#EA580C" />
      <circle cx="44" cy="19" r="7.5" fill="#FF7A00" />
      <circle cx="47" cy="17" r="2" fill="#fff" /><circle cx="47.6" cy="17" r="1" fill="#111" />
      <path d="M48 12 q4 -8 9 -6" stroke="#7A2E00" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {leaf && <path d="M2 14 q8 -16 24 -10 q-4 14 -24 10z" fill="#22D31B" />}
    </svg>
  );
}

/* ─── MOEDA DE FOLHA ────────────────────────────────────────────── */
function FolhaCoin({ size = 40 }) {
  return (
    <svg className="coin3d" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <radialGradient id="coinG" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#FFC46B" /><stop offset="0.55" stopColor="#FF7A00" /><stop offset="1" stopColor="#C85A00" /></radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill="url(#coinG)" stroke="#FFD08A" strokeWidth="2" />
      <circle cx="20" cy="20" r="14" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M12 28c0-9 5-14 14-14-1 9-6 14-14 14z" fill="#fff" />
      <path d="M12 28c3-3 6-6 9-9" stroke="#FF7A00" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ─── LEVEL PROGRESS ────────────────────────────────────────────── */
function LevelProgress({ points, level, nextLevel, theme }) {
  const progress = nextLevel ? Math.max(0, Math.min(100, (points - level.min) / (nextLevel.min - level.min) * 100)) : 100;
  const toNext = nextLevel ? nextLevel.min - points : 0;
  const C = 2 * Math.PI * 22;

  return (
    <motion.div className="p-card led-hover" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
      <span className="p-card-glow" style={{ background: level.color }} aria-hidden="true" />
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
        <div className="lvl-badge" style={{ '--lc': level.color }}>
          <svg width="60" height="60" viewBox="0 0 52 52" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="26" cy="26" r="22" fill="none" stroke={theme.line} strokeWidth="4.5" />
            <motion.circle
              cx="26" cy="26" r="22" fill="none" stroke="url(#levelGrad)" strokeWidth="4.5" strokeLinecap="round" strokeDasharray={C}
              initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - progress / 100) }} transition={{ duration: 1.4, delay: 0.4, ease: 'easeOut' }}
            />
            <defs>
              <linearGradient id="levelGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#FF7A00" /><stop offset="100%" stopColor="#22D31B" /></linearGradient>
            </defs>
          </svg>
          <div className="lvl-emoji">{level.icon}</div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.1rem', color: theme.text }}>{level.name}</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: level.color + '22', color: level.color }}>NÍVEL</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: theme.textMuted, margin: 0 }}>{level.desc}</p>
        </div>
      </div>

      <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '0.95rem', color: theme.text }}>
          <Counter target={points} suffix=" pts" duration={0.8} />
        </span>
        {nextLevel ? (
          <span style={{ fontSize: '0.74rem', color: theme.textMuted }}>
            Faltam <strong style={{ color: '#FF7A00' }}><Counter target={toNext} duration={1} /> pts</strong> para {nextLevel.icon} {nextLevel.name}
          </span>
        ) : (
          <span style={{ fontSize: '0.74rem', color: level.color, fontWeight: 700 }}>🎉 Nível máximo!</span>
        )}
      </div>

      <div className="p-bar">
        <motion.div className="p-bar-fill" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1.4, delay: 0.4, ease: 'easeOut' }}>
          <span className="p-bar-shine" />
          <span className="p-bar-tip" />
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ─── STAT CARD ─────────────────────────────────────────────────── */
function StatCard({ icon, label, value, suffix = '', color, bgColor, delay, theme }) {
  return (
    <motion.div className="p-stat-card" viewport={{ once: true, amount: "some" }} initial={{ opacity: 0, y: 16, scale: 0.94 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay, type: 'spring', stiffness: 160, damping: 18 }} style={{ '--sc': color }}>
      <span className="p-stat-bar" />
      <div className="p-stat-icon" style={{ background: bgColor }}>
        <Icon name={icon} size={22} color={color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: '1.55rem', color: theme.text, lineHeight: 1, display: 'block' }}>
          <Counter target={value} suffix={suffix} duration={1} />
        </span>
        <p style={{ fontSize: '0.72rem', color: theme.textMuted, marginTop: 4, fontWeight: 600 }}>{label}</p>
      </div>
    </motion.div>
  );
}

/* ─── ACHIEVEMENT CARD ──────────────────────────────────────────── */
function AchievementCard({ achievement, index, theme }) {
  const on = achievement.unlocked;
  return (
    <motion.div
      className={`p-ach ${on ? 'on' : ''}`}
      initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: on ? 1 : 0.6, scale: 1 }}
      transition={{ delay: index * 0.07, type: 'spring', stiffness: 200, damping: 16 }}
      whileHover={{ scale: 1.07, rotate: on ? -1.5 : 0 }}
      style={{ '--ac': achievement.color, background: on ? achievement.color + '15' : theme.cardBg, borderColor: on ? achievement.color + '55' : theme.cardBorder }}
      title={on ? achievement.name : `${achievement.name} (bloqueado)`}
    >
      <div className="p-ach-ico" style={{ background: on ? achievement.color + '22' : theme.line }}>
        <Icon name={on ? achievement.icon : 'lock'} size={22} color={on ? achievement.color : theme.textMuted} />
        {on && <span className="p-ach-ring" />}
        {on && <span className="p-ach-spark s1" />}
        {on && <span className="p-ach-spark s2" />}
      </div>
      <p style={{ fontSize: '0.72rem', fontWeight: 800, color: theme.text, margin: '0 0 2px', lineHeight: 1.2 }}>{achievement.name}</p>
      <p style={{ fontSize: '0.62rem', color: theme.textMuted, margin: 0, lineHeight: 1.3 }}>{achievement.desc}</p>
    </motion.div>
  );
}

/* ─── PROFILE HEADER ────────────────────────────────────────────── */
function ProfileHeader({ profile, level, onEdit }) {
  const name = profile?.name?.trim() || 'Cliente MoviPay';
  const initials = profile?.name?.trim()
    ? name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase()
    : 'MP';
  const memberSince = profile?.created_at ? new Date(profile.created_at).getFullYear() : new Date().getFullYear();

  return (
    <motion.header
      className="p-hero"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="p-hero-art" aria-hidden="true">
        <span className="p-hero-ripple" />
        <span className="p-hero-ripple inner" />
        <span className="p-hero-beam" />
      </div>

      <div className="p-header-flex">
        <motion.div className="p-avatar-wrap" initial={{ opacity: 0, scale: .85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .12, type: 'spring', stiffness: 190, damping: 18 }}>
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="p-avatar" />
          ) : (
            <div className="p-avatar" aria-hidden="true">{initials}</div>
          )}
        </motion.div>

        <div className="p-hero-identity">
          <h1>{name}</h1>
          <p><Icon name="mail" size={15} /><span>{profile?.email || 'conta@movipay.com'}</span></p>
        </div>

        <button type="button" onClick={onEdit} className="p-edit-btn">
          <Icon name="edit" size={16} />Editar perfil
        </button>
      </div>

      <div className="p-hero-meta">
        {[['users', 'Cliente'], ['calendar', `Desde ${memberSince}`], ['award', level.name]].map(([icon, label], index) => (
          <motion.span key={icon} className={`p-chip${index === 2 ? ' rank' : ''}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .16 + index * .07 }}>
            <Icon name={icon} size={15} />{label}
          </motion.span>
        ))}
      </div>
    </motion.header>
  );
}

/* ─── CONTACT CARD ──────────────────────────────────────────────── */
function ContactCard({ profile, theme }) {
  const items = [
    { icon: 'mail', label: 'Email', value: profile?.email || '—' },
    { icon: 'phone', label: 'Telefone', value: profile?.phone || 'Não informado' },
    { icon: 'mapPin', label: 'Localização', value: profile?.city || 'São Paulo, SP' },
  ];
  return (
    <motion.div className="p-card led-hover" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: "some" }} transition={{ duration: .44, delay: 0 }}>
      <h3 className="p-card-title"><span className="p-title-ico"><Icon name="info" size={16} color="#FF7A00" /></span>Contato</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
        {items.map((item, i) => (
          <motion.div key={item.label} className="p-row" initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.08 }}>
            <div className="p-row-ico"><Icon name={item.icon} size={16} color="#FF7A00" /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '0.65rem', color: theme.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, fontFamily: 'var(--mono)', margin: 0 }}>{item.label}</p>
              <p style={{ fontSize: '0.88rem', color: theme.text, margin: '2px 0 0', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* ─── BIO SECTION ───────────────────────────────────────────────── */
function BioSection({ profile, theme, onEdit }) {
  return (
    <motion.div className="p-card led-hover" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: "some" }} transition={{ duration: .44, delay: 0 }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 className="p-card-title" style={{ margin: 0 }}><span className="p-title-ico g"><Icon name="heart" size={16} color="#22D31B" /></span>Sobre mim</h3>
        {!profile?.bio && (
          <button onClick={onEdit} style={{ background: 'transparent', border: 'none', color: '#FF7A00', fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Icon name="edit" size={12} />Adicionar
          </button>
        )}
      </div>
      {profile?.bio ? (
        <p style={{ position: 'relative', fontSize: '0.92rem', color: theme.text, lineHeight: 1.65, margin: 0 }}>{profile.bio}</p>
      ) : (
        <p style={{ position: 'relative', fontSize: '0.85rem', color: theme.textMuted, margin: 0, fontStyle: 'italic' }}>Conte um pouco sobre você para os profissionais te conhecerem melhor.</p>
      )}
    </motion.div>
  );
}

/* ─── EDIT FORM ─────────────────────────────────────────────────── */
function EditForm({ form, onSave, onCancel, saving, theme }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div className="p-card edit" initial={{ opacity: 0, height: 0, y: -10 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0, y: -10 }} transition={{ duration: 0.3 }}>
      <h3 className="p-card-title" style={{ marginBottom: 20 }}><span className="p-title-ico"><Icon name="edit" size={16} color="#FF7A00" /></span>Editar informações</h3>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label className="p-label">Nome *</label>
          <input className="p-input" value={form.values.name} onChange={e => form.handleChange('name', e.target.value)} onBlur={() => form.handleBlur('name')} placeholder="Seu nome completo"
            style={form.errors.name && form.touched.name ? { borderColor: '#B83A08' } : undefined} />
          {form.touched.name && form.errors.name && <p style={{ color: '#B83A08', fontSize: '0.72rem', marginTop: 4 }}>{form.errors.name}</p>}
        </div>
        <div>
          <label className="p-label">Telefone</label>
          <input className="p-input" value={form.values.phone} onChange={e => form.handleChange('phone', e.target.value)} placeholder="(11) 99999-9999" />
        </div>
        <div>
          <label className="p-label">Bio</label>
          <textarea className="p-input" value={form.values.bio} onChange={e => form.handleChange('bio', e.target.value)} placeholder="Fale um pouco sobre você..." rows={3} style={{ resize: 'vertical', minHeight: 80 }} />
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
          <button onClick={onSave} disabled={saving} className="p-save-btn">
            {saving ? (
              <><motion.span style={{ display: 'flex' }} animate={reduceMotion ? undefined : { rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}><Icon name="clock" size={16} color="#fff" /></motion.span>Salvando...</>
            ) : (
              <><Icon name="check" size={16} color="#fff" />Salvar alterações</>
            )}
          </button>
          <button onClick={onCancel} className="p-cancel-btn">Cancelar</button>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── ACTIONS CARD ──────────────────────────────────────────────── */
function ActionsCard({ switchMode, logout, theme, router }) {
  const actions = [
    { icon: 'swap', label: 'Trocar para trabalhador', desc: 'Ofereça seus serviços', onClick: () => switchMode('worker'), color: '#FF7A00', bg: 'rgba(255,122,0,0.12)' },
    { icon: 'briefcase', label: 'Meus pedidos', desc: 'Acompanhe seus serviços', onClick: () => router.push('/client/orders'), color: '#22D31B', bg: 'rgba(34,211,27,0.12)' },
    { icon: 'settings', label: 'Configurações', desc: 'Privacidade e segurança', onClick: () => {}, color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
    { icon: 'shield', label: 'Central de ajuda', desc: 'Dúvidas e suporte', onClick: () => {}, color: '#22D31B', bg: 'rgba(34,211,27,0.12)' },
  ];
  return (
    <motion.div className="p-card led-hover" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: "some" }} transition={{ duration: .44, delay: 0 }}>
      <h3 className="p-card-title"><span className="p-title-ico"><Icon name="briefcase" size={16} color="#FF7A00" /></span>Ações</h3>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {actions.map((a, i) => (
          <motion.button key={a.label} className="p-action" style={{ '--ac': a.color }} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07 }} whileHover={{ x: 5 }} onClick={a.onClick}>
            <div className="p-action-ico" style={{ background: a.bg }}><Icon name={a.icon} size={18} color={a.color} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '0.86rem', fontWeight: 800, color: theme.text, margin: 0 }}>{a.label}</p>
              <p style={{ fontSize: '0.72rem', color: theme.textMuted, margin: '2px 0 0' }}>{a.desc}</p>
            </div>
            <span className="p-action-arrow"><Icon name="chevronRight" size={16} color={a.color} /></span>
          </motion.button>
        ))}
        <button onClick={logout} className="p-logout">
          <div className="p-action-ico" style={{ background: 'rgba(184,58,8,0.15)' }}><Icon name="logout" size={18} color="#B83A08" /></div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.86rem', fontWeight: 800, color: '#B83A08', margin: 0 }}>Sair da conta</p>
            <p style={{ fontSize: '0.72rem', color: theme.textMuted, margin: '2px 0 0' }}>Encerrar sessão</p>
          </div>
        </button>
      </div>
    </motion.div>
  );
}

/* ─── MAIN COMPONENT ────────────────────────────────────────────── */
export default function ClientProfilePage() {
  const reduceMotion = useReducedMotion();
  const { user, logout, switchMode } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);

  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [folhasHistory, setFolhasHistory] = useState([]);
  const [folhasBalance, setFolhasBalance] = useState(null);

  useEffect(() => {
    api.get('/points/balance').then(r => setFolhasBalance(r.data?.balance ?? null)).catch(() => {});
    api.get('/points/history').then(r => setFolhasHistory(r.data?.transactions || [])).catch(() => {});
  }, []);

  const form = useForm(
    { name: '', bio: '', phone: '' },
    { name: [rules.required(), rules.minLength(2, 'Nome muito curto')], phone: [] }
  );

  useEffect(() => {
    Promise.all([
      api.get('/auth/me').then(r => {
        setProfile(r.data);
        form.handleChange('name', r.data.name);
        form.handleChange('bio', r.data.bio || '');
        form.handleChange('phone', r.data.phone || '');
      }),
      api.get('/orders').then(r => setOrders(r.data.orders || [])),
    ])
      .catch(() => toast('Erro ao carregar perfil', 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completed = orders.filter(o => o.status === 'completed').length;
  const pending = orders.filter(o => ['pending', 'accepted', 'in_progress'].includes(o.status)).length;
  const totalSpent = orders.filter(o => o.status === 'completed').reduce((s, o) => s + (parseFloat(o.price) || 0), 0);

  const points = profile?.points || completed * 100 + pending * 20;
  const folhas = folhasBalance ?? points;
  const folhasDesconto = folhas * FOLHA_VALUE;
  const nextCoupon = FOLHA_COUPONS.find(c => c.cost > folhas) || null;
  const folhasProgress = nextCoupon ? Math.min(100, Math.round((folhas / nextCoupon.cost) * 100)) : 100;
  const levelIndex = LEVELS.reduce((acc, lvl, i) => points >= lvl.min ? i : acc, 0);
  const level = LEVELS[levelIndex];
  const nextLevel = LEVELS[levelIndex + 1] || null;

  const achievements = useMemo(() => ACHIEVEMENTS.map(a => {
    switch (a.id) {
      case 'first_order': return { ...a, unlocked: completed >= 1 };
      case 'five_orders': return { ...a, unlocked: completed >= 5 };
      case 'ten_orders': return { ...a, unlocked: completed >= 10 };
      case 'reviewer': return { ...a, unlocked: completed >= 3 };
      case 'big_spender': return { ...a, unlocked: totalSpent >= 5000 };
      case 'loyal': return { ...a, unlocked: false };
      default: return a;
    }
  }), [completed, totalSpent]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  async function handleSave() {
    await form.handleSubmit(async values => {
      try {
        const { data } = await api.patch(`/users/${user.id}`, values);
        setProfile(prev => ({ ...prev, ...data }));
        setEditing(false);
        toast('Perfil atualizado!', 'success');
      } catch {
        toast('Erro ao salvar perfil', 'error');
      }
    });
  }

  const leaves = Array.from({ length: 10 }, (_, i) => ({
    delay: i * 1.3 + 0.4, x: (i * 9.8) % 100, size: 11 + (i % 3) * 4,
    color: i % 2 === 0 ? '#22D31B' : '#FF9A33', duration: 12 + (i % 5),
  }));

  if (loading) return (
    <DashboardLayout>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '90px' }}>
        <motion.div animate={reduceMotion ? undefined : { rotate: 360, scale: [1, 1.2, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }} style={{ fontSize: '3rem' }}>🍃</motion.div>
        <p style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: theme.textMuted }}>carregando seu perfil…</p>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,700;0,900;1,500;1,700&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        :root { --display: 'Fraunces', serif; --body: 'Inter', sans-serif; --mono: 'IBM Plex Mono', monospace; }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        @property --ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
        @keyframes ledSpin { to { --ang: 360deg; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulseDot { 0%,100% { box-shadow: 0 0 0 0 rgba(34,211,27,.7); } 50% { box-shadow: 0 0 0 7px rgba(34,211,27,0); } }
        @keyframes shine { 0%,55% { left: -60%; } 100% { left: 140%; } }
        @keyframes floaty { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes gradMove { to { background-position: 100% 0; } }
        @keyframes haloPulse { 0%,100% { transform: scale(.9); opacity: .55; } 50% { transform: scale(1.15); opacity: 1; } }
        @keyframes march { from { left: -90px; } to { left: 100%; } }
        @keyframes legA { 0%,100% { transform: rotate(-26deg); } 50% { transform: rotate(26deg); } }
        @keyframes legB { 0%,100% { transform: rotate(26deg); } 50% { transform: rotate(-26deg); } }
        @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-1.6px); } }
        @keyframes leafRise { 0% { transform: translateY(0) rotate(0); opacity: 0; } 15% { opacity: .85; } 100% { transform: translateY(-260px) translateX(30px) rotate(240deg); opacity: 0; } }
        @keyframes coinFlip { 0%,55% { transform: rotateY(0); } 80%,100% { transform: rotateY(360deg); } }
        @keyframes twinkle { 0%,100% { transform: scale(0); opacity: 0; } 50% { transform: scale(1); opacity: 1; } }
        @keyframes barPulse { 0%,100% { transform: scaleY(.55); } 50% { transform: scaleY(1); } }
        @keyframes tipGlow { 0%,100% { box-shadow: 0 0 6px 2px rgba(255,255,255,.6); } 50% { box-shadow: 0 0 16px 6px rgba(255,255,255,.95); } }
        @keyframes bounceIn { 0%,100% { transform: translateX(0); } 50% { transform: translateX(4px); } }

        .p-eyebrow { font-family: var(--mono); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: ${theme.mono}; display: inline-flex; align-items: center; gap: 8px; }
        .p-eyebrow::before { content: ''; width: 20px; height: 1.5px; background: #FF7A00; display: inline-block; }

        /* Fundo da página */
        .p-page-bg { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
        .p-page-bg::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(rgba(255,122,0,.13) 1.2px, transparent 1.6px); background-size: 28px 28px; -webkit-mask-image: radial-gradient(ellipse at 50% 30%, #000 10%, transparent 75%); mask-image: radial-gradient(ellipse at 50% 30%, #000 10%, transparent 75%); }
        .p-page-orb { position: absolute; border-radius: 50%; filter: blur(80px); }
        .p-page-orb.a { width: 420px; height: 420px; right: -100px; top: 10%; background: rgba(255,122,0,.12); animation: haloPulse 10s ease-in-out infinite; }
        .p-page-orb.b { width: 380px; height: 380px; left: -80px; bottom: 5%; background: rgba(34,211,27,.1); animation: haloPulse 13s ease-in-out infinite reverse; }

        /* Cards base */
        .p-card { position: relative; padding: 22px; border-radius: 22px; background: ${theme.cardBg}; border: 1.5px solid ${theme.cardBorder}; box-shadow: 0 8px 28px rgba(0,0,0,.05); overflow: hidden; transition: translate .3s, scale .3s, box-shadow .3s, border-color .3s; }
        .p-card:hover, .p-card:focus-within { translate: 0 -3px; box-shadow: 0 18px 44px rgba(255,122,0,.14); border-color: rgba(255,122,0,.35); }
        .p-card.edit { border-color: rgba(255,122,0,.4); box-shadow: 0 0 0 4px rgba(255,122,0,.08), 0 14px 40px rgba(255,122,0,.15); }
        .p-card-glow { position: absolute; width: 180px; height: 180px; right: -60px; top: -70px; border-radius: 50%; filter: blur(55px); opacity: .22; pointer-events: none; animation: haloPulse 5s ease-in-out infinite; }
        .p-card-title { position: relative; font-family: var(--display); font-weight: 800; font-size: 1.05rem; color: ${theme.text}; margin: 0 0 16px; display: flex; align-items: center; gap: 10px; }
        .p-title-ico { width: 30px; height: 30px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: rgba(255,122,0,.12); transition: transform .35s cubic-bezier(.3,1.7,.5,1); }
        .p-title-ico.g { background: rgba(34,211,27,.12); }
        .p-card:hover .p-title-ico { transform: rotate(-12deg) scale(1.15); }
        .led-hover::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none; background: conic-gradient(from var(--ang), #FF7A00, transparent 30%, #22D31B 55%, transparent 80%, #FF7A00); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; opacity: 0; transition: opacity .3s; animation: ledSpin 4s linear infinite; }
        .led-hover:hover::before { opacity: 1; }
        .p-row { display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: 14px; transition: background .25s, transform .25s; }
        .p-row:hover { background: rgba(255,122,0,.06); transform: translateX(4px); }
        .p-row-ico { width: 38px; height: 38px; border-radius: 12px; background: rgba(255,122,0,.1); display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform .35s cubic-bezier(.3,1.7,.5,1); }
        .p-row:hover .p-row-ico { transform: scale(1.18) rotate(-8deg); background: rgba(255,122,0,.2); }

        /* Cabeçalho do perfil */
        @keyframes profileWater {
          from { translate: -3% -5%; rotate: -7deg; border-radius: 0 0 48% 16% / 0 0 35% 20%; }
          to { translate: 4% 5%; rotate: -3deg; border-radius: 0 0 30% 42% / 0 0 48% 18%; }
        }
        @keyframes profileBeam { 0%, 63% { translate: -350% 0; } 100% { translate: 800% 0; } }
        @keyframes profileDrift { to { translate: 38px -28px; scale: 1.14; } }
        .p-hero {
          position: relative; isolation: isolate; overflow: hidden; min-width: 0; border-radius: 26px;
          padding: clamp(17px, 3vw, 30px); color: #3b1808;
          background:
            linear-gradient(145deg, rgba(255,255,255,.3), transparent 34%, rgba(255,255,255,.07) 72%, rgba(255,255,255,.2)),
            linear-gradient(118deg, rgba(255,99,0,.9) 0%, rgba(255,132,37,.82) 35%, rgba(255,182,109,.72) 68%, rgba(255,229,197,.78) 100%);
          -webkit-backdrop-filter: blur(22px) saturate(175%);
          backdrop-filter: blur(22px) saturate(175%);
          border: 1px solid rgba(255,255,255,.72);
          box-shadow: 0 18px 40px rgba(192,87,25,.24), inset 0 1px 0 rgba(255,255,255,.88), inset 0 -1px 0 rgba(198,79,0,.16);
        }
        .p-hero-art { position: absolute; z-index: -1; inset: 0; pointer-events: none; overflow: hidden; }
        .p-hero-ripple {
          position: absolute; top: -46%; right: -13%; width: 82%; height: 128%;
          border-radius: 0 0 48% 16% / 0 0 35% 20%;
          border-bottom: 1px solid rgba(255,255,255,.68);
          background: linear-gradient(165deg, rgba(255,255,255,.2), rgba(255,255,255,.04) 42%, rgba(255,124,27,.12) 76%, transparent);
          -webkit-backdrop-filter: blur(12px) saturate(165%);
          backdrop-filter: blur(12px) saturate(165%);
          box-shadow: inset 0 -10px 24px rgba(255,255,255,.15);
          animation: profileWater 12s ease-in-out infinite alternate;
        }
        .p-hero-ripple::after {
          content: ''; position: absolute; left: 8%; right: 12%; bottom: 12%; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.66), transparent);
          filter: blur(1px); opacity: .8;
        }
        .p-hero-ripple.inner {
          top: 17%; right: -8%; width: 96%; height: 58%;
          border-radius: 0 0 38% 14% / 0 0 42% 20%;
          border-bottom: 1px solid rgba(255,255,255,.28);
          background: linear-gradient(175deg, transparent 18%, rgba(255,255,255,.1) 58%, rgba(255,224,184,.08));
          opacity: .8; filter: blur(3px); animation-duration: 16s; animation-direction: alternate-reverse;
        }
        .p-hero-beam {
          position: absolute; inset: 0 auto 0 0; width: 24%; transform: skewX(-24deg);
          background: linear-gradient(90deg, transparent, rgba(255,252,236,.23), transparent);
          animation: profileBeam 13s linear infinite;
        }
        .p-header-flex { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; }
        .p-avatar-wrap {
          display: grid; place-items: center; flex: none; width: 76px; height: 76px; padding: 3px;
          border-radius: 23px; background: linear-gradient(145deg, #fff1d9, #e67a33 68%, #ffd4a5);
          box-shadow: 0 7px 20px rgba(147,58,18,.22), inset 0 1px 2px rgba(255,255,255,.64);
        }
        .p-avatar {
          display: grid; place-items: center; width: 100%; height: 100%; object-fit: cover; border-radius: 20px;
          font-size: 1.65rem; font-weight: 800; color: #57270e;
          background: linear-gradient(150deg, #ffe7c7, #ffb876);
        }
        .p-hero-identity { flex: 1 1 150px; min-width: 0; }
        .p-hero-identity h1 { margin: 0; font-size: clamp(1.5rem, 3vw, 2.3rem); font-weight: 800; letter-spacing: -.045em; line-height: 1.07; overflow-wrap: anywhere; }
        .p-hero-identity p { display: flex; align-items: center; gap: 7px; margin: 8px 0 0; color: #653115; font-size: .86rem; overflow-wrap: anywhere; }
        .p-hero-identity svg { flex: none; }
        .p-hero-meta { display: flex; flex-wrap: wrap; gap: 8px; border-top: 1px solid rgba(122,49,14,.2); padding-top: 15px; margin-top: 20px; }
        .p-chip, .p-edit-btn {
          -webkit-backdrop-filter: blur(14px) saturate(160%);
          backdrop-filter: blur(14px) saturate(160%);
        }
        .p-chip {
          display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 9px;
          background: rgba(255,249,233,.34); color: #54250d; font-size: .75rem; font-weight: 650;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,.68), inset 0 1px 2px rgba(255,255,255,.4), 0 2px 8px rgba(153,67,22,.1);
        }
        .p-chip.rank { background: rgba(255,223,176,.48); color: #6b2d10; box-shadow: inset 0 0 0 1px rgba(255,255,255,.58), inset 0 1px 2px rgba(255,255,255,.36); }
        .p-edit-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 15px;
          border: 1px solid rgba(255,255,255,.86); border-radius: 13px;
          background: linear-gradient(155deg, rgba(255,255,255,.72), rgba(255,241,215,.38)); color: #4c210c;
          cursor: pointer; font: 800 .84rem var(--body);
          box-shadow: inset 0 1px 2px rgba(255,255,255,.94), inset 0 -3px 8px rgba(223,138,69,.12), 0 6px 18px rgba(150,66,24,.16);
          transition: translate .2s, box-shadow .25s, background .25s;
        }
        .p-edit-btn:hover { translate: 0 -2px; background: #fff2dc; box-shadow: 0 7px 22px rgba(167,73,24,.24); }
        .p-edit-btn:active { translate: 0 1px; }
        .p-edit-btn:focus-visible { outline: 2px solid #773913; outline-offset: 4px; }

        .walker { position: absolute; bottom: calc(100% - 2px); left: -90px; animation: march 24s linear infinite; }
        .ant { overflow: visible; animation: bob .25s ease-in-out infinite; }
        .ant-leg.a { animation: legA .5s ease-in-out infinite; }
        .ant-leg.b { animation: legB .5s ease-in-out infinite; }

        /* Barra de nível */
        .lvl-badge { position: relative; width: 60px; height: 60px; flex-shrink: 0; }
        .lvl-badge::after { content: ''; position: absolute; inset: 4px; border-radius: 50%; box-shadow: 0 0 22px var(--lc); animation: haloPulse 2.6s ease-in-out infinite; pointer-events: none; }
        .lvl-emoji { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; animation: floaty 3s ease-in-out infinite; }
        .p-bar { position: relative; width: 100%; height: 12px; background: ${theme.line}; border-radius: 99px; overflow: visible; }
        .p-bar-fill { position: relative; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #FF7A00, #FFB347, #22D31B); background-size: 200% 100%; animation: gradMove 3s linear infinite alternate; box-shadow: 0 0 16px rgba(255,122,0,.5); }
        .p-bar-shine { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
        .p-bar-shine::after { content: ''; position: absolute; top: 0; bottom: 0; left: -50%; width: 40%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.6), transparent); animation: shine 2.2s ease-in-out infinite; }
        .p-bar-tip { position: absolute; right: -2px; top: 50%; width: 12px; height: 12px; margin-top: -6px; border-radius: 50%; background: #fff; animation: tipGlow 1.6s ease-in-out infinite; }

        /* Stats */
        .p-stat-card { position: relative; overflow: hidden; padding: 18px; border-radius: 18px; background: ${theme.cardBg}; border: 1.5px solid ${theme.cardBorder}; display: flex; align-items: center; gap: 14px; transition: translate .3s, scale .3s, box-shadow .3s, border-color .3s; }
        .p-stat-card:hover { translate: 0 -5px; scale: 1.02; border-color: var(--sc); box-shadow: 0 16px 38px rgba(0,0,0,.1), 0 0 24px color-mix(in srgb, var(--sc) 25%, transparent); }
        .p-stat-bar { position: absolute; left: 0; right: 0; top: 0; height: 3px; background: var(--sc); transform: scaleX(0); transform-origin: left; transition: transform .45s; box-shadow: 0 0 12px var(--sc); }
        .p-stat-card:hover .p-stat-bar { transform: scaleX(1); }
        .p-stat-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform .4s cubic-bezier(.3,1.7,.5,1); }
        .p-stat-card:hover .p-stat-icon { transform: rotate(-12deg) scale(1.15); }

        /* Conquistas */
        .p-ach { position: relative; padding: 16px 10px; border-radius: 18px; text-align: center; border: 1.5px solid; transition: box-shadow .3s; cursor: default; }
        .p-ach.on { box-shadow: 0 8px 26px color-mix(in srgb, var(--ac) 25%, transparent); }
        .p-ach.on::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 35%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.35), transparent); transform: skewX(-20deg); animation: shine 5s ease-in-out infinite; pointer-events: none; }
        .p-ach { overflow: hidden; }
        .p-ach-ico { position: relative; width: 50px; height: 50px; margin: 0 auto 8px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
        .p-ach-ring { position: absolute; inset: -4px; border-radius: 50%; background: conic-gradient(from var(--ang), var(--ac), transparent 40%, var(--ac) 70%, transparent); -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px)); mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px)); animation: ledSpin 3s linear infinite; }
        .p-ach-spark { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: #FFE9A8; box-shadow: 0 0 10px 2px rgba(255,214,120,.9); animation: twinkle 2.4s ease-in-out infinite; }
        .p-ach-spark.s1 { top: -2px; right: -4px; } .p-ach-spark.s2 { bottom: 2px; left: -6px; animation-delay: 1.2s; }

        /* Dica */
        .p-tip { position: relative; overflow: hidden; padding: 20px; border-radius: 22px; background: linear-gradient(135deg, rgba(255,122,0,.1), rgba(34,211,27,.1)); border: 1.5px solid ${theme.line}; }
        .p-tip-ico { width: 38px; height: 38px; border-radius: 12px; background: linear-gradient(135deg, #FF7A00, #22D31B); display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 18px rgba(255,122,0,.4); animation: floaty 3s ease-in-out infinite; }
        .p-tip-sparkle { position: absolute; width: 8px; height: 8px; border-radius: 50%; background: #FF9A33; box-shadow: 0 0 12px 3px rgba(255,154,51,.8); animation: twinkle 3s ease-in-out infinite; }

        /* Ações */
        .p-action { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; background: transparent; border: 1.5px solid ${theme.line}; cursor: pointer; text-align: left; width: 100%; font-family: var(--body); transition: background .25s, border-color .25s, box-shadow .25s; }
        .p-action:hover { background: color-mix(in srgb, var(--ac) 8%, transparent); border-color: var(--ac); box-shadow: 0 8px 22px color-mix(in srgb, var(--ac) 18%, transparent); }
        .p-action-ico { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform .35s cubic-bezier(.3,1.7,.5,1); }
        .p-action:hover .p-action-ico { transform: rotate(-10deg) scale(1.12); }
        .p-action-arrow { display: flex; opacity: .5; }
        .p-action:hover .p-action-arrow { opacity: 1; animation: bounceIn .8s ease-in-out infinite; }
        .p-logout { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; background: rgba(184,58,8,.08); border: 1.5px solid rgba(184,58,8,.22); cursor: pointer; text-align: left; width: 100%; margin-top: 4px; font-family: var(--body); transition: background .25s, box-shadow .25s; }
        .p-logout:hover { background: rgba(184,58,8,.16); box-shadow: 0 8px 22px rgba(184,58,8,.2); }

        /* Formulário */
        .p-label { font-size: .82rem; font-weight: 800; color: ${theme.text}; display: block; margin-bottom: 6px; font-family: var(--body); }
        .p-input { width: 100%; background: ${theme.bg}; border: 1.5px solid ${theme.line}; border-radius: 14px; padding: 13px 15px; font-size: .92rem; color: ${theme.text}; font-family: var(--body); outline: none; transition: border-color .2s, box-shadow .2s; }
        .p-input:focus { border-color: #FF7A00; box-shadow: 0 0 0 4px rgba(255,122,0,.1), 0 0 24px rgba(255,122,0,.2); }
        .p-input::placeholder { color: ${theme.textMuted}; }
        .p-save-btn { position: relative; overflow: hidden; flex: 1; background: linear-gradient(135deg, #FF7A00, #FF9A33); color: #fff; font-weight: 800; font-size: .92rem; padding: 14px; border: none; border-radius: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 8px 24px rgba(255,122,0,.35); transition: transform .2s; font-family: var(--body); }
        .p-save-btn::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.5), transparent); transform: skewX(-20deg); animation: shine 3s ease-in-out infinite; }
        .p-save-btn:hover:not(:disabled) { transform: translateY(-3px); }
        .p-save-btn:disabled { background: #999; box-shadow: none; cursor: wait; }
        .p-cancel-btn { padding: 14px 24px; background: transparent; color: ${theme.textMuted}; font-weight: 700; font-size: .9rem; border: 1.5px solid ${theme.line}; border-radius: 14px; cursor: pointer; transition: all .2s; font-family: var(--body); }
        .p-cancel-btn:hover { background: rgba(184,58,8,.08); border-color: #B83A08; color: #B83A08; }

        /* CARTEIRA DE FOLHAS */
        .w-wallet { position: relative; overflow: hidden; isolation: isolate; border-radius: 26px; padding: 28px; color: #fff; background: linear-gradient(135deg, #0F3D13, #1B5E20 40%, #22A81B 100%); box-shadow: 0 22px 54px rgba(34,211,27,.25); }
        .w-wallet::before { content: ''; position: absolute; inset: 0; z-index: -1; background: radial-gradient(circle at 85% 10%, rgba(255,214,120,.35), transparent 45%); animation: haloPulse 6s ease-in-out infinite; }
        .w-shine { position: absolute; top: 0; bottom: 0; left: -50%; width: 30%; z-index: -1; background: linear-gradient(100deg, transparent, rgba(255,255,255,.22), transparent); transform: skewX(-20deg); animation: shine 5.5s ease-in-out infinite; }
        .w-leaf { position: absolute; bottom: -20px; z-index: -1; opacity: 0; font-style: normal; animation: leafRise linear infinite; }
        .coin3d { animation: coinFlip 5s ease-in-out infinite; filter: drop-shadow(0 3px 8px rgba(255,122,0,.6)); }
        .w-bar { width: 100%; height: 10px; border-radius: 99px; background: rgba(255,255,255,.22); overflow: visible; position: relative; }
        .w-bar-fill { position: relative; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #FFE9A8, #fff); box-shadow: 0 0 18px rgba(255,255,255,.8); }
        .w-bar-fill::after { content: ''; position: absolute; right: -3px; top: 50%; width: 14px; height: 14px; margin-top: -7px; border-radius: 50%; background: #fff; animation: tipGlow 1.5s ease-in-out infinite; }
        .w-coupon { position: relative; overflow: hidden; border-radius: 18px; padding: 14px; border: 1.5px dashed; transition: translate .3s, rotate .3s, box-shadow .3s; }
        .w-coupon.on { border-color: rgba(255,122,0,.55); background: linear-gradient(135deg, rgba(255,122,0,.1), rgba(255,154,51,.04)); cursor: pointer; }
        .w-coupon.on::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 35%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent); transform: skewX(-20deg); animation: shine 4.5s ease-in-out infinite; pointer-events: none; }
        .w-coupon.on:hover { translate: 0 -5px; rotate: -1deg; box-shadow: 0 16px 34px rgba(255,122,0,.25); }
        .w-coupon.on .w-cico { animation: floaty 2.6s ease-in-out infinite; }
        .w-coupon::before, .w-coupon .notch { content: ''; }
        .w-badge-on { display: inline-flex; align-items: center; gap: 5px; font-size: .62rem; font-weight: 800; color: #22D31B; }
        .w-badge-on::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #22D31B; animation: pulseDot 1.6s infinite; }
        .w-hist-row { display: flex; align-items: center; justify-content: space-between; padding: 11px 8px; border-radius: 14px; transition: background .25s, transform .25s; }
        .w-hist-row:hover { background: rgba(34,211,27,.06); transform: translateX(4px); }
        .w-hist-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 18px 0 6px; color: ${theme.textMuted}; font-size: .82rem; }

        @media (max-width: 1024px) { .p-grid { grid-template-columns: 1fr !important; } }
        @media (max-width: 860px) { .folhas-grid { grid-template-columns: 1fr !important; } }
        @media (max-width: 768px) { .p-stats-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 480px) { .p-stats-grid { grid-template-columns: 1fr !important; } }
        @media (min-width: 769px) { .client-wide-page { max-width: none !important; margin: 0 !important; padding-left: 120px !important; padding-right: 120px !important; } }
        .p-stat-icon svg, .p-action-arrow, .p-row-ico svg { transition: rotate .35s, translate .35s; }
        .p-stat-card:hover .p-stat-icon svg, .p-row:hover .p-row-ico svg { rotate: 12deg; }
        .p-page-orb.a, .p-page-orb.b { animation-name: profileDrift; animation-direction: alternate; }
        .w-wallet::after {
          content: ''; position: absolute; z-index: -1; inset: -70px -30px auto auto; width: 240px;
          aspect-ratio: 1; border-radius: 50%; pointer-events: none;
          border: 1px solid rgba(255,239,193,.16);
          box-shadow: 0 0 0 24px rgba(255,239,193,.07), 0 0 0 48px rgba(255,239,193,.04);
          animation: profileDrift 8s ease-in-out infinite alternate;
        }
        @media (max-width: 480px) {
          .p-header-flex { gap: 12px; }
          .p-avatar-wrap { width: 60px; height: 60px; border-radius: 19px; }
          .p-avatar { border-radius: 16px; }
          .p-edit-btn { width: 100%; }
          .p-hero-meta { margin-top: 15px; padding-top: 12px; }
        }
        @media (prefers-reduced-motion: reduce) {
          :is(.p-page-bg, .profile-page-content), :is(.p-page-bg, .profile-page-content) *,
          :is(.p-page-bg, .profile-page-content)::before, :is(.p-page-bg, .profile-page-content)::after,
          :is(.p-page-bg, .profile-page-content) *::before, :is(.p-page-bg, .profile-page-content) *::after {
            animation: none !important;
            transition: none !important;
          }
          .p-hero-beam, .w-shine, .w-leaf, .walker { display: none; }
        }
        .profile-page-content { position: relative; display: flex; flex-direction: column; }
        .profile-page-content > #folhas { order: 2; }
        .profile-page-content > .p-grid { order: 1; }
      `}</style>

      <MotionConfig reducedMotion="user">
        <div className="p-page-bg" aria-hidden="true">
          <span className="p-page-orb a" /><span className="p-page-orb b" />
          {!reduceMotion && leaves.map((l, i) => <FloatingLeaf key={i} {...l} />)}
        </div>

        <div className="profile-page-content">

          {/* ══════════ CARTEIRA DE FOLHAS ══════════ */}
          <div id="folhas" className="client-wide-page" style={{ position: 'relative', zIndex: 1, padding: '24px 24px 0', maxWidth: 'none', margin: '0 auto', fontFamily: 'var(--body)', scrollMarginTop: 80 }}>
            <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: "some" }} transition={{ duration: .44, delay: 0.05 }}
              style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 20 }} className="folhas-grid">

              <div className="w-wallet">
                <span className="w-shine" aria-hidden="true" />
                {[0, 1, 2, 3, 4, 5, 6].map(i => (
                  <i key={i} className="w-leaf" aria-hidden="true" style={{ left: `${6 + i * 14}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${7 + (i % 3) * 2}s`, fontSize: 12 + (i % 3) * 4 }}>🍃</i>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <FolhaCoin size={46} />
                  <div>
                    <p style={{ fontWeight: 800, fontSize: '1.05rem', margin: 0 }}>Carteira de Folhas</p>
                    <p style={{ fontSize: '0.76rem', opacity: 0.85, margin: 0 }}>Suas moedas de desconto MoviPay</p>
                  </div>
                </div>

                <p style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '3rem', lineHeight: 1, margin: 0, textShadow: '0 4px 24px rgba(0,0,0,.3)' }}>
                  <Counter target={folhas} /> <span style={{ fontSize: '1.1rem', opacity: 0.85, fontFamily: 'var(--body)' }}>folhas</span>
                </p>
                <p style={{ fontSize: '0.88rem', opacity: 0.95, marginTop: 10 }}>
                  ≈ <strong>{formatCurrency(folhasDesconto)}</strong> já garantidos em desconto acumulado
                </p>

                {nextCoupon ? (
                  <div style={{ marginTop: 22 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', opacity: 0.95, marginBottom: 8 }}>
                      <span>Rumo ao cupom "{nextCoupon.label}"</span>
                      <span style={{ fontFamily: 'var(--mono)', fontWeight: 700 }}>{folhas}/{nextCoupon.cost}</span>
                    </div>
                    <div className="w-bar">
                      <motion.div className="w-bar-fill" initial={{ width: 0 }} animate={{ width: `${folhasProgress}%` }} transition={{ delay: 0.4, duration: 1.2, ease: 'easeOut' }} />
                    </div>
                    <p style={{ fontSize: '0.74rem', opacity: 0.88, marginTop: 8 }}>Faltam {nextCoupon.cost - folhas} folhas — ganhe 100 a cada serviço concluído.</p>
                  </div>
                ) : (
                  <p style={{ marginTop: 22, fontSize: '0.82rem', fontWeight: 800 }}>🎉 Você desbloqueou todos os cupons disponíveis!</p>
                )}

                <div className="w-ground" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 0, pointerEvents: 'none' }} aria-hidden="true">
                  <div className="walker" style={{ animationDuration: '22s' }}><MiniAnt size={40} /></div>
                </div>
              </div>

              <div className="p-card" style={{ padding: 24 }}>
                <h3 className="p-card-title"><span className="p-title-ico"><Icon name="gift" size={16} color="#FF7A00" /></span>Cupons por Folhas</h3>
                <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {FOLHA_COUPONS.map((c, i) => {
                    const unlocked = folhas >= c.cost;
                    return (
                      <motion.div key={c.id} className={`w-coupon ${unlocked ? 'on' : ''}`} initial={{ opacity: 0, y: 14, scale: 0.92 }} animate={{ opacity: unlocked ? 1 : 0.62, y: 0, scale: 1 }} transition={{ delay: 0.15 + i * 0.08, type: 'spring', stiffness: 180, damping: 16 }}
                        style={{ borderColor: unlocked ? undefined : theme.line, background: unlocked ? undefined : theme.bg }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span className="w-cico" style={{ display: 'flex' }}><Icon name={c.icon} size={18} color={unlocked ? '#FF7A00' : theme.textMuted} /></span>
                          {unlocked ? <span className="w-badge-on">DISPONÍVEL</span> : <Icon name="lock" size={13} color={theme.textMuted} />}
                        </div>
                        <p style={{ fontWeight: 800, fontSize: '0.9rem', color: theme.text, margin: 0 }}>{c.label}</p>
                        <p style={{ fontSize: '0.68rem', color: theme.textMuted, marginTop: 2, minHeight: 28 }}>{c.desc}</p>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: unlocked ? '#FF7A00' : theme.textMuted, marginTop: 6, fontFamily: 'var(--mono)' }}>{c.cost} folhas</p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            <motion.div className="p-card led-hover" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: "some" }} transition={{ duration: .44, delay: 0.08 }} style={{ marginTop: 20, padding: 24 }}>
              <h3 className="p-card-title"><span className="p-title-ico"><Icon name="clock2" size={16} color="#FF7A00" /></span>Histórico de Folhas</h3>
              {folhasHistory.length === 0 ? (
                <div className="w-hist-empty">
                  <div style={{ animation: 'floaty 3s ease-in-out infinite' }}><MiniAnt size={60} /></div>
                  Nenhuma movimentação ainda. Conclua um serviço para ganhar folhas!
                </div>
              ) : (
                <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {folhasHistory.map((t, i) => {
                    const amount = t.amount ?? t.points ?? 0;
                    return (
                      <motion.div key={t.id} className="w-hist-row" initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                        style={{ borderBottom: i < folhasHistory.length - 1 ? `1px solid ${theme.line}` : 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                          <div style={{ width: 34, height: 34, borderRadius: 11, background: amount >= 0 ? 'rgba(34,211,27,0.14)' : 'rgba(255,59,92,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Icon name="leaf" size={15} color={amount >= 0 ? '#22D31B' : '#FF3B5C'} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontSize: '0.84rem', fontWeight: 700, color: theme.text, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description}</p>
                            <p style={{ fontSize: '0.68rem', color: theme.textMuted, margin: 0 }}>{formatDate(t.created_at)}</p>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: amount >= 0 ? '#22D31B' : '#FF3B5C', flexShrink: 0 }}>
                          {amount >= 0 ? '+' : ''}{amount} folhas
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>

          {/* ══════════ PERFIL + GAMIFICAÇÃO ══════════ */}
          <div className="p-grid client-wide-page" style={{ position: 'relative', zIndex: 1, padding: '24px 24px 80px', maxWidth: 'none', margin: '0 auto', fontFamily: 'var(--body)', background: 'transparent', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <ProfileHeader profile={profile} level={level} onEdit={() => setEditing(true)} />
              <AnimatePresence mode="wait">
                {editing ? (
                  <EditForm key="edit" form={form} onSave={handleSave} onCancel={() => setEditing(false)} saving={form.submitting} theme={theme} />
                ) : (
                  <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <BioSection profile={profile} theme={theme} onEdit={() => setEditing(true)} />
                    <ContactCard profile={profile} theme={theme} />
                  </motion.div>
                )}
              </AnimatePresence>
              <ActionsCard switchMode={switchMode} logout={logout} theme={theme} router={router} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <LevelProgress points={points} level={level} nextLevel={nextLevel} theme={theme} />

              <div className="p-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                <StatCard icon="star" label="Pontos" value={points} color="#FF7A00" bgColor="rgba(255,122,0,0.12)" delay={0.1} theme={theme} />
                <StatCard icon="check" label="Concluídos" value={completed} color="#22D31B" bgColor="rgba(34,211,27,0.12)" delay={0.18} theme={theme} />
                <StatCard icon="clock" label="Em andamento" value={pending} color="#3B82F6" bgColor="rgba(59,130,246,0.12)" delay={0.26} theme={theme} />
                <StatCard icon="trendingUp" label="Investido" value={Math.round(totalSpent)} prefix="" suffix=" R$" color="#FF7A00" bgColor="rgba(255,122,0,0.12)" delay={0.34} theme={theme} />
              </div>

              <div className="p-card led-hover">
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <h3 className="p-card-title" style={{ margin: 0 }}><span className="p-title-ico"><Icon name="trophy" size={16} color="#FF7A00" /></span>Conquistas</h3>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#FF7A00', fontFamily: 'var(--mono)', padding: '4px 10px', borderRadius: 999, background: 'rgba(255,122,0,.12)' }}>
                    {unlockedCount}/{achievements.length}
                  </span>
                </div>
                <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {achievements.map((ach, i) => <AchievementCard key={ach.id} achievement={ach} index={i} theme={theme} />)}
                </div>
              </div>

              <motion.div className="p-tip" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
                <span className="p-tip-sparkle" style={{ top: 14, right: 22 }} />
                <span className="p-tip-sparkle" style={{ bottom: 18, right: 60, animationDelay: '1.4s' }} />
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div className="p-tip-ico"><Icon name="sparkle" size={18} color="#fff" /></div>
                  <h3 style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1rem', color: theme.text, margin: 0 }}>Dica para ganhar pontos</h3>
                </div>
                <p style={{ position: 'relative', fontSize: '0.86rem', color: theme.text, lineHeight: 1.65, margin: 0 }}>
                  Cada pedido concluído rende <strong style={{ color: '#FF7A00' }}>100 pontos</strong>. Avalie seus profissionais e ganhe bônus extras! Use seus pontos como desconto nos próximos serviços.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </MotionConfig>
    </DashboardLayout>
  );
}