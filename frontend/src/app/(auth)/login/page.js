'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, MotionConfig, useAnimationControls, useReducedMotion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { useForm, rules } from '@/hooks/useForm';
import { useTheme as useSharedTheme } from '@/context/ThemeContext';
import FallingLeaves from '@/components/effects/FallingLeaves';

/* ─── ICONS (SVG, sem emojis) ─────────────────────────────────────────── */
function Icon({ name, size = 20, color = 'currentColor', strokeWidth = 1.8, style }) {
  const p = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: color, strokeWidth,
    strokeLinecap: 'round', strokeLinejoin: 'round', style,
  };
  switch (name) {
    case 'mail':
      return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>;
    case 'lock':
      return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case 'alert':
      return <svg {...p}><path d="M12 3l10 18H2L12 3z" /><line x1="12" y1="10" x2="12" y2="14" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
    case 'arrowRight':
      return <svg {...p}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>;
    case 'sun':
      return <svg {...p}><circle cx="12" cy="12" r="4.5" /><line x1="12" y1="1.5" x2="12" y2="4" /><line x1="12" y1="20" x2="12" y2="22.5" /><line x1="4.2" y1="4.2" x2="6" y2="6" /><line x1="18" y1="18" x2="19.8" y2="19.8" /><line x1="1.5" y1="12" x2="4" y2="12" /><line x1="20" y1="12" x2="22.5" y2="12" /><line x1="4.2" y1="19.8" x2="6" y2="18" /><line x1="18" y1="6" x2="19.8" y2="4.2" /></svg>;
    case 'moon':
      return <svg {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>;
    case 'check':
      return <svg {...p}><polyline points="20 6 9 17 4 12" /></svg>;
    case 'shield':
      return <svg {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><polyline points="9 12 11 14 15 10" /></svg>;
    case 'bolt':
      return <svg {...p}><polygon points="13 2 4 14 11 14 10 22 20 9 13 9 13 2" /></svg>;
    case 'star':
      return <svg {...p}><polygon points="12 2 15 9 22 9.5 17 14.5 18.5 22 12 18 5.5 22 7 14.5 2 9.5 9 9 12 2" /></svg>;
    case 'wallet':
      return <svg {...p}><rect x="3" y="6" width="18" height="14" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="14.5" r="1.2" /></svg>;
    case 'pin':
      return <svg {...p}><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case 'caps':
      return <svg {...p}><path d="M12 4l8 9h-5v5H9v-5H4l8-9z" /></svg>;
    default:
      return null;
  }
}

export default function LoginPage() {
  const { login } = useAuth();
  const reduceMotion = useReducedMotion();
  const [motionReady, setMotionReady] = useState(false);
  const shakeControls = useAnimationControls();
  const motionDisabled = motionReady && reduceMotion;

  useEffect(() => {
    setMotionReady(true);
  }, []);

  function shake() {
    if (!reduceMotion) void shakeControls.start({ x: [0, -12, 11, -8, 6, -3, 0], transition: { duration: .5 } });
  }
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [remember, setRemember] = useState(false);
  const [particles, setParticles] = useState([]);
  const [focused, setFocused] = useState('');
  const toast = useToast();
  const { darkMode, toggleDarkMode } = useSharedTheme();

  const form = useForm(
    { email: '', password: '' },
    {
      email:    [rules.required(), rules.email()],
      password: [rules.required(), rules.minLength(6)],
    }
  );

  /* ── Lembrar e-mail ── */
  useEffect(() => {
    try {
      const saved = localStorage.getItem('movipay-remember-email');
      if (saved) { form.handleChange('email', saved); setRemember(true); }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Partículas (só no cliente, evita erro de hidratação) ── */
  useEffect(() => {
    if (reduceMotion) return;
    setParticles(Array.from({ length: 26 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 3 + Math.random() * 6,
      dur: 9 + Math.random() * 12,
      delay: -Math.random() * 20,
      color: i % 2 ? '#FF7A00' : '#22D31B',
    })));
  }, [reduceMotion]);

  /* ── Spotlight que segue o mouse ── */
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 120, damping: 20 });
  const sy = useSpring(my, { stiffness: 120, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${sx}px ${sy}px, rgba(255,122,0,0.16), rgba(34,211,27,0.08) 45%, transparent 70%)`;
  useEffect(() => {
    if (reduceMotion) return;
    const move = event => {
      if (event.pointerType !== 'mouse') return;
      mx.set(event.clientX);
      my.set(event.clientY);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [mx, my, reduceMotion]);

  /* ── Tilt 3D do card ── */
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotX = useSpring(useTransform(ty, [-0.5, 0.5], [7, -7]), { stiffness: 150, damping: 15 });
  const rotY = useSpring(useTransform(tx, [-0.5, 0.5], [-7, 7]), { stiffness: 150, damping: 15 });
  function onCardMove(e) {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    tx.set((e.clientX - r.left) / r.width - 0.5);
    ty.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onCardLeave() { tx.set(0); ty.set(0); }

  const logoX = useSpring(0, { stiffness: 110, damping: 22 });
  const logoY = useSpring(0, { stiffness: 110, damping: 22 });

  function moveLogo(event) {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const frame = event.currentTarget.getBoundingClientRect();
    logoX.set(((event.clientX - frame.left) / frame.width - .5) * 32);
    logoY.set(((event.clientY - frame.top) / frame.height - .5) * 24);
  }

  function resetLogo() {
    logoX.set(0);
    logoY.set(0);
  }

  function toggleTheme() { toggleDarkMode(); }

  async function handleSubmit(e) {
    e.preventDefault();
    form.handleBlur('email');
    form.handleBlur('password');
    if (!form.values.email || !form.values.password) { shake(); return; }

    await form.handleSubmit(async values => {
      try {
        await login(values.email, values.password);
        try {
          if (remember) localStorage.setItem('movipay-remember-email', values.email);
          else localStorage.removeItem('movipay-remember-email');
        } catch {}
      } catch (err) {

        shake();
        toast(err?.response?.data?.error || err?.message || 'Credenciais inválidas', 'error');
      }
    });
  }

  async function fillTest(email) {
    try {
      await login(email, '123456');
    } catch (err) {

      shake();
      toast(err?.message || 'Credenciais inválidas', 'error');
    }
  }

  const theme = darkMode ? {
    bg: '#081408',
    grid: 'rgba(34,211,27,0.07)',
    glowOrange: 'rgba(255,122,0,0.16)', glowGreen: 'rgba(34,211,27,0.16)',
    navBg: 'rgba(8,20,8,0.7)', navBorder: 'rgba(34,211,27,0.15)',
    text: '#FFFFFF', textMuted: '#8FB88F', textFaint: '#4F7350',
    cardBg: 'rgba(14,30,14,0.78)', cardBorder: 'rgba(34,211,27,0.18)',
    inputBg: 'rgba(8,20,8,0.85)', inputBorder: 'rgba(34,211,27,0.25)', inputText: '#FFFFFF',
    errorBg: 'rgba(255,90,90,0.08)', errorBorder: 'rgba(255,90,90,0.45)', errorText: '#FF8A8A',
    dividerColor: 'rgba(34,211,27,0.15)',
    testCardBg: 'rgba(8,20,8,0.7)', testCardBorder: 'rgba(34,211,27,0.18)', testCardHoverBg: '#152615',
    toggleBg: '#182A18', toggleBorder: 'rgba(34,211,27,0.3)', toggleIcon: '#FFB347',



  } : {
    bg: '#FFFBF5',
    grid: 'rgba(18,38,27,0.06)',
    glowOrange: 'rgba(255,122,0,0.18)', glowGreen: 'rgba(34,211,27,0.16)',
    navBg: 'rgba(255,255,255,0.7)', navBorder: 'rgba(34,211,27,0.15)',
    text: '#12261B', textMuted: '#5C7568', textFaint: '#93A79B',
    cardBg: 'rgba(255,255,255,0.8)', cardBorder: 'rgba(34,211,27,0.22)',
    inputBg: 'rgba(255,255,255,0.95)', inputBorder: 'rgba(18,38,27,0.15)', inputText: '#12261B',
    errorBg: '#FEF2F2', errorBorder: '#FCA5A5', errorText: '#DC2626',
    dividerColor: 'rgba(34,211,27,0.18)',
    testCardBg: 'rgba(255,255,255,0.9)', testCardBorder: 'rgba(18,38,27,0.12)', testCardHoverBg: '#F5FBF6',
    toggleBg: '#FFFFFF', toggleBorder: 'rgba(34,211,27,0.35)', toggleIcon: '#FF7A00',



  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="login-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: theme.bg, color: theme.text, fontFamily: 'Inter, sans-serif', position: 'relative', overflow: 'hidden', transition: 'background .4s ease, color .4s ease' }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }

        .login-layout {
          position: relative; z-index: 2; width: 100%; max-width: 1280px; flex: 1; margin: 0 auto; padding: 40px clamp(20px, 5vw, 72px);
          display: grid; grid-template-columns: minmax(0, 420px) minmax(0, 1fr);
          align-items: center; gap: clamp(32px, 7vw, 112px);
        }
        .login-form-side { min-width: 0; width: 100%; }
        .login-logo-side { position: relative; isolation: isolate; display: grid; place-items: center; min-width: 0; }
        .login-logo-side::before {
          content: ''; position: absolute; z-index: -1; pointer-events: none;
          width: min(96%, 600px); aspect-ratio: 1.15; border-radius: 50%;
          background: radial-gradient(ellipse at 34% 38%, rgba(255,151,51,.36), transparent 64%),
            radial-gradient(ellipse at 68% 64%, rgba(34,211,27,.24), transparent 65%);
          filter: blur(28px);
          animation: loginLogoGlow 7s ease-in-out infinite alternate;
        }
        .login-logo-motion { display: grid; place-items: center; width: 100%; }
        .login-logo {
          display: block; width: 100%; max-width: 600px; max-height: 68vh; object-fit: contain;
          filter: drop-shadow(0 16px 26px rgba(83,44,18,.18));
          animation: loginLogoFloat 6s ease-in-out infinite;
        }
        @keyframes loginLogoFloat {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50% { transform: translateY(-16px) rotate(1.5deg); }
        }
        @keyframes loginLogoGlow {
          from { transform: translate(-5%, 3%) scale(.88); opacity: .6; }
          to { transform: translate(7%, -5%) scale(1.1); opacity: 1; }
        }
        .login-light-wave {
          position: absolute; inset: -65% -40%; pointer-events: none;
          background: radial-gradient(ellipse at 36% 52%, rgba(255,154,64,.15), transparent 46%),
            radial-gradient(ellipse at 64% 42%, rgba(34,211,27,.12), transparent 45%);
          animation: loginLightWave 13s ease-in-out infinite alternate;
        }
        @keyframes loginLightWave {
          from { transform: translate3d(-10%, 6%, 0) rotate(-12deg); }
          to { transform: translate3d(12%, -8%, 0) rotate(14deg); }
        }
        @keyframes gridMove { from { background-position: 0 0; } to { background-position: 48px 48px; } }
        @keyframes riseUp {
          0%   { transform: translateY(0) scale(1); opacity: 0; }
          10%  { opacity: 0.8; }
          90%  { opacity: 0.6; }
          100% { transform: translateY(-110vh) scale(0.4); opacity: 0; }
        }
        @keyframes aurora {
          0%   { transform: translate(0,0) scale(1) rotate(0deg); }
          50%  { transform: translate(60px,-40px) scale(1.25) rotate(25deg); }
          100% { transform: translate(0,0) scale(1) rotate(0deg); }
        }

        .grid-bg {
          position: absolute; inset: 0; z-index: 0; pointer-events: none;
          background-image:
            linear-gradient(${theme.grid} 1px, transparent 1px),
            linear-gradient(90deg, ${theme.grid} 1px, transparent 1px);
          background-size: 48px 48px;
          animation: gridMove 6s linear infinite;
          -webkit-mask-image: radial-gradient(ellipse at center, #000 30%, transparent 78%);
                  mask-image: radial-gradient(ellipse at center, #000 30%, transparent 78%);
        }
        .particle { position: absolute; bottom: -20px; border-radius: 50%; animation: riseUp linear infinite; filter: blur(0.5px); }

        .aurora { position: absolute; border-radius: 50%; filter: blur(70px); animation: aurora 14s ease-in-out infinite; }

        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes gradientText { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        @keyframes pulseRing { 0% { transform: scale(0.8); opacity: 0.7; } 100% { transform: scale(2.2); opacity: 0; } }

        .grad-text {
          background: linear-gradient(90deg, #FF7A00, #FFB347, #22D31B, #FF7A00);
          background-size: 200% auto;
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent; color: transparent;
          animation: gradientText 4s linear infinite;
        }

        .card-border {
          position: relative; border-radius: 28px; padding: 2px; overflow: hidden;
        }
        .card-border::before {
          content: ''; position: absolute; left: 50%; top: 50%;
          width: 200%; aspect-ratio: 1; transform: translate(-50%, -50%);
          background: conic-gradient(from 0deg, transparent 0 55%, #FF7A00 70%, #22D31B 85%, transparent 100%);
          animation: spin 5s linear infinite;
        }
        .card-inner { position: relative; border-radius: 26px; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); }

        .btn-primary {
          position: relative; overflow: hidden; width: 100%;
          background: linear-gradient(135deg, #FF7A00, #FF9A33 55%, #FFB347);
          color: #fff; font-weight: 800; border-radius: 14px; padding: 15px; font-size: 0.97rem;
          border: none; cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
          box-shadow: 0 8px 24px rgba(255,122,0,0.35);
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .btn-primary::before {
          content: ''; position: absolute; top: 0; left: -75%; width: 50%; height: 100%;
          background: linear-gradient(120deg, transparent, rgba(255,255,255,0.5), transparent);
          transform: skewX(-20deg); transition: left 0.6s ease;
        }
        .btn-primary:hover::before, .btn-primary:focus-visible::before { left: 130%; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 14px 34px rgba(255,122,0,0.5); }
        .btn-primary:hover .btn-arrow { transform: translateX(5px); }
        .btn-arrow { transition: transform 0.25s; display: flex; }
        .btn-primary:disabled { opacity: 0.65; cursor: default; transform: none; }

        .input-field {
          width: 100%; background: ${theme.inputBg}; color: ${theme.inputText};
          border: 1.5px solid ${theme.inputBorder}; border-radius: 12px;
          padding: 13px 14px 13px 44px; font-size: 0.92rem; outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.4s;
        }
        .input-field:focus { border-color: #FF7A00; box-shadow: 0 0 0 4px rgba(255,122,0,0.14), 0 6px 20px rgba(255,122,0,0.12); }
        .input-field.has-error { border-color: ${theme.errorBorder}; background: ${theme.errorBg}; }
        .input-icon {
          position: absolute; left: 15px; top: 50%; transform: translateY(-50%);
          pointer-events: none; color: ${theme.textFaint}; transition: color 0.2s, transform 0.3s;
          display: flex;
        }
        .field-focused .input-icon { color: #FF7A00; transform: translateY(-50%) scale(1.15) rotate(-6deg); }

        .test-account-btn {
          width: 100%; display: flex; align-items: center; gap: 12px; padding: 11px 12px;
          border-radius: 14px; border: 1px solid ${theme.testCardBorder}; background: ${theme.testCardBg};
          cursor: pointer; text-align: left; color: inherit;
          transition: background 0.2s, border-color 0.2s, transform 0.2s, box-shadow 0.2s;
        }
        .test-account-btn:hover {
          background: ${theme.testCardHoverBg}; border-color: rgba(255,122,0,0.4);
          transform: translateY(-2px) scale(1.01); box-shadow: 0 8px 20px rgba(255,122,0,0.12);
        }
        .test-account-btn:hover .test-arrow { transform: translateX(3px); opacity: 1; }
        .test-arrow { transition: transform 0.2s, opacity 0.2s; opacity: 0.4; }

        .theme-toggle {
          width: 40px; height: 40px; border-radius: 50%; background: ${theme.toggleBg};
          border: 1px solid ${theme.toggleBorder}; display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: background 0.4s, border-color 0.4s, transform 0.2s;
        }
        .theme-toggle:hover { transform: scale(1.1) rotate(-12deg); }

        .nav-link { color: ${theme.textMuted}; font-weight: 600; font-size: 0.9rem; text-decoration: none; transition: color 0.2s; position: relative; }
        .nav-link::after { content: ''; position: absolute; left: 0; bottom: -4px; height: 2px; width: 0; background: #FF7A00; transition: width 0.25s; }
        .nav-link:hover { color: #FF7A00; }
        .nav-link:hover::after { width: 100%; }

        .check-box {
          width: 18px; height: 18px; border-radius: 6px; border: 1.5px solid ${theme.inputBorder};
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          transition: background 0.2s, border-color 0.2s;
        }
        .check-box.on { background: #FF7A00; border-color: #FF7A00; }

        @media (max-width: 760px) {
          .login-layout { grid-template-columns: minmax(0, 1fr); gap: 28px; max-width: 480px; padding-block: 28px; }
          .login-logo { width: min(72%, 260px); max-height: 210px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .login-page *, .login-page *::before, .login-page *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div className="grid-bg" />
        <div className="login-light-wave" />
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          <div className="aurora" style={{ top: '-12%', left: '-6%', width: 460, height: 460, background: theme.glowOrange }} />
          <div className="aurora" style={{ bottom: '-14%', right: '-4%', width: 520, height: 520, background: theme.glowGreen, animationDelay: '-5s' }} />
          <div className="aurora" style={{ top: '40%', left: '45%', width: 320, height: 320, background: theme.glowOrange, animationDelay: '-9s', opacity: 0.6 }} />
          {motionReady && !reduceMotion && particles.map(p => (
            <span key={p.id} className="particle" style={{
              left: `${p.left}%`, width: p.size, height: p.size, background: p.color,
              animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, opacity: 0.7,
            }} />
          ))}
        </div>
        {motionReady && !reduceMotion && <motion.div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', background: spotlight }} />}

        {motionReady && !reduceMotion && <FallingLeaves />}
      </div>

      {/* ── Navbar ── */}
      <motion.nav
        initial={{ y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        style={{
          position: 'relative', zIndex: 3, background: theme.navBg, backdropFilter: 'blur(14px)',
          borderBottom: `1px solid ${theme.navBorder}`, height: 64, display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '0 clamp(12px, 4vw, 24px)', transition: 'background 0.4s, border-color 0.4s',
        }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <motion.img
            src="/img/logo.png" alt="MoviPay"
            style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
            whileHover={{ scale: 1.15, rotate: 360 }}
            transition={{ type: 'spring', stiffness: 200, damping: 12 }}
          />
          <span style={{ fontWeight: 900, fontSize: '1.1rem' }}>
            <span style={{ color: '#FF7A00' }}>Movi</span>
            <span style={{ color: '#22D31B' }}>Pay</span>
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <button type="button" onClick={toggleTheme} className="theme-toggle"
            aria-label={darkMode ? 'Ativar modo claro' : 'Ativar modo noturno'}
            title={darkMode ? 'Modo claro' : 'Modo noturno'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={darkMode ? 'sun' : 'moon'}
                initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                transition={{ duration: 0.25 }} style={{ display: 'flex' }}>
                <Icon name={darkMode ? 'sun' : 'moon'} size={18} color={theme.toggleIcon} />
              </motion.span>
            </AnimatePresence>
          </button>
          <Link href="/register" className="nav-link">Criar conta</Link>
        </div>
      </motion.nav>

      <main className="login-layout">
        <motion.section className="login-form-side" style={{ perspective: 1000 }} aria-labelledby="login-title"
          initial={{ opacity: 0, y: 30, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 110, damping: 16, delay: .1 }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 26 }}>
            <div style={{ position: 'relative', width: 78, height: 78, margin: '0 auto 16px' }}>
              <span style={{ position: 'absolute', inset: 0, borderRadius: 24, border: '2px solid #FF7A00', animation: 'pulseRing 2.4s ease-out infinite' }} />
              <span style={{ position: 'absolute', inset: 0, borderRadius: 24, border: '2px solid #22D31B', animation: 'pulseRing 2.4s ease-out infinite', animationDelay: '1.2s' }} />
              <motion.div
                initial={{ opacity: 0, scale: 0.5, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.25 }}
                whileHover={{ rotate: 8, scale: 1.08 }}
                style={{ position: 'relative', width: 78, height: 78, borderRadius: 24, background: 'linear-gradient(135deg, rgba(255,122,0,0.16), rgba(34,211,27,0.16))', border: '1px solid rgba(255,122,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="/img/logo.png" alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover' }} />
              </motion.div>
            </div>
            <motion.h1 id="login-title" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              style={{ fontSize: '1.7rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
              Bem-vindo <span className="grad-text">de volta</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              style={{ color: theme.textMuted, fontSize: '0.9rem', marginTop: 4 }}>
              Entre na sua conta MoviPay
            </motion.p>
          </div>

          {/* Card com borda animada + tilt 3D + shake no erro */}
          <motion.div
            animate={shakeControls}>
            <motion.div
              className="card-border"
              onPointerMove={onCardMove} onPointerLeave={onCardLeave}
              style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', boxShadow: darkMode ? '0 30px 80px rgba(0,0,0,0.45)' : '0 30px 70px rgba(255,122,0,0.14)' }}>
              <div className="card-inner" style={{ background: theme.cardBg, padding: 28, display: 'flex', flexDirection: 'column', gap: 20, transition: 'background 0.4s' }}>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                  {/* Email */}
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}>
                    <label htmlFor="login-email" style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>E-mail</label>
                    <div style={{ position: 'relative' }} className={focused === 'email' ? 'field-focused' : ''}>
                      <span className="input-icon"><Icon name="mail" size={17} /></span>
                      <input
                        id="login-email"
                        type="email"
                        value={form.values.email}
                        onChange={e => form.handleChange('email', e.target.value)}
                        onFocus={() => setFocused('email')}
                        onBlur={() => { setFocused(''); form.handleBlur('email'); }}
                        placeholder="seu@email.com"
                        autoComplete="email"
                        className={`input-field ${form.errors.email && form.touched.email ? 'has-error' : ''}`}
                      />
                    </div>
                    <AnimatePresence>
                      {form.errors.email && form.touched.email && (
                        <motion.p initial={{ opacity: 0, height: 0, y: -6 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0 }}
                          style={{ fontSize: '0.75rem', color: theme.errorText, marginTop: 6, display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden', transition: 'background .4s ease, color .4s ease' }}>
                          <Icon name="alert" size={13} /> {form.errors.email}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Senha */}
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <label htmlFor="login-password" style={{ fontSize: '0.85rem', fontWeight: 700 }}>Senha</label>
                      <button type="button" style={{ fontSize: '0.75rem', color: '#FF7A00', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                        Esqueci a senha
                      </button>
                    </div>
                    <div style={{ position: 'relative' }} className={focused === 'password' ? 'field-focused' : ''}>
                      <span className="input-icon"><Icon name="lock" size={17} /></span>
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={form.values.password}
                        onChange={e => form.handleChange('password', e.target.value)}
                        onFocus={() => setFocused('password')}
                        onBlur={() => { setFocused(''); setCapsOn(false); form.handleBlur('password'); }}
                        onKeyUp={e => setCapsOn(e.getModifierState && e.getModifierState('CapsLock'))}
                        onKeyDown={e => setCapsOn(e.getModifierState && e.getModifierState('CapsLock'))}
                        placeholder="••••••"
                        autoComplete="current-password"
                        className={`input-field ${form.errors.password && form.touched.password ? 'has-error' : ''}`}
                        style={{ paddingRight: 44 }}
                      />
                      <button type="button" onClick={() => setShowPassword(p => !p)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 4 }}
                        aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span key={showPassword ? 'off' : 'on'} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.15 }} style={{ display: 'flex' }}>
                            {showPassword
                              ? <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={theme.textFaint} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                              : <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={theme.textFaint} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}
                          </motion.span>
                        </AnimatePresence>
                      </button>
                    </div>
                    <AnimatePresence>
                      {capsOn && (
                        <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          style={{ fontSize: '0.75rem', color: '#FF7A00', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden', fontWeight: 600 }}>
                          <Icon name="caps" size={13} /> Caps Lock está ligado
                        </motion.p>
                      )}
                      {form.errors.password && form.touched.password && (
                        <motion.p initial={{ opacity: 0, height: 0, y: -6 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0 }}
                          style={{ fontSize: '0.75rem', color: theme.errorText, marginTop: 6, display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden', transition: 'background .4s ease, color .4s ease' }}>
                          <Icon name="alert" size={13} /> {form.errors.password}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Lembrar */}
                  <motion.label initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.82rem', color: theme.textMuted, fontWeight: 600, userSelect: 'none' }}>
                    <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} style={{ display: 'none' }} />
                    <span className={`check-box ${remember ? 'on' : ''}`}>
                      <AnimatePresence>
                        {remember && (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ display: 'flex' }}>
                            <Icon name="check" size={12} color="#fff" strokeWidth={3} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    Lembrar meu e-mail
                  </motion.label>

                  <motion.button
                    whileTap={{ scale: 0.97 }} type="submit" disabled={form.submitting} className="btn-primary"
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.72 }}>
                    {form.submitting && (
                      <motion.span animate={motionDisabled ? undefined : { rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                        style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' }} />
                    )}
                    {form.submitting ? 'Entrando...' : 'Entrar'}
                    {!form.submitting && <span className="btn-arrow"><Icon name="arrowRight" size={17} /></span>}
                  </motion.button>
                </form>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ flex: 1, height: 1, background: theme.dividerColor }} />
                  <span style={{ fontSize: '0.75rem', color: theme.textFaint, fontWeight: 600, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Icon name="bolt" size={12} color="#FF7A00" /> acesso rápido de teste
                  </span>
                  <div style={{ flex: 1, height: 1, background: theme.dividerColor }} />
                </div>

                {/* Contas de teste */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    { email: 'ana@teste.com', name: 'Ana Cliente', letter: 'A', c: '#FF7A00', bg: 'rgba(255,122,0,0.12)' },
                    { email: 'bruno@teste.com', name: 'Bruno Trabalhador', letter: 'B', c: '#22D31B', bg: 'rgba(34,211,27,0.12)' },
                  ].map((a, i) => (
                    <motion.button key={a.email} type="button" onClick={() => fillTest(a.email)} className="test-account-btn"
                      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 + i * 0.1 }}
                      whileTap={{ scale: 0.97 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: a.bg, color: a.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.85rem', flexShrink: 0 }}>{a.letter}</div>
                      <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: 700 }}>{a.name}</p>
                        <p style={{ fontSize: '0.75rem', color: theme.textFaint }}>{a.email}</p>
                      </div>
                      <span className="test-arrow" style={{ marginLeft: 'auto', color: theme.textFaint, display: 'flex' }}>
                        <Icon name="arrowRight" size={15} />
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>

          <p style={{ textAlign: 'center', fontSize: '0.9rem', color: theme.textMuted, marginTop: 22 }}>
            Não tem conta?{' '}
            <Link href="/register" style={{ color: '#FF7A00', fontWeight: 700, textDecoration: 'none' }}>Criar gratuitamente</Link>
          </p>
        </motion.section>

        <div className="login-logo-side" onPointerMove={moveLogo} onPointerLeave={resetLogo}>
          <motion.div className="login-logo-motion" style={motionDisabled ? undefined : { x: logoX, y: logoY }}>
            <img src="/img/logo.png" alt="Logo MoviPay" className="login-logo" fetchPriority="high" />
          </motion.div>
        </div>
      </main>
    </div>
    </MotionConfig>
  );
} 