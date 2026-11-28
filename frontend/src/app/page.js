'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import FallingLeaves, { FooterLeafPile, LeafProvider } from '@/components/effects/FallingLeaves';

/* ═══════════════════════════════════════════════════════════════════════
   ÍCONES (SVG desenhado à mão, sem emojis)
   ═══════════════════════════════════════════════════════════════════════ */

function Icon({ name, size = 24, color = 'currentColor', strokeWidth = 1.8, style, className }) {
  const p = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: color, strokeWidth,
    strokeLinecap: 'round', strokeLinejoin: 'round', style, className,
  };
  switch (name) {
    case 'search':
      return <svg {...p}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none" style={style} className={className}>
          <polygon points="12 2 15.09 8.63 22 9.24 16.5 14.14 18.18 21 12 17.27 5.82 21 7.5 14.14 2 9.24 8.91 8.63 12 2" />
        </svg>
      );
    case 'chat':
      return <svg {...p}><path d="M4 4h16v12H8l-4 4V4z" /></svg>;
    case 'wrench':
      return <svg {...p}><path d="M21 7l-3.5 3.5a3 3 0 0 1-4.2 0l-1-1a3 3 0 0 1 0-4.2L15.8 2 21 7z" /><path d="M14 10L3 21" /></svg>;
    case 'calendar':
      return <svg {...p}><rect x="3" y="4" width="18" height="17" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'shield':
      return <svg {...p}><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" /></svg>;
    case 'bolt':
      return <svg {...p}><polygon points="13 2 3 14 11 14 9 22 21 10 13 10 13 2" /></svg>;
    case 'broom':
      return <svg {...p}><line x1="13" y1="2" x2="7" y2="15" /><path d="M7 15l-3.5 6.5 9-2.5 3.5-6.5z" /></svg>;
    case 'paint':
      return <svg {...p}><rect x="3" y="4" width="12" height="6" rx="1" /><line x1="9" y1="10" x2="9" y2="16" /><rect x="6" y="16" width="6" height="5" rx="1" /></svg>;
    case 'pipe':
      return <svg {...p}><path d="M4 4v8a4 4 0 0 0 4 4h9" /><circle cx="18" cy="18" r="2.5" /></svg>;
    case 'leaf':
      return <svg {...p}><path d="M5 21c0-9 6-15 15-15-1 9-7 15-15 15z" /><path d="M5 21c3-3 6-6 9-9" /></svg>;
    case 'monitor':
      return <svg {...p}><rect x="3" y="4" width="18" height="12" rx="2" /><line x1="8" y1="20" x2="16" y2="20" /><line x1="12" y1="16" x2="12" y2="20" /></svg>;
    case 'box':
      return <svg {...p}><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><line x1="12" y1="13" x2="12" y2="21" /></svg>;
    case 'book':
      return <svg {...p}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>;
    case 'lock':
      return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case 'clock':
      return <svg {...p}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 16 14" /></svg>;
    case 'arrowRight':
      return <svg {...p}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>;
    case 'clipboard':
      return <svg {...p}><rect x="6" y="4" width="12" height="16" rx="2" /><rect x="9" y="2" width="6" height="4" rx="1" /></svg>;
    case 'sun':
      return <svg {...p}><circle cx="12" cy="12" r="4.5" /><line x1="12" y1="1.5" x2="12" y2="4" /><line x1="12" y1="20" x2="12" y2="22.5" /><line x1="4.2" y1="4.2" x2="6" y2="6" /><line x1="18" y1="18" x2="19.8" y2="19.8" /><line x1="1.5" y1="12" x2="4" y2="12" /><line x1="20" y1="12" x2="22.5" y2="12" /><line x1="4.2" y1="19.8" x2="6" y2="18" /><line x1="18" y1="6" x2="19.8" y2="4.2" /></svg>;
    case 'moon':
      return <svg {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>;
    case 'chevronLeft':
      return <svg {...p}><polyline points="15 5 8 12 15 19" /></svg>;
    case 'chevronRight':
      return <svg {...p}><polyline points="9 5 16 12 9 19" /></svg>;
    case 'chevronDown':
      return <svg {...p}><polyline points="6 9 12 15 18 9" /></svg>;
    case 'x':
      return <svg {...p}><line x1="4" y1="4" x2="20" y2="20" /><line x1="20" y1="4" x2="4" y2="20" /></svg>;
    case 'scissors':
      return <svg {...p}><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><line x1="20" y1="4" x2="8.1" y2="15.9" /><line x1="14.5" y1="14.5" x2="20" y2="20" /><line x1="8.1" y1="8.1" x2="12" y2="12" /></svg>;
    case 'hammer':
      return <svg {...p}><path d="M14 4l6 6-3 3-6-6z" /><line x1="12" y1="10" x2="4" y2="20" /></svg>;
    case 'motorcycle':
      return <svg {...p}><circle cx="5" cy="17" r="3" /><circle cx="19" cy="17" r="3" /><path d="M5 17l4-7h5l3 7" /><path d="M14 10l-1-4h3" /></svg>;
    case 'sparkle':
      return <svg {...p}><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" /></svg>;
    case 'pin':
      return <svg {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case 'check':
      return <svg {...p}><polyline points="4 12 10 18 20 6" /></svg>;
    case 'locate':
      return <svg {...p}><circle cx="12" cy="12" r="4" /><line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" /><line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" /></svg>;
    default:
      return null;
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   MASCOTE FORMIGUINHA (fofa, com perninhas animadas)
   ═══════════════════════════════════════════════════════════════════════ */

function AntBody({ leaf = true }) {
  return (
    <g>
      {leaf && (
        <g>
          <path d="M40 13 Q50 1 62 9 Q51 19 40 13z" fill="#4CAF50" stroke="#2E7D32" strokeWidth="1" />
          <path d="M43 12 L59 9" stroke="#2E7D32" strokeWidth="1" />
        </g>
      )}
      <g stroke="#8A4A00" strokeWidth="2" strokeLinecap="round" fill="none">
        <path className="leg l1" d="M10 34 L5 45" />
        <path className="leg l2" d="M16 35 L14 46" />
        <path className="leg l3" d="M26 33 L22 45" />
        <path className="leg l1" d="M31 33 L33 45" />
        <path className="leg l2" d="M36 32 L42 44" />
      </g>
      <ellipse cx="14" cy="28" rx="11" ry="9" fill="#CC5E00" stroke="#8A4A00" strokeWidth="1.4" />
      <ellipse cx="30" cy="27" rx="8" ry="7" fill="#E06900" stroke="#8A4A00" strokeWidth="1.4" />
      <circle cx="44" cy="25" r="9" fill="#FF7A00" stroke="#8A4A00" strokeWidth="1.4" />
      <circle cx="40.5" cy="22.5" r="3.4" fill="#f5f2e6" />
      <circle cx="41.4" cy="22.8" r="1.6" fill="#0a0a0a" />
      <circle cx="48.5" cy="22.5" r="3.4" fill="#f5f2e6" />
      <circle cx="49.4" cy="22.8" r="1.6" fill="#0a0a0a" />
      <path d="M41.5 29 Q45 32.5 49 29" stroke="#8A4A00" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="38.5" cy="28" r="1.7" fill="#FF8FA3" opacity="0.7" />
      <circle cx="51" cy="28" r="1.7" fill="#FF8FA3" opacity="0.7" />
      <path d="M46 17 Q48 8 55 6" stroke="#8A4A00" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M42 17 Q41 8 36 5" stroke="#8A4A00" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="55" cy="6" r="2" fill="#FFB347" />
      <circle cx="36" cy="5" r="2" fill="#FFB347" />
    </g>
  );
}

function AntMascot({ size = 64, leaf = true, style, className = '' }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 64 48" style={style} className={className} aria-hidden="true">
      <AntBody leaf={leaf} />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   VAGA-LUMES (partículas fofas)
   ═══════════════════════════════════════════════════════════════════════ */

function Fireflies({ count = 18 }) {
  const items = Array.from({ length: count }, (_, i) => ({
    left: (i * 37) % 100,
    top: (i * 53) % 100,
    size: 3 + (i % 3) * 2,
    dur: 6 + (i % 5) * 1.7,
    delay: (i % 7) * 0.6,
    dx: ((i * 13) % 40) - 20,
    dy: ((i * 29) % 40) - 20,
    c: i % 2 ? '#FFD54F' : '#22D31B',
  }));
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }} aria-hidden="true">
      {items.map((f, i) => (
        <motion.span
          key={i}
          animate={{ x: [0, f.dx, -f.dx / 2, 0], y: [0, f.dy, -f.dy, 0], opacity: [0.2, 1, 0.3, 0.9, 0.2] }}
          transition={{ duration: f.dur, repeat: Infinity, delay: f.delay, ease: 'easeInOut' }}
          style={{
            position: 'absolute', left: `${f.left}%`, top: `${f.top}%`,
            width: f.size, height: f.size, borderRadius: '50%', background: f.c,
            boxShadow: `0 0 ${f.size * 3}px ${f.size}px ${f.c}66`,
          }}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   BARRA DE PROGRESSO COM FORMIGA ANDANDO
   ═══════════════════════════════════════════════════════════════════════ */

function ScrollAnt() {
  const { scrollYProgress } = useScroll();
  const left = useTransform(scrollYProgress, (v) => `${v * 100}%`);
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 4, zIndex: 300, pointerEvents: 'none' }}>
      <motion.div style={{ height: 4, transformOrigin: '0 50%', scaleX: scrollYProgress, background: 'linear-gradient(90deg,#FF7A00,#FFB347,#22D31B)', boxShadow: '0 0 12px #FF7A00' }} />
      <motion.div style={{ position: 'absolute', top: 4, left, x: '-70%' }}>
        <Icon name="leaf" size={25} color="#22D31B" strokeWidth={2.4} />
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   BOTÃO FLUTUANTE DE ACESSIBILIDADE + MENU
   ═══════════════════════════════════════════════════════════════════════ */

function StickFigureAnt({ isOpen, onClick, darkMode }) {
  return (
    <motion.div
      className="stick-ant-container"
      style={{
        position: 'fixed', bottom: 20, right: 20, zIndex: 200, cursor: 'pointer',
        width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: '50%',
        background: darkMode ? 'rgba(255,122,0,0.15)' : 'rgba(255,122,0,0.12)',
        border: `2px solid ${darkMode ? 'rgba(255,122,0,0.4)' : 'rgba(255,122,0,0.3)'}`,
        boxShadow: '0 4px 20px rgba(255,122,0,0.25)',
        backdropFilter: 'blur(8px)',
      }}
      whileHover={{ scale: 1.12, rotate: -5 }}
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      role="button"
      aria-label="Abrir menu de acessibilidade"
      title="Acessibilidade"
    >
      <motion.img
        src="/img/logo.png" alt="Acessibilidade"
        style={{ width: 44, height: 44, objectFit: 'contain', pointerEvents: 'none', userSelect: 'none' }}
        animate={isOpen ? { rotate: 180 } : { rotate: 0 }}
        transition={{ duration: 0.4 }}
        draggable={false}
      />
      <motion.div
        style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: '2px solid rgba(255,122,0,0.2)', pointerEvents: 'none' }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.div>
  );
}

function AccessibilityMenu({ isOpen, onClose, theme }) {
  const {
    darkMode, highContrast, daltonism, fontSize,
    toggleDarkMode, toggleHighContrast, setDaltonism, setFontSize, resetAccessibility,
  } = useTheme();

  const menuItems = [
    { id: 'highContrast', label: 'Alto Contraste', icon: 'shield', active: highContrast, onClick: toggleHighContrast },
    { id: 'protanopia', label: 'Protanopia (vermelho-verde)', icon: 'leaf', active: daltonism === 'protanopia', onClick: () => setDaltonism('protanopia') },
    { id: 'deuteranopia', label: 'Deuteranopia (verde-vermelho)', icon: 'leaf', active: daltonism === 'deuteranopia', onClick: () => setDaltonism('deuteranopia') },
    { id: 'tritanopia', label: 'Tritanopia (azul-amarelo)', icon: 'leaf', active: daltonism === 'tritanopia', onClick: () => setDaltonism('tritanopia') },
  ];
  const fontSizeOptions = [80, 100, 120, 140];
  const isColorBlindnessActive = daltonism !== 'none';
  const line = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 150 }}
            onClick={onClose}
          />
          <motion.div
            className="accessibility-menu"
            initial={{ opacity: 0, x: 60, scale: 0.92 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60, scale: 0.92 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            style={{
              position: 'fixed', top: 90, right: 20, width: 320, maxHeight: 'calc(100vh - 120px)', overflowY: 'auto',
              background: theme.cardBg, borderRadius: 20, border: `1px solid ${theme.cardBorder}`,
              boxShadow: '0 20px 60px rgba(0,0,0,0.25)', padding: 24, zIndex: 160, backdropFilter: 'blur(12px)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: theme.text }}>Acessibilidade</h3>
              <button onClick={onClose} aria-label="Fechar" style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 8 }}>
                <Icon name="x" size={20} color={theme.textMuted} />
              </button>
            </div>
            <p style={{ fontSize: '0.8rem', color: theme.textMuted, marginBottom: 20 }}>Ajuste a experiência para suas necessidades</p>

            <div
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', borderRadius: 12, marginBottom: 12, cursor: 'pointer', border: `1px solid ${line}` }}
              onClick={toggleDarkMode}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: theme.text }}>
                <Icon name={darkMode ? 'moon' : 'sun'} size={18} color="#FF7A00" />
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Modo {darkMode ? 'Claro' : 'Escuro'}</span>
              </span>
              <div style={{ width: 40, height: 22, borderRadius: 11, background: darkMode ? '#FF7A00' : '#ccc', position: 'relative', transition: 'background 0.3s' }}>
                <motion.div
                  style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, left: 2 }}
                  animate={{ x: darkMode ? 18 : 0 }} transition={{ type: 'spring', damping: 20 }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  onClick={item.onClick}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                    background: item.active ? 'rgba(255,122,0,0.12)' : 'transparent',
                    border: `1px solid ${item.active ? 'rgba(255,122,0,0.3)' : 'transparent'}`, transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => { if (!item.active) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'; }}
                  onMouseLeave={(e) => { if (!item.active) e.currentTarget.style.background = 'transparent'; }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: theme.text }}>
                    <Icon name={item.icon} size={16} color={item.active ? '#FF7A00' : theme.textMuted} />
                    <span style={{ fontSize: '0.85rem', fontWeight: item.active ? 700 : 500 }}>{item.label}</span>
                  </span>
                  {item.active && (
                    <span style={{ width: 20, height: 20, borderRadius: '50%', background: '#FF7A00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="check" size={12} color="#fff" strokeWidth={3} />
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${line}` }}>
              <p style={{ fontSize: '0.8rem', color: theme.textMuted, marginBottom: 10, fontWeight: 600 }}>Tamanho da fonte</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {fontSizeOptions.map((v) => (
                  <button
                    key={v}
                    onClick={() => setFontSize(v)}
                    aria-label={`Fonte ${v}%`}
                    style={{
                      flex: 1, padding: '8px 0', borderRadius: 10,
                      border: `2px solid ${fontSize === v ? '#FF7A00' : darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
                      background: fontSize === v ? 'rgba(255,122,0,0.1)' : 'transparent',
                      color: fontSize === v ? '#FF7A00' : theme.text,
                      fontSize: `${(v / 100) * 14}px`, fontWeight: fontSize === v ? 800 : 600, cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >A</button>
                ))}
              </div>
            </div>

            <button
              onClick={resetAccessibility}
              style={{ marginTop: 16, width: '100%', padding: 10, borderRadius: 12, border: `1px solid ${line}`, background: 'transparent', color: theme.textMuted, fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,122,0,0.08)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              Restaurar padrões
            </button>

            <div style={{ marginTop: 12, padding: '8px 12px', borderRadius: 8, background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', fontSize: '0.7rem', color: theme.textMuted, textAlign: 'center' }}>
              {isColorBlindnessActive || highContrast || darkMode || fontSize !== 100 ? 'Configurações personalizadas ativas' : 'Nenhuma configuração ativa'}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   DADOS
   ═══════════════════════════════════════════════════════════════════════ */

const FEATURES = [
  { icon: 'search',   title: 'Encontre profissionais', body: 'Busque por categoria, leia avaliações e contrate com segurança em segundos.' },
  { icon: 'star',     title: 'Sistema de pontos',       body: 'Ganhe pontos a cada pedido concluído. Suba de nível e desbloqueie benefícios.' },
  { icon: 'chat',     title: 'Chat integrado',          body: 'Converse diretamente com o profissional pelo app, sem sair da plataforma.' },
  { icon: 'wrench',   title: 'Trabalhe também',         body: 'Alterne para o modo trabalhador e ofereça seus serviços quando quiser.' },
  { icon: 'calendar', title: 'Agendamento simples',     body: 'Organize sua agenda e acompanhe todos os compromissos num só lugar.' },
  { icon: 'shield',   title: 'Pagamento seguro',        body: 'Transações protegidas. Pague só quando o serviço for concluído.' },
];

const TESTIMONIALS = [
  { name: 'Ana Paula',      role: 'Cliente',     avatar: 'A', text: 'Encontrei um eletricista em 5 minutos. Serviço impecável e ainda ganhei pontos!' },
  { name: 'Bruno Silva',    role: 'Trabalhador', avatar: 'B', text: 'Minha agenda encheu em uma semana. A plataforma é simples e os pagamentos são rápidos.' },
  { name: 'Carla Souza',    role: 'Cliente',     avatar: 'C', text: 'Já usei três vezes. Todo profissional foi pontual e competente. Recomendo demais!' },
  { name: 'Diego Martins',  role: 'Trabalhador', avatar: 'D', text: 'Como motoboy, recebo os pedidos perto de mim e não perco tempo rodando à toa. Meu dia rende muito mais.' },
  { name: 'Fernanda Lima',  role: 'Cliente',     avatar: 'F', text: 'Contratei uma diarista para a mudança de apartamento. Chegou no horário e deixou tudo brilhando!' },
  { name: 'Rafael Costa',   role: 'Trabalhador', avatar: 'R', text: 'Os clientes já chegam com o pedido claro e o chat resolve tudo. Fechei mais serviços em um mês do que em seis antes.' },
  { name: 'Juliana Rocha',  role: 'Cliente',     avatar: 'J', text: 'Adorei acumular Folhas a cada serviço. Já troquei por desconto na minha última limpeza!' },
  { name: 'Marcos Oliveira', role: 'Trabalhador', avatar: 'M', text: 'Sou pedreiro e minha avaliação 5 estrelas virou meu melhor cartão de visitas. Indico para todo colega.' },
];

const CATEGORIES = [
  { icon: 'broom',      name: 'Limpeza',      img: '/img/faxineira.jpg' },
  { icon: 'bolt',       name: 'Elétrica',     img: '/img/eletricista.jpg' },
  { icon: 'leaf',       name: 'Jardinagem',   img: '/img/jardineiro.jpg' },
  { icon: 'box',        name: 'Mudança',      img: '/img/mudanca.jpg' },
  { icon: 'scissors',   name: 'Cabeleireiro', img: '/img/cabeleireiro.jpg' },
  { icon: 'hammer',     name: 'Pedreiro',     img: '/img/pedreiro.jpg' },
  { icon: 'motorcycle', name: 'Motoboy',      img: '/img/motoboy.jpg' },
  { icon: 'sparkle',    name: 'Manicure',     img: '/img/manicure.jpg' },
];

const STATS = [
  { value: 500,  suffix: '+',   label: 'Profissionais',            decimal: false },
  { value: 2000, suffix: '+',   label: 'Pedidos concluídos',       decimal: false },
  { value: 4.9,  suffix: '/5',  label: 'Avaliação média',          decimal: true },
  { value: 15,   suffix: 'min', label: 'Tempo médio de resposta',  decimal: false },
];

const HERO_WORDS = ['eletricista', 'diarista', 'jardineiro', 'pedreiro', 'motoboy', 'manicure'];



/* ═══════════════════════════════════════════════════════════════════════
   CONTADOR ANIMADO
   ═══════════════════════════════════════════════════════════════════════ */

function AnimatedCounter({ target, suffix, decimal }) {
  const spanRef = useRef(null);
  const wrapperRef = useRef(null);
  const inView = useInView(wrapperRef, { once: true, margin: '-50px' });
  const rafRef = useRef(null);

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    let start = null;
    function tick(ts) {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      if (spanRef.current) {
        spanRef.current.textContent = (decimal ? current.toFixed(1) : Math.floor(current).toLocaleString('pt-BR')) + suffix;
      }
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => rafRef.current && cancelAnimationFrame(rafRef.current);
  }, [inView, target, suffix, decimal]);

  return (
    <span ref={wrapperRef}>
      <span ref={spanRef}>{decimal ? '0.0' : '0'}{suffix}</span>
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   FORMIGAS CARREGANDO FOLHAS (canvas original)
   ═══════════════════════════════════════════════════════════════════════ */

function FormigaCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = 1200, H = 220;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    class Formiga {
      constructor(y, speed, size, id) {
        this.id = id;
        const startPositions = [30, 180, 330, 480, 630];
        this.x = startPositions[id] + Math.random() * 20;
        this.y = y;
        this.speed = speed;
        this.size = size || 13;
        this.direction = 1;
        this.legPhase = Math.random() * Math.PI * 2;
        this.segmentColors = ['#FF7A00', '#E06900', '#CC5E00'];
        this.eyeColor = '#f5f2e6';
        this.pupilColor = '#0a0a0a';
        this.legLength = this.size * 0.85;
        this.legOffset = this.size * 0.25;

        this.state = 'carrying';
        this.cargoX = 0;
        this.cargoY = 0;
        this.depositX = W - 100 + id * 40 + Math.random() * 30;
        this.depositY = this.y + 4 + Math.random() * 10;
        this.hasDeposited = false;
        this.returnTargetX = 20 + id * 20 + Math.random() * 20;
        this.plantColor = this.randomPlantColor();
        this.waitTimer = 0;

        this.cargoX = this.x + 8;
        this.cargoY = this.y - 6;
      }

      randomPlantColor() {
        const colors = ['#4CAF50', '#66BB6A', '#81C784', '#A5D6A7', '#C8E6C9', '#FFD54F', '#FFB300', '#FF8F00', '#FDD835', '#FFF176'];
        return colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        switch (this.state) {
          case 'carrying':
            this.x += this.speed;
            this.cargoX = this.x + 8;
            this.cargoY = this.y - 6;
            if (this.x >= this.depositX - 5) {
              this.state = 'depositing';
              this.hasDeposited = true;
              this.cargoX = this.depositX;
              this.cargoY = this.depositY;
              this.waitTimer = 15 + Math.random() * 25;
            }
            break;
          case 'depositing':
            this.waitTimer--;
            if (this.waitTimer <= 0) {
              this.state = 'returning';
              this.direction = -1;
              this.x = this.depositX;
            }
            break;
          case 'returning':
            this.x -= this.speed * 0.7;
            if (this.x <= this.returnTargetX) {
              this.state = 'waiting';
              this.waitTimer = 20 + Math.random() * 40;
              this.direction = 1;
              this.x = this.returnTargetX;
              this.hasDeposited = false;
              this.plantColor = this.randomPlantColor();
              this.depositX = W - 100 + this.id * 40 + Math.random() * 30;
              this.depositY = this.y + 4 + Math.random() * 10;
            }
            break;
          case 'waiting':
            this.waitTimer--;
            if (this.waitTimer <= 0) {
              this.state = 'carrying';
              this.cargoX = this.x + 8;
              this.cargoY = this.y - 6;
              this.hasDeposited = false;
            }
            break;
        }
        this.legPhase += 0.12 * this.speed * 0.28;
      }

      draw(ctx) {
        const x = this.x, y = this.y, s = this.size, dir = this.direction;

        if (this.state === 'carrying' || this.hasDeposited) {
          this.drawCargo(ctx, this.cargoX, this.cargoY, this.hasDeposited);
        }

        const abdX = x - dir * s * 0.9;
        const abdY = y;
        ctx.beginPath();
        ctx.ellipse(abdX, abdY, s * 0.8, s * 0.65, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.segmentColors[2];
        ctx.fill();
        ctx.strokeStyle = '#8A4A00';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const thoraxX = x - dir * s * 0.2;
        const thoraxY = y - 2;
        ctx.beginPath();
        ctx.ellipse(thoraxX, thoraxY, s * 0.6, s * 0.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.segmentColors[1];
        ctx.fill();
        ctx.stroke();

        const headX = x + dir * s * 0.8;
        const headY = y - 3;
        ctx.beginPath();
        ctx.ellipse(headX, headY, s * 0.5, s * 0.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.segmentColors[0];
        ctx.fill();
        ctx.stroke();

        const eyeOffX = dir * s * 0.2;
        const eyeOffY = -s * 0.18;
        ctx.beginPath();
        ctx.arc(headX + eyeOffX - 4 * dir, headY + eyeOffY - 2, 4, 0, Math.PI * 2);
        ctx.fillStyle = this.eyeColor;
        ctx.fill();
        ctx.strokeStyle = '#8A4A00';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(headX + eyeOffX - 3 * dir, headY + eyeOffY - 3, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = this.pupilColor;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(headX + eyeOffX + 4 * dir, headY + eyeOffY - 2, 4, 0, Math.PI * 2);
        ctx.fillStyle = this.eyeColor;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(headX + eyeOffX + 5 * dir, headY + eyeOffY - 3, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = this.pupilColor;
        ctx.fill();

        ctx.strokeStyle = '#8A4A00';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(headX + dir * 6, headY - 5);
        ctx.lineTo(headX + dir * 14, headY - 16);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(headX + dir * 4, headY - 8);
        ctx.lineTo(headX + dir * 10, headY - 22);
        ctx.stroke();
        ctx.fillStyle = '#CC7A00';
        ctx.beginPath();
        ctx.arc(headX + dir * 14, headY - 16, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(headX + dir * 10, headY - 22, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#8A4A00';
        ctx.lineWidth = 2.2;
        this.drawLeg(ctx, thoraxX, thoraxY, dir, -0.9, 0.2, 0.9);
        this.drawLeg(ctx, thoraxX, thoraxY, dir, 0.9, 0.2, 0.9);
        this.drawLeg(ctx, thoraxX, thoraxY, dir, -0.4, 0.5, 1.2);
        this.drawLeg(ctx, thoraxX, thoraxY, dir, 0.4, 0.5, 1.2);
        this.drawLeg(ctx, abdX, abdY, dir, -0.3, -0.1, 1.5);
        this.drawLeg(ctx, abdX, abdY, dir, 0.3, -0.1, 1.5);
      }

      drawLeg(ctx, cx, cy, dir, offsetX, offsetY, phaseMul) {
        const phase = this.legPhase * phaseMul;
        const swing = Math.sin(phase) * 5;
        const startX = cx + offsetX * this.legOffset;
        const startY = cy + offsetY * this.legOffset * 0.6;
        const legDirX = dir * (0.4 + Math.sin(phase) * 0.2);
        const legDirY = 1.0 + Math.sin(phase + 1.2) * 0.3;
        const len = this.legLength * 0.9;
        const endX = startX + legDirX * len + swing * 0.4;
        const endY = startY + legDirY * len * 0.7 + Math.abs(Math.sin(phase)) * 3;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        const kneeX = startX + (endX - startX) * 0.5 + Math.sin(phase + 1.8) * 2;
        const kneeY = startY + (endY - startY) * 0.5 - 3;
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.fillStyle = '#8A4A00';
        ctx.beginPath();
        ctx.arc(endX, endY, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      drawCargo(ctx, cx, cy, deposited) {
        if (deposited) {
          ctx.fillStyle = 'rgba(0,0,0,0.12)';
          ctx.beginPath();
          ctx.ellipse(cx + 2, cy + 6, 8, 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#3D8B37';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy - 14);
        ctx.stroke();
        ctx.fillStyle = this.plantColor;
        ctx.beginPath();
        ctx.ellipse(cx - 4, cy - 8, 5, 3, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + 4, cy - 10, 5, 3, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = this.lightenColor(this.plantColor, 20);
        ctx.beginPath();
        ctx.ellipse(cx - 2, cy - 14, 4, 3, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + 2, cy - 16, 4, 3, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFD54F';
        ctx.beginPath();
        ctx.arc(cx, cy - 18, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFB300';
        ctx.beginPath();
        ctx.arc(cx, cy - 18, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00ff) + amt);
        const B = Math.min(255, (num & 0x0000ff) + amt);
        return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
      }
    }

    const formigas = [];
    const numFormigas = 5;
    const linhaY = H - 18;
    const speeds = [0.6, 1.0, 0.8, 1.3, 0.9];
    const sizes = [13, 11, 14, 12, 13];

    for (let i = 0; i < numFormigas; i++) {
      const formiga = new Formiga(linhaY, speeds[i], sizes[i], i);
      const startPositions = [30, 180, 330, 480, 630];
      formiga.x = startPositions[i] + Math.random() * 15;
      formiga.direction = 1;
      formiga.state = 'carrying';
      formiga.cargoX = formiga.x + 8;
      formiga.cargoY = formiga.y - 6;
      formiga.depositX = W - 100 + i * 45 + Math.random() * 20;
      formiga.returnTargetX = 20 + i * 25 + Math.random() * 15;
      formiga.plantColor = formiga.randomPlantColor();
      formiga.waitTimer = i * 10 + Math.random() * 15;
      if (i > 0) formiga.state = 'waiting';
      formigas.push(formiga);
    }

    function drawScene(ctx, W, H) {
      const groundY = H - 16;
      ctx.fillStyle = '#0D3B0D';
      ctx.fillRect(0, groundY, W, 16);
      ctx.fillStyle = '#1A4D1A';
      ctx.fillRect(0, groundY, W, 4);
      ctx.fillStyle = '#2D5A2D';
      for (let i = 0; i < 30; i++) {
        const px = (i * 41 + 17) % W;
        const py = groundY + 6 + ((i * 3) % 8);
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }

      const treePositions = [80, 320, 560, 800, 1040];
      const treeColors = ['#1A4D1A', '#22D31B', '#1E5C1E', '#2D7A2D', '#1A4D1A'];
      treePositions.forEach((x, idx) => {
        const h = 70 + ((idx * 3) % 15);
        const baseY = groundY;
        ctx.fillStyle = '#1A3A1A';
        ctx.fillRect(x + 8, baseY - h + 4, 8, h - 4);
        ctx.fillStyle = '#3D2010';
        ctx.fillRect(x + 6, baseY - h, 8, h);
        ctx.fillStyle = '#2D180A';
        ctx.fillRect(x + 8, baseY - h + 8, 4, h - 16);
        const color = treeColors[idx % treeColors.length];
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x + 10, baseY - h - 20, 24, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 10, baseY - h - 44, 18, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 10, baseY - h - 62, 12, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.ellipse(x + 6, baseY - h - 24, 10, 14, -0.3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#2D7A2D';
      for (let i = 0; i < 50; i++) {
        const gx = (i * 23 + 7) % W;
        const gy = groundY - 2 - (i % 5);
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 2, gy - 8 - (i % 4));
        ctx.lineTo(gx + 2, gy - 8 - (i % 4));
        ctx.fill();
      }
    }

    let rafId = null;
    let isActive = true;

    function animar() {
      if (!isActive) return;
      ctx.clearRect(0, 0, W, H);
      drawScene(ctx, W, H);
      for (const f of formigas) {
        f.update();
        f.draw(ctx);
      }
      rafId = requestAnimationFrame(animar);
    }
    rafId = requestAnimationFrame(animar);

    function resizeCanvas() {
      const container = canvas.parentElement;
      if (!container) return;
      const containerWidth = container.clientWidth;
      canvas.style.width = containerWidth + 'px';
      canvas.style.height = containerWidth * (H / W) + 'px';
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    return () => {
      isActive = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <div style={{ width: '100%', overflow: 'hidden', position: 'relative', marginBottom: -4 }}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 'auto', background: 'transparent' }} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   DIVISOR COM ONDA DE LED
   ═══════════════════════════════════════════════════════════════════════ */

function SparkleDivider({ theme }) {
  const sparkles = Array.from({ length: 16 }, (_, i) => ({
    xPct: (i * 6.25 + 2) % 100,
    delay: (i % 8) * 0.3,
    size: 4 + (i % 3) * 3,
    color: i % 3 === 0 ? '#FF7A00' : i % 3 === 1 ? '#22D31B' : '#FFB347',
    dur: 2.2 + (i % 4) * 0.5,
  }));

  return (
    <div style={{ background: '#FFFFFF', position: 'relative', overflow: 'hidden' }}>
      <svg viewBox="0 0 800 80" style={{ width: '100%', display: 'block' }} preserveAspectRatio="none">
        <rect width="800" height="80" fill="#FFFFFF" />
        <path d="M0,52 C90,20 170,80 260,50 C350,20 430,78 520,48 C610,20 690,78 800,50 L800,80 L0,80 Z" fill="#FFFFFF" />
        <defs>
          <linearGradient id="sparkleWaveGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF7A00" />
            <stop offset="50%" stopColor="#FFB347" />
            <stop offset="100%" stopColor="#22D31B" />
          </linearGradient>
        </defs>
        <motion.path
          d="M0,52 C90,20 170,80 260,50 C350,20 430,78 520,48 C610,20 690,78 800,50"
          fill="none" stroke="url(#sparkleWaveGradient)" strokeWidth="3" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 3.2, times: [0, 0.45, 0.75, 1], repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}
        />
      </svg>
      {sparkles.map((s, i) => (
        <motion.div
          key={i}
          style={{ position: 'absolute', left: s.xPct + '%', top: '38%', width: s.size, height: s.size, borderRadius: '50%', background: s.color, filter: `drop-shadow(0 0 5px ${s.color})`, pointerEvents: 'none' }}
          animate={{ opacity: [0.15, 1, 0.15], scale: [0.5, 1.3, 0.5], y: [0, -10, 0] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   HERO: RADAR CLÁSSICO (anéis, varredura, pings) SOBRE MAPA REAL (Leaflet)
   ═══════════════════════════════════════════════════════════════════════ */

const ORANGE = '#FF7A00';
const GREEN = '#22D31B';

// mesmos pontos do radar original; r = distância real em metros, angle = direção
const PROS = [
  { r: 648,  angle: 0.4, color: ORANGE, size: 7, pulse: true },
  { r: 955,  angle: 1.9, color: GREEN,  size: 6, pulse: false },
  { r: 532,  angle: 3.3, color: ORANGE, size: 5, pulse: false },
  { r: 1159, angle: 4.7, color: GREEN,  size: 8, pulse: true },
  { r: 818,  angle: 5.8, color: ORANGE, size: 6, pulse: false },
  { r: 375,  angle: 2.5, color: GREEN,  size: 5, pulse: false },
  { r: 1330, angle: 0.9, color: ORANGE, size: 7, pulse: true },
  { r: 1091, angle: 3.9, color: GREEN,  size: 5, pulse: false },
];
const RING_KM = [1.5, 1.0, 0.6, 0.3];
const RADAR_M = 1500;
const SP = { lat: -23.5505, lng: -46.6333 };

// Mapa real OpenStreetMap sem chave de API. O radar e seus pontos continuam sobrepostos.
const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const FALLBACK_TILE_URL = 'https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png';
function tileUrl() { return OSM_TILE_URL; }
const mppAt = (lat, zoom) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom);

function LiveRadarMap({ darkMode }) {
  const mapElRef = useRef(null);
  const canvasRef = useRef(null);
  const darkRef = useRef(darkMode);
  const st = useRef({});
  const [status, setStatus] = useState('demo'); // demo | locating | live | denied
  const [mapError, setMapError] = useState(false);

  useEffect(() => { darkRef.current = darkMode; }, [darkMode]);

  useEffect(() => {
    let cancelled = false;
    let raf = null;
    let timer = null;
    let ro = null;
    const s = st.current;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !mapElRef.current || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      let center = [SP.lat, SP.lng];

      const map = L.map(mapElRef.current, {
        center, zoom: 14, zoomSnap: 0,
        zoomControl: false, attributionControl: false,
        scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false,
        touchZoom: false, tap: false, dragging: false,
      });
      // O Leaflet desenha as ruas como tiles reais, abaixo do canvas transparente do radar.
      // Nenhuma imagem estática é usada como mapa.
      const tiles = L.tileLayer(OSM_TILE_URL, {
        maxZoom: 19,
        minZoom: 1,
        tileSize: 256,
        crossOrigin: true,
        attribution: '© OpenStreetMap contributors',
        keepBuffer: 3,
      }).addTo(map);
      let errors = 0;
      let loaded = false;
      tiles.on('tileload', () => { loaded = true; errors = 0; setMapError(false); });
      tiles.on('tileerror', () => {
        errors += 1;
        if (errors >= 3 && !s.usingFallback) {
          s.usingFallback = true;
          errors = 0;
          tiles.setUrl(FALLBACK_TILE_URL);
        } else if (errors >= 3 && s.usingFallback && !loaded) {
          setMapError(true);
        }
      });

      // ajusta o zoom para o anel externo (1,5km) caber sempre dentro do círculo
      const fit = () => {
        map.invalidateSize();
        const size = map.getSize().x || 520;
        const mpp = RADAR_M / ((0.9 * size) / 2);
        const zoom = Math.log2((156543.03392 * Math.cos((center[0] * Math.PI) / 180)) / mpp);
        map.setView(center, zoom, { animate: false });
      };
      fit();
      requestAnimationFrame(() => { if (!cancelled) fit(); });
      s.map = map;
      s.tiles = tiles;
      s.setCenter = (c) => { center = c; fit(); };

      ro = new ResizeObserver(() => fit());
      ro.observe(mapElRef.current);

      // profissionais (demonstração) com leve movimento de "rastreio"
      const pros = PROS.map((p) => {
        const bx = Math.cos(p.angle) * p.r;
        const by = Math.sin(p.angle) * p.r;
        return { ...p, bx, by, x: bx, y: by, tx: bx, ty: by, phase: Math.random() * Math.PI * 2 };
      });
      timer = setInterval(() => {
        pros.forEach((p) => {
          p.tx = p.bx + (Math.random() - 0.5) * 120;
          p.ty = p.by + (Math.random() - 0.5) * 120;
        });
      }, 2400);

      let sweep = 0;
      let frame = 0;
      const pings = [];
      const STEP = 0.018;

      const loop = () => {
        frame++;
        const size = map.getSize();
        const dpr = window.devicePixelRatio || 1;
        const w = Math.round(size.x * dpr), h = Math.round(size.y * dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size.x, size.y);

        const dark = darkRef.current;
        const pt = map.latLngToContainerPoint(center);
        const cx = pt.x, cy = pt.y;
        const mpp = mppAt(center[0], map.getZoom());
        const R = RADAR_M / mpp;
        const BG = dark ? '#121A0F' : '#FAF6EC';
        const RING = dark ? 'rgba(255,122,0,0.5)' : 'rgba(255,122,0,0.55)';

        // leve película para o mapa combinar com a identidade
        ctx.fillStyle = dark ? 'rgba(18,26,15,0.28)' : 'rgba(250,246,236,0.18)';
        ctx.fillRect(0, 0, size.x, size.y);

        // anéis com a distância real
        RING_KM.forEach((km) => {
          const r = (km * 1000) / mpp;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = RING;
          ctx.lineWidth = 1;
          ctx.stroke();
          const lx = cx + r * 0.7071 + 3, ly = cy - r * 0.7071 - 3;
          ctx.font = '600 10px "IBM Plex Mono", monospace';
          ctx.lineWidth = 3;
          ctx.strokeStyle = BG;
          ctx.strokeText(`${km.toFixed(1)}km`, lx, ly);
          ctx.fillStyle = dark ? 'rgba(243,239,226,0.85)' : 'rgba(23,36,26,0.8)';
          ctx.fillText(`${km.toFixed(1)}km`, lx, ly);
        });
        [0, Math.PI / 2].forEach((a) => {
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
          ctx.lineTo(cx - Math.cos(a) * R, cy - Math.sin(a) * R);
          ctx.strokeStyle = RING;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        });

        // varredura do radar
        const steps = 28;
        for (let i = 0; i < steps; i++) {
          const a = sweep - (i / steps) * (Math.PI * 0.7);
          const alpha = (1 - i / steps) * 0.3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, R + 4, a, a + (Math.PI * 0.7) / steps);
          ctx.closePath();
          ctx.fillStyle = `rgba(255,122,0,${alpha * (dark ? 0.75 : 0.6)})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(sweep) * (R + 6), cy + Math.sin(sweep) * (R + 6));
        ctx.strokeStyle = ORANGE;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + Math.cos(sweep) * (R + 6), cy + Math.sin(sweep) * (R + 6), 3, 0, Math.PI * 2);
        ctx.fillStyle = ORANGE;
        ctx.fill();

        // profissionais
        pros.forEach((p) => {
          p.x += (p.tx - p.x) * 0.015;
          p.y += (p.ty - p.y) * 0.015;
          const dx = cx + p.x / mpp, dy = cy + p.y / mpp;
          const ang = Math.atan2(p.y, p.x);
          const da = (((sweep - ang) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (da < STEP) pings.push({ x: dx, y: dy, r: p.size, life: 48, maxLife: 48 });

          if (p.pulse) {
            const scale = 1 + 0.5 * Math.abs(Math.sin(frame * 0.04 + p.phase));
            ctx.beginPath();
            ctx.arc(dx, dy, p.size * scale + 4, 0, Math.PI * 2);
            ctx.strokeStyle = p.color + '66';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(dx, dy, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.strokeStyle = BG;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });

        for (let i = pings.length - 1; i >= 0; i--) {
          const g = pings[i];
          g.life--;
          g.r += 1.4;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(34,211,27,${(g.life / g.maxLife) * 0.8})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          if (g.life <= 0) pings.splice(i, 1);
        }

        // centro: você
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.fillStyle = dark ? '#1A2417' : '#fff';
        ctx.fill();
        ctx.strokeStyle = ORANGE;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = ORANGE;
        ctx.font = '700 8px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('YOU', cx, cy + 3);
        ctx.textAlign = 'left';

        sweep += STEP;
        if (sweep > Math.PI * 2) sweep -= Math.PI * 2;
        raf = requestAnimationFrame(loop);
      };
      loop();
    })();

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      if (timer) clearInterval(timer);
      if (ro) ro.disconnect();
      if (s.watch != null && navigator.geolocation) navigator.geolocation.clearWatch(s.watch);
      if (s.map) { s.map.remove(); s.map = null; }
    };
  }, []);

  useEffect(() => {
    const s = st.current;
    // O mapa base permanece colorido e legível em ambos os temas.
    // Não reiniciar tiles ao alternar o tema, para evitar recarregamentos.
  }, [darkMode]);

  function locate() {
    const s = st.current;
    if (typeof navigator === 'undefined' || !navigator.geolocation) { setStatus('denied'); return; }
    setStatus('locating');
    if (s.watch != null) navigator.geolocation.clearWatch(s.watch);
    s.watch = navigator.geolocation.watchPosition(
      (p) => {
        if (!s.setCenter) return;
        s.setCenter([p.coords.latitude, p.coords.longitude]);
        setStatus('live');
      },
      () => setStatus('denied'),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  }

  const statusText = {
    demo: 'Demonstração - São Paulo',
    locating: 'Buscando sua localização...',
    live: 'Rastreando você ao vivo',
    denied: 'Localização indisponível',
  }[status];

  return (
    <div className="radar-wrap">
      <div className="radar-map">
        <div ref={mapElRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
        <canvas ref={canvasRef} className="radar-canvas" />
        {mapError && <div className="radar-map-error">Não foi possível carregar as ruas. Verifique o acesso aos servidores de mapas.</div>}
        <div className="radar-badge">
          <span className="live-dot" />
          {statusText}
        </div>
        <button type="button" className="radar-locate" onClick={locate} disabled={status === 'locating'}>
          <Icon name="locate" size={14} color="#fff" />
          {status === 'live' ? 'Atualizando' : 'Usar minha localização'}
        </button>
      </div>
      <p className="radar-credit">Mapa © OpenStreetMap contributors</p>
    </div>
  );
}

function FloatingChip({ icon, label, rating, dist, delay, style }) {
  return (
    <motion.div
      className="chip-led"
      initial={{ opacity: 0, scale: 0.7, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
      transition={{ delay, duration: 4 + delay, repeat: Infinity, ease: 'easeInOut', type: 'spring', stiffness: 120 }}
      style={style}
    >
      <div className="chip-ico"><Icon name={icon} size={17} color="#FF7A00" /></div>
      <div>
        <p style={{ fontWeight: 700, fontSize: '0.82rem', color: '#17241A', margin: 0 }}>{label}</p>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
          <Icon name="star" size={10} color="#FF7A00" />
          <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '0.68rem', color: '#5B6B57' }}>{rating} · {dist}</span>
        </div>
      </div>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22D31B', marginLeft: 'auto', flexShrink: 0 }} />
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   CATEGORIAS (layout original)
   ═══════════════════════════════════════════════════════════════════════ */

function CategoriesSection({ theme }) {
  return (
    <section id="categorias" style={{ background: theme.bg, paddingTop: 80, paddingBottom: 80, transition: 'background 0.4s' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="section-label" style={{ margin: '0 auto 16px' }}>Categorias</div>
          <h2 className="display" style={{ fontWeight: 900, fontSize: '2.4rem', letterSpacing: '-0.03em' }}>
            O que você <span style={{ color: '#FF7A00' }}>precisa?</span>
          </h2>
          <p style={{ color: theme.textMuted, marginTop: 10 }}>Encontre o serviço certo pra você agora mesmo.</p>
        </div>

        <div className="grid-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 14 }}>
          {CATEGORIES.map((c, i) => (
            <motion.div key={c.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} viewport={{ once: true }}>
              <Link href="/register" className="category-card">
                <span className="cat-icon">
                  {c.img
                    ? <img src={c.img} alt={c.name} style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center top', border: '2px solid rgba(255,122,0,0.3)' }} />
                    : <Icon name={c.icon} size={30} />}
                </span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, textAlign: 'center' }}>{c.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   FAIXA DE NÚMEROS: largura total, discreta, com letreiro suave
   ═══════════════════════════════════════════════════════════════════════ */

function StatsBand({ theme }) {
  const icons = ['wrench', 'check', 'star', 'clock'];
  return (
    <section className="sec-band" style={{ background: theme.bgAlt }}>
      <div className="band-stats">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            className="band-cell"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <span className="band-ico"><Icon name={icons[i]} size={22} color={i % 2 ? '#22D31B' : '#FF7A00'} /></span>
            <div>
              <p className="band-num"><AnimatedCounter target={s.value} suffix={s.suffix} decimal={s.decimal} /></p>
              <p className="band-label">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   RECURSOS: CIRCUITO — hub central com trilhas de LED ligando aos recursos
   ═══════════════════════════════════════════════════════════════════════ */

function CircuitNode({ f, i, side }) {
  return (
    <motion.div
      className={`c-node ${side}`}
      initial={{ opacity: 0, x: side === 'left' ? -30 : 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.1, type: 'spring', stiffness: 110 }}
    >
      <span className="c-ico" style={{ animationDelay: `${-i * 0.5}s` }}>
        <Icon name={f.icon} size={22} color="#FF7A00" />
      </span>
      <span>
        <h3>{f.title}</h3>
        <p>{f.body}</p>
      </span>
    </motion.div>
  );
}

function FeaturesSection({ theme }) {
  const left = FEATURES.slice(0, 3);
  const right = FEATURES.slice(3);
  const lp = ['M300,60 C390,60 350,260 435,260', 'M300,260 L435,260', 'M300,460 C390,460 350,260 435,260'];
  const rp = ['M700,60 C610,60 650,260 565,260', 'M700,260 L565,260', 'M700,460 C610,460 650,260 565,260'];
  return (
    <section className="sec-circuit" style={{ background: theme.bgAlt }}>
      <div className="circuit-bg" />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 2 }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div className="section-label" style={{ margin: '0 auto 16px' }}>Recursos</div>
          <h2 className="display" style={{ fontWeight: 900, fontSize: '2.6rem', letterSpacing: '-0.03em' }}>
            Tudo que você <span className="gradient-text">precisa</span>
          </h2>
          <p style={{ color: theme.textMuted, marginTop: 12, maxWidth: 480, margin: '12px auto 0' }}>
            Uma plataforma completa, toda conectada ao mesmo coração.
          </p>
        </div>

        <div className="circuit">
          <svg className="circuit-svg" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="cg" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FF7A00" />
                <stop offset="100%" stopColor="#22D31B" />
              </linearGradient>
            </defs>
            {[...lp, ...rp].map((d, i) => (
              <g key={i}>
                <path d={d} className="trace-base" vectorEffect="non-scaling-stroke" />
                <path d={d} className={`trace-flow ${i >= 3 ? 'rev' : ''}`} stroke="url(#cg)" vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </svg>

          <div className="c-col">{left.map((f, i) => <CircuitNode key={f.title} f={f} i={i} side="left" />)}</div>

          <div className="c-hub-wrap">
            <div className="c-hub">
              <span className="hub-wave" />
              <span className="hub-wave" style={{ animationDelay: '-1s' }} />
              <span className="hub-wave" style={{ animationDelay: '-2s' }} />
              <img src="/img/logo.png" alt="MoviPay" />
            </div>
          </div>

          <div className="c-col">{right.map((f, i) => <CircuitNode key={f.title} f={f} i={i + 3} side="right" />)}</div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   FORMIGA ANDANDO DE VERDADE: 6 perninhas (marcha em tripé), joelhos,
   corpinho balançando, antenas, piscadinha e folha nas costas
   ═══════════════════════════════════════════════════════════════════════ */

// [hipX, hipY, joelhoX, joelhoY, peX, peY, fase, perto?]
const ANT_LEGS = [
  [52, 41, 60, 51, 67, 61, 'B', false],
  [44, 41, 50, 52, 53, 62, 'A', false],
  [36, 41, 27, 49, 17, 59, 'B', false],
  [54, 41, 62, 50, 71, 61, 'A', true],
  [46, 42, 46, 52, 41, 62, 'B', true],
  [38, 41, 31, 51, 23, 62, 'A', true],
];

function WalkingAntBody({ leaf = true, roadVariant = false }) {
  // Encurta apenas as pernas da formiga da pista, sem alterar as outras.
  const legs = roadVariant ? ANT_LEGS.map(([hx, hy, kx, ky, fx, fy, phase, near]) => {
    const factor = 0.78;
    return [hx, hy,
      hx + (kx - hx) * factor, hy + (ky - hy) * factor,
      hx + (fx - hx) * factor, hy + (fy - hy) * factor,
      phase, near];
  }) : ANT_LEGS;
  return (
    <g className="w-body">
      {legs.filter((l) => !l[7]).map((l, i) => (
        <g key={`f${i}`} className={`w-hip w-${l[6]}`} style={{ transformOrigin: `${l[0]}px ${l[1]}px` }}>
          <path d={`M${l[0]} ${l[1]} L${l[2]} ${l[3]}`} stroke="#6B3A00" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8" />
          <g className={`w-knee w-k${l[6]}`} style={{ transformOrigin: `${l[2]}px ${l[3]}px` }}>
            <path d={`M${l[2]} ${l[3]} L${l[4]} ${l[5]}`} stroke="#6B3A00" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
            <circle cx={l[4]} cy={l[5]} r="1.5" fill="#6B3A00" opacity="0.8" />
          </g>
        </g>
      ))}

      <g className="w-abd" style={{ transformOrigin: '34px 37px' }}>
        <ellipse cx="22" cy="38" rx="15" ry="11" fill="#CC5E00" stroke="#8A4A00" strokeWidth="1.4" />
        <path d="M14 29 Q12 38 14 47 M22 27 Q20 38 22 49" stroke="#9A4600" strokeWidth="1.2" fill="none" opacity="0.6" />
        <ellipse cx="18" cy="32" rx="6" ry="3" fill="#fff" opacity="0.14" />
      </g>
      <ellipse cx="45" cy="36" rx="10" ry="8" fill="#E06900" stroke="#8A4A00" strokeWidth="1.4" />

      {legs.filter((l) => l[7]).map((l, i) => (
        <g key={`n${i}`} className={`w-hip w-${l[6]}`} style={{ transformOrigin: `${l[0]}px ${l[1]}px` }}>
          <path d={`M${l[0]} ${l[1]} L${l[2]} ${l[3]}`} stroke="#8A4A00" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <g className={`w-knee w-k${l[6]}`} style={{ transformOrigin: `${l[2]}px ${l[3]}px` }}>
            <path d={`M${l[2]} ${l[3]} L${l[4]} ${l[5]}`} stroke="#8A4A00" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <circle cx={l[4]} cy={l[5]} r="1.7" fill="#8A4A00" />
          </g>
        </g>
      ))}

      {leaf && (
        <g className="w-leaf" style={{ transformOrigin: '44px 28px' }}>
          <path d="M30 27 Q40 2 70 4 Q66 26 44 29 Z" fill="#4CAF50" stroke="#2E7D32" strokeWidth="1.2" />
          <path d="M34 26 Q50 14 68 5" stroke="#2E7D32" strokeWidth="1.1" fill="none" />
          <path d="M46 21 L50 12 M54 17 L57 10 M41 24 L43 17" stroke="#2E7D32" strokeWidth="0.8" fill="none" opacity="0.8" />
        </g>
      )}

      <g className="w-ant w-ant1" style={{ transformOrigin: '63px 21px' }}>
        <path d="M63 21 Q62 11 56 7" stroke="#8A4A00" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <circle cx="56" cy="7" r="2.1" fill="#FFB347" />
      </g>
      <g className="w-ant w-ant2" style={{ transformOrigin: '69px 21px' }}>
        <path d="M69 21 Q73 11 81 9" stroke="#8A4A00" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <circle cx="81" cy="9" r="2.1" fill="#FFB347" />
      </g>

      {roadVariant ? (
        <>
          {/* Cabeça arredondada e olhos salientes, como na referência. */}
          <circle cx="66" cy="34" r="12.4" fill="#FF7A00" stroke="#8A4A00" strokeWidth="1.4" />
          <circle cx="59.5" cy="24" r="7.6" fill="#FFFDF5" stroke="#9B6B36" strokeWidth="1.25" />
          <circle cx="75" cy="23.5" r="8.2" fill="#FFFDF5" stroke="#9B6B36" strokeWidth="1.25" />
          <circle cx="61.5" cy="24.5" r="3.7" fill="#151515" />
          <circle cx="76.7" cy="24" r="3.9" fill="#151515" />
          <circle cx="62.6" cy="23.2" r="1.2" fill="white" />
          <circle cx="77.9" cy="22.7" r="1.2" fill="white" />
          <path d="M67 37 Q71 40 75 36.5" stroke="#8A4A00" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
      <circle cx="66" cy="31" r="11.5" fill="#FF7A00" stroke="#8A4A00" strokeWidth="1.4" />
      <g className="w-eye" style={{ transformOrigin: '70px 28px' }}>
        <circle cx="70" cy="28" r={roadVariant ? 5.2 : 3.9} fill="#fff9ed" stroke="#8A4A00" strokeWidth="0.55" />
        <circle cx="71.4" cy="28.4" r={roadVariant ? 2.45 : 1.9} fill="#0a0a0a" />
        <circle cx="72" cy="27.4" r="0.85" fill="#fff" />
      </g>
      <g className="w-eye" style={{ transformOrigin: '61px 28px' }}>
        <circle cx="60.5" cy="28" r={roadVariant ? 4.5 : 3.4} fill="#fff9ed" stroke="#8A4A00" strokeWidth="0.55" />
        <circle cx="61.7" cy="28.4" r={roadVariant ? 2.15 : 1.7} fill="#0a0a0a" />
        {roadVariant && <circle cx="62.3" cy="27.5" r="0.7" fill="#fff" />}
      </g>
      <path d="M67 35 Q71 39 75 35" stroke="#8A4A00" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="62" cy="35" r="2" fill="#FF8FA3" opacity="0.65" />
      <circle cx="75.5" cy="33" r="1.8" fill="#FF8FA3" opacity="0.55" />
        </>
      )}
    </g>
  );
}

function WalkingAnt({ size = 90, leaf = true, className = '', style }) {
  return (
    <svg width={size} height={(size * 66) / 92} viewBox="0 0 92 66" className={`walking-ant ${className}`} style={style} aria-hidden="true">
      <WalkingAntBody leaf={leaf} />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   COMO FUNCIONA: PISTA GRANDE com a formiga andando e acendendo estações
   ═══════════════════════════════════════════════════════════════════════ */

const ROAD = 'M0,130 C100,20 160,20 250,130 S400,240 500,130 S650,20 750,130 S900,240 1000,130';
const ANT_TRIP_MS = 19000;

function RoadSection({ theme }) {
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const litRef = useRef(null);
  const antRef = useRef(null);
  const inView = useInView(sectionRef, { margin: '-80px' });
  const [litCount, setLitCount] = useState(0);

  const steps = [
    { step: '01', icon: 'search',    title: 'Busque',   body: 'Procure o serviço que precisa e veja profissionais disponíveis na sua região.', color: '#FF7A00' },
    { step: '02', icon: 'clipboard', title: 'Contrate', body: 'Escolha o profissional, veja o preço e confirme o pedido em segundos.',        color: '#FFB347' },
    { step: '03', icon: 'star',      title: 'Avalie',   body: 'Após o serviço, avalie e ganhe pontos para usar na próxima vez.',              color: '#22D31B' },
  ];

  useEffect(() => {
    const path = pathRef.current;
    const ant = antRef.current;
    if (!path || !ant || !inView) return;

    const total = path.getTotalLength();
    const hips = [...ant.querySelectorAll('.w-hip')];
    const knees = [...ant.querySelectorAll('.w-knee')];
    const body = ant.querySelector('.w-body');
    const leaf = ant.querySelector('.w-leaf');
    const abdomen = ant.querySelector('.w-abd');
    const antennae = [...ant.querySelectorAll('.w-ant')];
    const joints = [...hips, ...knees, body, leaf, abdomen, ...antennae].filter(Boolean);
    // Animation is driven by distance, not by unrelated CSS timers.
    joints.forEach(el => { el.style.animation = 'none'; });

    let raf = 0;
    let lastTs = null;
    let distance = 0;
    let angle = null;
    let lastCount = -1;
    const stepLength = 33; // SVG units travelled per full gait cycle
    const smooth = (a, b, x) => a + (b - a) * x;

    function frame(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      const speed = total / (ANT_TRIP_MS / 1000);
      distance += speed * dt;
      if (distance >= total) {
        distance %= total;
        angle = null;
      }
      const t = distance / total;
      const p = path.getPointAtLength(distance);
      const a = path.getPointAtLength(Math.max(0, distance - 9));
      const b = path.getPointAtLength(Math.min(total, distance + 9));
      const targetAngle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      angle = angle === null ? targetAngle : smooth(angle, targetAngle, 1 - Math.exp(-11 * dt));

      const phase = distance / stepLength * Math.PI * 2;
      const bounce = -1.1 * Math.abs(Math.sin(phase));
      const tilt = 0.8 * Math.sin(phase);
      const fade = Math.min(1, t / 0.035, (1 - t) / 0.035);
      ant.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${(angle + tilt).toFixed(2)})`);
      ant.style.opacity = Math.max(0, fade).toFixed(3);

      // Original mascot, animated as an alternating tripod gait.
      // A and B legs move half a cycle apart; knees flex during swing.
      hips.forEach((hip) => {
        const offset = hip.classList.contains('w-A') ? 0 : Math.PI;
        const v = phase + offset;
        const swing = Math.sin(v);
        const lift = Math.max(0, Math.cos(v));
        hip.style.transform = `rotate(${(swing * 21).toFixed(2)}deg) translateY(${(-lift * 1.8).toFixed(2)}px)`;
      });
      knees.forEach((knee) => {
        const offset = knee.classList.contains('w-kA') ? 0 : Math.PI;
        const lift = Math.max(0, Math.cos(phase + offset));
        knee.style.transform = `rotate(${(8 - 35 * lift).toFixed(2)}deg)`;
      });
      if (body) body.style.transform = `translateY(${bounce.toFixed(2)}px)`;
      if (leaf) leaf.style.transform = `rotate(${(3 * Math.sin(phase * 0.5)).toFixed(2)}deg)`;
      if (abdomen) abdomen.style.transform = `rotate(${(2.5 * Math.sin(phase)).toFixed(2)}deg)`;
      antennae.forEach((node, i) => {
        node.style.transform = `rotate(${(5 * Math.sin(phase * 0.45 + i * 1.4)).toFixed(2)}deg)`;
      });

      if (litRef.current) litRef.current.setAttribute('stroke-dasharray', `${distance.toFixed(2)} ${total.toFixed(2)}`);
      const count = [0.25, 0.5, 0.75].filter(f => t >= f - 0.02).length;
      if (count !== lastCount) { lastCount = count; setLitCount(count); }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      joints.forEach(el => {
        el.style.animation = '';
        el.style.transform = '';
      });
    };
  }, [inView]);

  return (
    <section id="como-funciona" ref={sectionRef} className="sec-road" style={{ background: theme.bg }}>
      <Fireflies count={18} />
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 24px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div className="section-label" style={{ margin: '0 auto 16px' }}>Processo</div>
        <h2 className="display" style={{ fontWeight: 900, fontSize: '2.8rem', letterSpacing: '-0.03em', marginBottom: 12 }}>
          Como <span className="neon-green">funciona?</span>
        </h2>
        <p style={{ color: theme.textMuted, marginBottom: 40 }}>Siga a formiguinha: da busca ao serviço concluído em 3 passos.</p>

        <div className="road">
          <svg viewBox="-60 -10 1120 280" style={{ width: '100%', display: 'block', overflow: 'visible' }} aria-hidden="true">
            <defs>
              <linearGradient id="roadGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0">
                <stop offset="0%" stopColor="#FF7A00" />
                <stop offset="50%" stopColor="#FFB347" />
                <stop offset="100%" stopColor="#22D31B" />
              </linearGradient>
              <filter id="roadGlow" x="-10%" y="-30%" width="120%" height="160%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>
            <path d={ROAD} fill="none" stroke="rgba(120,120,120,0.16)" strokeWidth="64" strokeLinecap="round" />
            <path d={ROAD} fill="none" stroke="rgba(120,120,120,0.2)" strokeWidth="56" strokeLinecap="round" />
            <path ref={pathRef} d={ROAD} fill="none" stroke="url(#roadGrad)" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
            <path ref={litRef} d={ROAD} fill="none" stroke="url(#roadGrad)" strokeWidth="12" strokeLinecap="round" strokeDasharray="0 5000" filter="url(#roadGlow)" opacity="0.85" />
            <path d={ROAD} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" className="road-dash" opacity="0.65" />

            <g ref={antRef}>
              <g transform="translate(-58 -62) scale(1.45)"><WalkingAntBody leaf={true} roadVariant={true} /></g>
            </g>
          </svg>

          {steps.map((s, i) => (
            <div key={s.step} className="station" style={{ left: `${((250 * (i + 1) + 60) / 1120) * 100}%` }}>
              <span className={`station-bubble ${litCount > i ? 'lit' : ''}`} style={{ '--c': s.color }}>
                <Icon name={s.icon} size={30} color={s.color} />
              </span>
            </div>
          ))}
        </div>

        <div className="road-text">
          {steps.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className={`road-step ${litCount > i ? 'lit' : ''}`}
            >
              <span className="road-num" style={{ color: s.color }}>{s.step}</span>
              <h3 style={{ fontWeight: 800, fontSize: '1.25rem', margin: '4px 0 8px' }}>{s.title}</h3>
              <p style={{ fontSize: '0.92rem', color: theme.textMuted, lineHeight: 1.65, margin: 0 }}>{s.body}</p>
            </motion.div>
          ))}
        </div>

        <div style={{ marginTop: 56 }}>
          <Link href="/register" className="btn-primary" style={{ fontSize: '1rem' }}>
            Quero começar agora
            <Icon name="arrowRight" size={18} className="arrow-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   FLUXO SIMPLES: CELULAR COM LED mostrando o pedido acontecendo
   ═══════════════════════════════════════════════════════════════════════ */

function PhoneScreen({ step }) {
  const wrap = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -14 }, transition: { duration: 0.3 } };
  return (
    <AnimatePresence mode="wait">
      {step === 0 && (
        <motion.div key="s0" {...wrap}>
          <div className="ph-search">
            <Icon name="search" size={14} color="#FF7A00" />
            <span className="typing">eletricista perto</span>
          </div>
          {['Bruno · Elétrica', 'Carla · Elétrica', 'Diego · Elétrica'].map((n, i) => (
            <motion.div key={n} className="ph-row" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + i * 0.2 }}>
              <span className="ph-av">{n[0]}</span><span>{n}</span><span className="ph-km">{(0.3 + i * 0.4).toFixed(1)}km</span>
            </motion.div>
          ))}
        </motion.div>
      )}
      {step === 1 && (
        <motion.div key="s1" {...wrap}>
          <div className="ph-pro">
            <span className="ph-av big">B</span>
            <b>Bruno Silva</b>
            <small>Eletricista · 0.3 km</small>
            <div style={{ display: 'flex', gap: 2, margin: '6px 0' }}>{[0, 1, 2, 3, 4].map((k) => <Icon key={k} name="star" size={12} color="#FF7A00" />)}</div>
            <span className="ph-price">R$ 90</span>
            <button type="button" className="ph-btn" tabIndex={-1}>Contratar</button>
          </div>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div key="s2" {...wrap}>
          <div className="ph-ok"><Icon name="check" size={22} color="#fff" strokeWidth={3} /></div>
          <p className="ph-title">Pedido confirmado</p>
          <div className="ph-bubble">Chego em 15 minutos!</div>
          <div className="ph-bubble me">Perfeito, obrigado.</div>
        </motion.div>
      )}
      {step === 3 && (
        <motion.div key="s3" {...wrap}>
          <p className="ph-title">A caminho · 6 min</p>
          <svg viewBox="0 0 200 150" style={{ width: '100%' }} aria-hidden="true">
            <rect width="200" height="150" rx="14" fill="rgba(34,211,27,0.08)" />
            <path d="M20 120 C60 120 50 40 100 60 S150 100 180 30" fill="none" stroke="#FF7A00" strokeWidth="3" strokeDasharray="5 6" strokeLinecap="round" className="road-dash" />
            <circle cx="180" cy="30" r="8" fill="#22D31B" opacity="0.9" />
            <circle r="6" fill="#FF7A00">
              <animateMotion dur="3s" repeatCount="indefinite" path="M20 120 C60 120 50 40 100 60 S150 100 180 30" />
            </circle>
          </svg>
        </motion.div>
      )}
      {step === 4 && (
        <motion.div key="s4" {...wrap}>
          <p className="ph-title">Serviço concluído</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 3, margin: '8px 0 14px' }}>
            {[0, 1, 2, 3, 4].map((k) => (
              <motion.span key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1 * k, type: 'spring' }}>
                <Icon name="star" size={20} color="#FF7A00" />
              </motion.span>
            ))}
          </div>
          <div className="ph-leaves">
            <Icon name="leaf" size={18} color="#22D31B" /> +50 Folhas
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <motion.i key={k} initial={{ y: 0, opacity: 1, scale: 0.5 }} animate={{ y: -70 - k * 8, x: (k - 2.5) * 18, opacity: 0, scale: 1.2 }} transition={{ duration: 1.4, delay: 0.1 * k }} />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FlowSection({ theme }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % 5), 3200);
    return () => clearInterval(t);
  }, []);
  const active = step <= 1 ? 0 : step <= 3 ? 1 : 2;
  const items = [
    { icon: 'search',    title: 'Busque',   body: 'Descubra o serviço ideal na sua região em poucos segundos.', color: '#FF7A00' },
    { icon: 'clipboard', title: 'Contrate', body: 'Compare profissionais, veja avaliações e confirme em instantes.', color: '#FFB347' },
    { icon: 'star',      title: 'Avalie',   body: 'Finalize o serviço e ganhe pontos para descontos futuros.', color: '#22D31B' },
  ];
  return (
    <section className="sec-flow" style={{ background: theme.bgAlt }}>
      <div className="flow-glow a" /><div className="flow-glow b" />
      <div className="flow-grid">
        <div>
          <div className="section-label">fluxo simples</div>
          <h2 className="display" style={{ fontWeight: 900, fontSize: '2.6rem', letterSpacing: '-0.03em', marginBottom: 12, lineHeight: 1.1 }}>
            Do pedido ao serviço pronto em <span className="neon-green">3 passos</span>
          </h2>
          <p style={{ color: theme.textMuted, marginBottom: 36 }}>Tudo pensado para ser rápido, simples e confiável. Olha o celular ao lado acontecendo ao vivo.</p>

          <div className="timeline">
            <div className="tl-line"><div className="tl-fill" style={{ height: `${active * 50}%` }} /></div>
            {items.map((it, i) => (
              <div key={it.title} className={`tl-item ${i === active ? 'on' : ''} ${i < active ? 'done' : ''}`} style={{ '--c': it.color }}>
                <span className="tl-dot"><Icon name={i < active ? 'check' : it.icon} size={18} color={i <= active ? '#fff' : it.color} strokeWidth={i < active ? 3 : 1.8} /></span>
                <div>
                  <h3>{it.title}</h3>
                  <p>{it.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="phone-wrap">
          <div className="phone-ring" />
          <div className="phone">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="ph-head">
                <span><b style={{ color: '#FF7A00' }}>Movi</b><b style={{ color: '#22D31B' }}>Pay</b></span>
                <span className="live-dot" />
              </div>
              <div className="ph-body"><PhoneScreen step={step} /></div>
              <div className="ph-dots">{[0, 1, 2, 3, 4].map((k) => <i key={k} className={k === step ? 'on' : ''} />)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   DEPOIMENTOS: CARROSSEL 3D com moldura neon, autoplay e setas
   ═══════════════════════════════════════════════════════════════════════ */

function TestimonialsSection({ theme }) {
  const n = TESTIMONIALS.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (dir) => setActive((a) => (a + dir + n) % n);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((a) => (a + 1) % n), 6000);
    return () => clearInterval(t);
  }, [paused, active, n]);

  const half = Math.floor(n / 2);

  return (
    <section id="depoimentos" className="sec-test" style={{ background: theme.bg }}>
      <Fireflies count={12} />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 2 }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div className="section-label" style={{ margin: '0 auto 16px' }}>Depoimentos</div>
          <h2 className="display" style={{ fontWeight: 900, fontSize: '2.6rem', letterSpacing: '-0.03em' }}>
            O que dizem nossos <span className="neon-green">usuários</span>
          </h2>
        </div>

        <div className="stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {TESTIMONIALS.map((t, i) => {
            const offset = ((i - active + n + half) % n) - half; // 0 centro, 1 direita, -1 esquerda
            const visible = Math.abs(offset) <= 1;
            const x = offset === 0 ? '0%' : offset === 1 ? '68%' : offset === -1 ? '-68%' : offset > 0 ? '130%' : '-130%';
            return (
              <motion.div
                key={t.name}
                className={`t-card ${offset === 0 ? 'center' : ''}`}
                animate={{
                  x,
                  scale: offset === 0 ? 1 : 0.8,
                  opacity: offset === 0 ? 1 : visible ? 0.4 : 0,
                  rotateY: offset === 0 ? 0 : offset > 0 ? -22 : 22,
                }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                style={{ zIndex: offset === 0 ? 3 : 1, background: theme.cardBg, color: theme.text, pointerEvents: visible ? 'auto' : 'none' }}
                onClick={() => visible && setActive(i)}
                aria-hidden={offset !== 0}
              >
                {offset === 0 && <span className="t-frame" />}
                <div style={{ display: 'flex', gap: 3, marginBottom: 16 }}>
                  {[0, 1, 2, 3, 4].map((j) => (
                    <span key={j} className="twinkle" style={{ animationDelay: `${j * 0.25}s`, display: 'flex' }}>
                      <Icon name="star" size={18} color="#FF7A00" />
                    </span>
                  ))}
                </div>
                <p style={{ fontSize: '1.02rem', lineHeight: 1.7, color: theme.textMuted, marginBottom: 24 }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="t-av">{t.avatar}</div>
                  <div>
                    <p style={{ fontWeight: 800, fontSize: '0.95rem', margin: 0 }}>{t.name}</p>
                    <p style={{ fontSize: '0.78rem', color: theme.textMuted, margin: '2px 0 0' }}>{t.role}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="t-nav">
          <button type="button" className="t-arrow" onClick={() => go(-1)} aria-label="Depoimento anterior">
            <Icon name="chevronLeft" size={22} color="#FF7A00" strokeWidth={2.4} />
          </button>
          <button type="button" className="t-arrow" onClick={() => go(1)} aria-label="Próximo depoimento">
            <Icon name="chevronRight" size={22} color="#FF7A00" strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   CTA FINAL: tela cheia, chão de grade em movimento, órbita de serviços
   em volta do logo e formigas marchando de ponta a ponta
   ═══════════════════════════════════════════════════════════════════════ */

function CtaSection() {
  return (
    <section className="sec-cta2">
      <div className="cta-aurora a" /><div className="cta-aurora b" /><div className="cta-aurora c" />
      <Fireflies count={26} />

      <div className="cta-content">
        <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
          <div className="cta-pill"><span className="live-dot" /> Cadastro grátis · leva menos de 1 minuto</div>

          <h2 className="display cta-title">
            Pronto para <span className="cta-shimmer">começar?</span>
          </h2>
          <p className="cta-sub">
            Junte-se a quem já simplificou a vida com o MoviPay. Grátis, rápido e seguro.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
            <Link href="/register" className="btn-primary" style={{ fontSize: '1.1rem', padding: '18px 40px' }}>
              Criar minha conta grátis
              <Icon name="arrowRight" size={18} className="arrow-icon" />
            </Link>
            <Link href="/login" className="btn-outline-dark" style={{ fontSize: '1.1rem', padding: '16px 38px' }}>Já tenho conta</Link>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 36, flexWrap: 'wrap' }}>
            {[
              { icon: 'lock', label: 'Pagamento seguro' },
              { icon: 'clock', label: 'Resposta em 15min' },
              { icon: 'star', label: '4.9 de avaliação' },
            ].map((b, i) => (
              <span key={i} style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.72)', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <Icon name={b.icon} size={15} color="#22D31B" />
                {b.label}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   PÁGINA PRINCIPAL
   ═══════════════════════════════════════════════════════════════════════ */

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { scrollY } = useScroll();
  const [navSolid, setNavSolid] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    if (!loading && user) router.push(user.mode === 'worker' ? '/worker' : '/client');
  }, [user, loading]);

  useEffect(() => {
    const unsub = scrollY.on('change', (v) => setNavSolid(v > 50));
    return unsub;
  }, [scrollY]);

  useEffect(() => {
    const t = setInterval(() => setWordIdx((i) => (i + 1) % HERO_WORDS.length), 2200);
    return () => clearInterval(t);
  }, []);

  const theme = darkMode ? {
    bg: '#0D1F0D', bgAlt: '#0A1A0A',
    text: '#FFFFFF', textMuted: '#7DAA7D',
    cardBg: '#122112', cardBorder: 'rgba(34,211,27,0.12)', cardBorderHover: 'rgba(255,122,0,0.3)',
    navBg: 'rgba(13,31,13,0.92)', navBorder: 'rgba(34,211,27,0.15)',
    navLinkColor: 'rgba(255,255,255,0.75)', navLinkHoverBg: 'rgba(255,255,255,0.08)',
    glowOrange: 'rgba(255,122,0,0.12)', glowGreen: 'rgba(34,211,27,0.1)',
    footerBg: '#060F06', footerBorder: 'rgba(34,211,27,0.1)', footerMuted: '#4A6A4A',
    categoryBg: '#122112', categoryBorder: 'rgba(34,211,27,0.1)',
    toggleBg: '#182A18', toggleBorder: 'rgba(34,211,27,0.3)', toggleIcon: '#FFB347',
    outlineBorder: 'rgba(255,255,255,0.25)', outlineText: '#FFFFFF',
    dividerA: '#0A1A0A', dividerB: '#0D1F0D',
    chipBg: 'rgba(18,33,18,0.92)', chipText: '#FFFFFF', gridLine: 'rgba(34,211,27,0.07)',
  } : {
    bg: '#FFFFFF', bgAlt: '#F5FBF6',
    text: '#12261B', textMuted: '#4F6A5A',
    cardBg: '#FFFFFF', cardBorder: 'rgba(34,211,27,0.25)', cardBorderHover: 'rgba(255,122,0,0.45)',
    navBg: 'rgba(255,255,255,0.88)', navBorder: 'rgba(34,211,27,0.2)',
    navLinkColor: 'rgba(18,38,27,0.75)', navLinkHoverBg: 'rgba(34,211,27,0.1)',
    glowOrange: 'rgba(255,122,0,0.10)', glowGreen: 'rgba(34,211,27,0.12)',
    footerBg: '#F1F8F2', footerBorder: 'rgba(34,211,27,0.18)', footerMuted: '#6B8577',
    categoryBg: '#FFFFFF', categoryBorder: 'rgba(34,211,27,0.22)',
    toggleBg: '#FFFFFF', toggleBorder: 'rgba(34,211,27,0.35)', toggleIcon: '#FF7A00',
    outlineBorder: 'rgba(18,38,27,0.2)', outlineText: '#12261B',
    dividerA: '#F5FBF6', dividerB: '#FFFFFF',
    chipBg: 'rgba(255,255,255,0.94)', chipText: '#12261B', gridLine: 'rgba(34,211,27,0.10)',
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.bg, transition: 'background 0.4s' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}>
        <img src="/img/logo.png" alt="MoviPay" style={{ width: 200, height: 200, borderRadius: '50%' }} />
      </motion.div>
    </div>
  );

  return (
    <LeafProvider count={40}>
      <div style={{ '--bg': theme.bg, '--card': theme.cardBg, '--text': theme.text, '--muted': theme.textMuted, '--chip-bg': theme.chipBg, '--chip-text': theme.chipText, '--grid': theme.gridLine, '--cborder': theme.cardBorder, minHeight: '100vh', overflowX: 'hidden', background: theme.bg, color: theme.text, fontFamily: 'Inter, sans-serif', transition: 'background 0.4s ease, color 0.4s ease', position: 'relative' }}>

        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Fraunces:opsz,wght@9..144,700;9..144,900&family=IBM+Plex+Mono:wght@500;600;700&display=swap');

          * { box-sizing: border-box; }
          html { scroll-behavior: smooth; }
          .display { font-family: 'Fraunces', Georgia, serif; }

          /* ---------- utilidades ---------- */
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
          @keyframes bounce-down { 0%,100% { transform: translateY(0); opacity: .5; } 50% { transform: translateY(8px); opacity: 1; } }
          @keyframes blink { 50% { opacity: 0; } }
          @keyframes pulseDot { 0%,100% { box-shadow: 0 0 0 0 rgba(34,211,27,.7); } 50% { box-shadow: 0 0 0 6px rgba(34,211,27,0); } }
          @keyframes legSwing { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
          @keyframes antBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
          @keyframes dashMove { to { stroke-dashoffset: -40; } }
          @keyframes twinkle { 0%,100% { transform: scale(1); filter: drop-shadow(0 0 0 #FF7A00); } 50% { transform: scale(1.3); filter: drop-shadow(0 0 6px #FF7A00); } }
          @keyframes flicker { 0%,19%,22%,62%,64%,100% { opacity: 1; text-shadow: 0 0 10px #FF7A00, 0 0 30px #FF7A00, 0 0 60px rgba(255,122,0,.6); } 20%,21%,63% { opacity: .55; text-shadow: none; } }
          .floating { animation: float 4s ease-in-out infinite; }
          .scroll-hint { animation: bounce-down 2s ease-in-out infinite; }
          .live-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #22D31B; flex-shrink: 0; animation: pulseDot 1.6s infinite; }
          .twinkle { animation: twinkle 2.4s ease-in-out infinite; }
          .flicker { animation: flicker 4s linear infinite; }
          .ant-walk .leg { transform-box: fill-box; transform-origin: 50% 0; animation: legSwing .42s ease-in-out infinite alternate; }
          .ant-walk .leg.l2 { animation-delay: -.21s; }
          .ant-walk .leg.l3 { animation-delay: -.1s; }
          .road-dash { stroke-dasharray: 6 14; animation: dashMove 1.4s linear infinite; }
          .neon-orange { color: #FF7A00; text-shadow: 0 0 14px rgba(255,122,0,.55); }
          .neon-green { color: #22D31B; text-shadow: 0 0 14px rgba(34,211,27,.5); }

          .btn-primary {
            position: relative; overflow: hidden; background: linear-gradient(135deg, #FF7A00, #FF9A33); color: #fff;
            font-weight: 800; border-radius: 16px; padding: 16px 36px; font-size: 1rem; border: none; cursor: pointer;
            transition: transform .2s, box-shadow .2s; box-shadow: 0 8px 32px rgba(255,122,0,.35);
            display: inline-flex; align-items: center; gap: 8px; text-decoration: none;
          }
          .btn-primary::before { content: ''; position: absolute; top: 0; left: -75%; width: 50%; height: 100%; background: linear-gradient(120deg, transparent, rgba(255,255,255,.45), transparent); transform: skewX(-20deg); transition: left .6s ease; }
          .btn-primary:hover::before { left: 130%; }
          .btn-primary:hover { transform: translateY(-3px) scale(1.02); box-shadow: 0 16px 40px rgba(255,122,0,.5); }
          .btn-primary:hover .arrow-icon { transform: translateX(4px); }
          .arrow-icon { transition: transform .25s; }
          .btn-outline { background: transparent; color: ${theme.outlineText}; font-weight: 700; border-radius: 16px; padding: 14px 34px; font-size: 1rem; border: 2px solid ${theme.outlineBorder}; cursor: pointer; transition: all .2s; display: inline-block; text-decoration: none; }
          .btn-outline:hover { border-color: #FF7A00; background: rgba(255,122,0,.08); color: #FF7A00; transform: translateY(-2px); }
          .btn-outline-dark { background: transparent; color: #fff; font-weight: 700; border-radius: 16px; padding: 14px 34px; font-size: 1rem; border: 2px solid rgba(255,255,255,.3); transition: all .2s; display: inline-block; text-decoration: none; }
          .btn-outline-dark:hover { border-color: #22D31B; color: #22D31B; box-shadow: 0 0 24px rgba(34,211,27,.35); transform: translateY(-2px); }

          .section-label { display: inline-flex; align-items: center; gap: 8px; background: rgba(255,122,0,.12); border: 1px solid rgba(255,122,0,.25); color: #FF7A00; font-size: .8rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; padding: 6px 16px; border-radius: 999px; margin-bottom: 20px; }
          .gradient-text { background: linear-gradient(135deg, #FF7A00, #FFB347, #22D31B); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

          .nav-link { color: ${theme.navLinkColor}; font-weight: 600; font-size: .9rem; text-decoration: none; padding: 8px 16px; border-radius: 10px; transition: all .2s; }
          .nav-link:hover { color: #FF7A00; background: ${theme.navLinkHoverBg}; }
          .theme-toggle { width: 42px; height: 42px; border-radius: 50%; background: ${theme.toggleBg}; border: 1px solid ${theme.toggleBorder}; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .4s, border-color .4s, transform .2s; }
          .theme-toggle:hover { transform: scale(1.08) rotate(-8deg); }
          .nav-led { position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; overflow: hidden; }
          .nav-led::after { content: ''; position: absolute; top: 0; left: -30%; width: 30%; height: 100%; background: linear-gradient(90deg, transparent, #FF7A00, #22D31B, transparent); animation: navScan 3s linear infinite; }
          @keyframes navScan { to { left: 100%; } }

          /* ---------- HERO: radar ---------- */
          .hero-pill { display: inline-flex; align-items: center; gap: 10px; padding: 8px 16px; border-radius: 999px; border: 1px solid rgba(34,211,27,.35); background: rgba(34,211,27,.08); font-weight: 700; font-size: .85rem; margin-bottom: 36px; }
          .hero-pill b { color: #FF7A00; min-width: 94px; display: inline-block; }

          .radar-wrap { position: relative; width: min(100%, 560px); aspect-ratio: 1; margin: 0 auto; }
          .radar-map { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: var(--bg); isolation: isolate; z-index: 1; box-shadow: 0 0 0 1px rgba(255,122,0,.28), 0 24px 70px rgba(0,0,0,.14); }
          .radar-map .leaflet-container { background: #f8faf7; font-family: Inter, sans-serif; width: 100%; height: 100%; }
          .radar-map .leaflet-tile-pane { opacity: 0.78 !important; visibility: visible !important; }
          .radar-map .leaflet-tile { visibility: visible !important; filter: grayscale(0.8) saturate(0.45) contrast(0.78) brightness(1.16); }
          .radar-map .leaflet-map-pane { z-index: 1; }
          .radar-map-error { position: absolute; z-index: 680; left: 12%; right: 12%; top: 48%; padding: 10px; border-radius: 10px; background: rgba(255,255,255,.94); color: #17241A; font-size: 12px; text-align: center; }
          .radar-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 650; pointer-events: none; }
          .radar-badge { position: absolute; top: 8%; left: 50%; transform: translateX(-50%); z-index: 700; display: flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; font: 700 .66rem/1 'IBM Plex Mono', monospace; letter-spacing: .06em; text-transform: uppercase; color: #fff; background: rgba(6,15,6,.78); border: 1px solid rgba(34,211,27,.45); backdrop-filter: blur(6px); white-space: nowrap; }
          .radar-locate { position: absolute; bottom: 8%; left: 50%; transform: translateX(-50%); z-index: 700; display: inline-flex; align-items: center; gap: 6px; padding: 9px 16px; border-radius: 999px; border: none; cursor: pointer; color: #fff; font-weight: 800; font-size: .74rem; background: linear-gradient(135deg, #FF7A00, #FF9A33); box-shadow: 0 6px 22px rgba(255,122,0,.45); white-space: nowrap; transition: transform .2s; }
          .radar-locate:hover { transform: translateX(-50%) scale(1.06); }
          .radar-locate:disabled { opacity: .7; cursor: progress; }
          .radar-credit { position: absolute; left: 0; right: 0; bottom: -26px; text-align: center; font-size: .66rem; color: var(--muted); opacity: .75; margin: 0; }

          .chip-led { position: absolute; display: flex; align-items: center; gap: 10px; min-width: 160px; padding: 10px 14px; border-radius: 12px; z-index: 5; background: rgba(255,255,255,.92); border: 1px solid rgba(23,36,26,.09); box-shadow: 0 8px 32px rgba(0,0,0,.10); backdrop-filter: blur(6px); }
          .chip-ico { width: 34px; height: 34px; border-radius: 8px; background: rgba(255,122,0,.094); display: flex; align-items: center; justify-content: center; }

          /* ---------- CATEGORIAS (layout original) ---------- */
          .category-card { background: ${theme.categoryBg}; border: 1px solid ${theme.categoryBorder}; border-radius: 16px; padding: 20px 12px; display: flex; flex-direction: column; align-items: center; gap: 10px; text-decoration: none; transition: all .25s; cursor: pointer; color: ${theme.textMuted}; }
          .category-card:hover { background: rgba(255,122,0,.08); border-color: rgba(255,122,0,.4); transform: translateY(-5px) scale(1.04); box-shadow: 0 12px 40px rgba(255,122,0,.15); color: #FF7A00; }
          .category-card:hover .cat-icon { transform: scale(1.2) rotate(-6deg); }
          .cat-icon { transition: transform .25s; display: flex; }
          @keyframes marquee { to { transform: translateX(-50%); } }

          /* ---------- FAIXA DE NÚMEROS: largura total, discreta ---------- */
          .sec-band { position: relative; width: 100%; overflow: hidden; border-top: 1px solid var(--cborder); border-bottom: 1px solid var(--cborder); background-image: radial-gradient(rgba(255,122,0,.14) 1px, transparent 1.4px); background-size: 16px 16px; transition: background .4s; }
          .sec-band::before { content: ''; position: absolute; top: 0; bottom: 0; left: -40%; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,122,0,.08), rgba(34,211,27,.08), transparent); animation: bandSweep 9s linear infinite; pointer-events: none; }
          @keyframes bandSweep { to { left: 100%; } }
          .band-ticker { position: relative; display: flex; align-items: center; gap: 16px; padding: 10px 24px; background: rgba(255,122,0,.07); border-bottom: 1px solid var(--cborder); }
          .band-live { display: flex; align-items: center; gap: 8px; font: 700 .68rem 'IBM Plex Mono', monospace; letter-spacing: .14em; color: var(--muted); flex-shrink: 0; }
          .ticker { overflow: hidden; flex: 1; mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); }
          .ticker-track { display: flex; width: max-content; animation: marquee 55s linear infinite; font: 600 .72rem 'IBM Plex Mono', monospace; letter-spacing: .1em; color: var(--muted); white-space: nowrap; }
          .ticker-track span { padding-right: 6px; }
          .ticker-track i { font-style: normal; color: #22D31B; margin: 0 12px; font-size: .6rem; }
          .band-stats { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); }
          .band-cell { position: relative; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 40px 16px; border-right: 1px solid var(--cborder); transition: background .3s; }
          .band-cell:last-child { border-right: none; }
          .band-cell:hover { background: rgba(255,122,0,.05); }
          .band-cell::after { content: ''; position: absolute; left: 12%; right: 12%; bottom: 0; height: 2px; background: linear-gradient(90deg, transparent, #FF7A00, #22D31B, transparent); transform: scaleX(0); transition: transform .4s; }
          .band-cell:hover::after { transform: scaleX(1); }
          .band-ico { flex-shrink: 0; width: 54px; height: 54px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--card); border: 1px solid var(--cborder); animation: bandIco 4s ease-in-out infinite; }
          @keyframes bandIco { 0%,100% { box-shadow: 0 0 0 4px rgba(255,122,0,.05); } 50% { box-shadow: 0 0 0 10px rgba(255,122,0,.09); } }
          .band-num { margin: 0; font-family: 'Fraunces', Georgia, serif; font-weight: 900; font-size: 2.6rem; line-height: 1; letter-spacing: -.02em; background: linear-gradient(135deg, #FF7A00, #FFB347 55%, #22D31B); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
          .band-label { margin: 8px 0 0; font: 600 .7rem 'IBM Plex Mono', monospace; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }

          /* ---------- FORMIGA ANDANDO (perninhas, corpinho, antenas, piscadinha) ---------- */
          .walking-ant { overflow: visible; }
          .walking-ant.flip { transform: scaleX(-1); }
          @keyframes wLegA { 0%,100% { transform: rotate(-26deg); } 50% { transform: rotate(26deg); } }
          @keyframes wLegB { 0%,100% { transform: rotate(26deg); } 50% { transform: rotate(-26deg); } }
          @keyframes wKneeA { 0%,100% { transform: rotate(18deg); } 50% { transform: rotate(-24deg); } }
          @keyframes wKneeB { 0%,100% { transform: rotate(-24deg); } 50% { transform: rotate(18deg); } }
          .w-hip.w-A { animation: wLegA var(--step, .5s) ease-in-out infinite; }
          .w-hip.w-B { animation: wLegB var(--step, .5s) ease-in-out infinite; }
          .w-knee.w-kA { animation: wKneeA var(--step, .5s) ease-in-out infinite; }
          .w-knee.w-kB { animation: wKneeB var(--step, .5s) ease-in-out infinite; }
          @keyframes wBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-1.8px); } }
          .w-body { animation: wBob calc(var(--step, .5s) / 2) ease-in-out infinite; }
          @keyframes wAbd { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
          .w-abd { animation: wAbd var(--step, .5s) ease-in-out infinite; }
          @keyframes wLeaf { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
          .w-leaf { animation: wLeaf calc(var(--step, .5s) * 2) ease-in-out infinite; }
          @keyframes wAnt { from { transform: rotate(-9deg); } to { transform: rotate(9deg); } }
          .w-ant1 { animation: wAnt 1.1s ease-in-out infinite alternate; }
          .w-ant2 { animation: wAnt 1.3s ease-in-out infinite alternate-reverse; }
          @keyframes wBlink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
          .w-eye { animation: wBlink 4.5s infinite; }

          /* ---------- RECURSOS: circuito ---------- */
          .sec-circuit { position: relative; padding: 96px 0; overflow: hidden; transition: background .4s; }
          .circuit-bg { position: absolute; inset: 0; opacity: .8; background-image: radial-gradient(circle at 1px 1px, var(--grid) 1.5px, transparent 0); background-size: 26px 26px; }
          .circuit { position: relative; display: grid; grid-template-columns: 30% 40% 30%; height: 520px; }
          .circuit-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; }
          .trace-base { fill: none; stroke: rgba(255,122,0,.2); stroke-width: 2; }
          .trace-flow { fill: none; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 8 14; animation: dashMove 1.1s linear infinite; filter: drop-shadow(0 0 4px rgba(255,122,0,.8)); }
          .trace-flow.rev { animation-direction: reverse; }
          .c-col { position: relative; z-index: 2; display: flex; flex-direction: column; justify-content: space-between; }
          .c-node { display: flex; align-items: center; gap: 14px; min-height: 120px; padding: 16px 18px; border-radius: 22px; background: var(--card); border: 1px solid var(--cborder); transition: transform .25s, box-shadow .25s, border-color .25s; }
          .c-node.right { flex-direction: row; }
          .c-node:hover { transform: scale(1.04); border-color: rgba(255,122,0,.5); box-shadow: 0 0 34px rgba(255,122,0,.3); }
          .c-node h3 { font-weight: 800; font-size: .98rem; margin: 0 0 4px; }
          .c-node p { font-size: .82rem; line-height: 1.55; color: var(--muted); margin: 0; }
          .c-ico { flex-shrink: 0; width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(255,122,0,.1); border: 2px solid #FF7A00; animation: icoGlow 2.8s ease-in-out infinite; }
          @keyframes icoGlow { 0%,100% { box-shadow: 0 0 0 0 rgba(255,122,0,.55); } 50% { box-shadow: 0 0 20px 4px rgba(255,122,0,.45); } }
          .c-hub-wrap { position: relative; z-index: 2; display: flex; align-items: center; justify-content: center; }
          .c-hub { position: relative; width: 140px; height: 140px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--card); border: 3px solid #FF7A00; box-shadow: 0 0 40px rgba(255,122,0,.55), inset 0 0 24px rgba(255,122,0,.2); }
          .c-hub img { width: 88px; height: 88px; object-fit: contain; animation: float 4s ease-in-out infinite; }
          .hub-wave { position: absolute; inset: 0; border-radius: 50%; border: 2px solid #22D31B; animation: hubWave 3s ease-out infinite; }
          @keyframes hubWave { 0% { transform: scale(1); opacity: .8; } 100% { transform: scale(2.3); opacity: 0; } }

          /* ---------- COMO FUNCIONA: pista grande ---------- */
          .sec-road { position: relative; padding: 96px 0 104px; overflow: hidden; transition: background .4s; }
          .road { position: relative; max-width: 1280px; margin: 0 auto; }
          .station { position: absolute; top: 50%; transform: translate(-50%, -50%); z-index: 2; }
          .station-bubble { width: 92px; height: 92px; border-radius: 28px; display: flex; align-items: center; justify-content: center; background: var(--card); border: 2px solid var(--c); box-shadow: 0 6px 24px rgba(0,0,0,.12); transition: transform .5s cubic-bezier(.3,1.7,.5,1), box-shadow .5s; }
          .station-bubble.lit { transform: scale(1.18) rotate(-5deg); box-shadow: 0 0 44px 8px var(--c); animation: stationPulse 2.4s ease-in-out infinite; }
          @keyframes stationPulse { 0%,100% { box-shadow: 0 0 26px 2px var(--c); } 50% { box-shadow: 0 0 52px 10px var(--c); } }
          .road-text { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; margin: 44px auto 0; max-width: 1000px; }
          .road-num { font: 800 .8rem 'IBM Plex Mono', monospace; letter-spacing: .12em; transition: text-shadow .4s; }
          .road-step.lit .road-num { text-shadow: 0 0 14px currentColor; }

          /* ---------- FLUXO: celular ---------- */
          .sec-flow { position: relative; padding: 96px 24px; overflow: hidden; transition: background .4s; }
          .flow-glow { position: absolute; width: 360px; height: 360px; border-radius: 50%; pointer-events: none; }
          .flow-glow.a { top: 8%; left: 4%; background: radial-gradient(circle, ${theme.glowOrange}, transparent 70%); }
          .flow-glow.b { bottom: 4%; right: 6%; background: radial-gradient(circle, ${theme.glowGreen}, transparent 70%); }
          .flow-grid { position: relative; z-index: 2; max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1.1fr .9fr; gap: 56px; align-items: center; }
          .timeline { position: relative; display: flex; flex-direction: column; gap: 30px; padding-left: 4px; }
          .tl-line { position: absolute; left: 25px; top: 24px; bottom: 24px; width: 3px; background: rgba(120,120,120,.2); border-radius: 2px; }
          .tl-fill { width: 100%; background: linear-gradient(#FF7A00, #22D31B); box-shadow: 0 0 12px #FF7A00; border-radius: 2px; transition: height .8s ease; }
          .tl-item { position: relative; display: flex; gap: 18px; align-items: flex-start; opacity: .55; transition: opacity .4s; }
          .tl-item.on, .tl-item.done { opacity: 1; }
          .tl-item h3 { margin: 4px 0 4px; font-weight: 800; font-size: 1.1rem; }
          .tl-item p { margin: 0; font-size: .88rem; color: var(--muted); line-height: 1.6; }
          .tl-dot { flex-shrink: 0; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--card); border: 2px solid var(--c); transition: all .4s; z-index: 1; }
          .tl-item.on .tl-dot, .tl-item.done .tl-dot { background: var(--c); box-shadow: 0 0 24px var(--c); }
          .phone-wrap { position: relative; width: 290px; margin: 0 auto; }
          .phone-ring { position: absolute; inset: -6px; border-radius: 48px; overflow: hidden; box-shadow: 0 0 40px rgba(255,122,0,.4); }
          .phone-ring::before { content: ''; position: absolute; left: 50%; top: 50%; width: 900px; height: 900px; margin: -450px 0 0 -450px; background: conic-gradient(from 0deg, #FF7A00, #22D31B, #FFB347, #FF7A00); animation: spin 6s linear infinite; }
          .phone-wrap::before { content: ''; position: absolute; inset: -26px; border-radius: 60px; background: radial-gradient(circle, rgba(255,122,0,.3), transparent 70%); filter: blur(22px); }
          .phone { position: relative; border-radius: 42px; padding: 10px; background: #0b130b; aspect-ratio: 9 / 18.4; }
          .phone-notch { position: absolute; top: 14px; left: 50%; transform: translateX(-50%); width: 76px; height: 20px; border-radius: 12px; background: #000; z-index: 3; }
          .phone-screen { height: 100%; border-radius: 34px; background: var(--card); overflow: hidden; display: flex; flex-direction: column; padding: 44px 16px 14px; }
          .ph-head { display: flex; justify-content: space-between; align-items: center; font-size: .95rem; margin-bottom: 14px; }
          .ph-body { flex: 1; position: relative; }
          .ph-search { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(255,122,0,.4); background: rgba(255,122,0,.06); font: 600 .78rem 'IBM Plex Mono', monospace; margin-bottom: 12px; }
          .typing { display: inline-block; overflow: hidden; white-space: nowrap; width: 0; border-right: 2px solid #FF7A00; animation: typing 1.1s steps(17) .1s forwards, blink .7s step-end infinite; }
          @keyframes typing { to { width: 17ch; } }
          .ph-row { display: flex; align-items: center; gap: 8px; padding: 9px 10px; border-radius: 10px; margin-bottom: 8px; background: rgba(34,211,27,.07); font-size: .78rem; font-weight: 600; }
          .ph-km { margin-left: auto; font: 600 .68rem 'IBM Plex Mono', monospace; color: #22D31B; }
          .ph-av { width: 26px; height: 26px; border-radius: 50%; background: linear-gradient(135deg, #FF7A00, #22D31B); color: #fff; font-weight: 800; font-size: .72rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
          .ph-av.big { width: 58px; height: 58px; font-size: 1.4rem; margin-bottom: 8px; box-shadow: 0 0 24px rgba(255,122,0,.5); }
          .ph-pro { display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 8px; }
          .ph-pro small { color: var(--muted); font-size: .72rem; }
          .ph-price { font: 700 1.3rem 'IBM Plex Mono', monospace; color: #22D31B; margin: 4px 0 10px; }
          .ph-btn { border: none; border-radius: 12px; padding: 10px 26px; font-weight: 800; font-size: .8rem; color: #fff; background: linear-gradient(135deg, #FF7A00, #FF9A33); animation: btnPulse 1.4s ease-in-out infinite; }
          @keyframes btnPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(255,122,0,.6); } 50% { box-shadow: 0 0 0 10px rgba(255,122,0,0); } }
          .ph-ok { width: 52px; height: 52px; border-radius: 50%; background: #22D31B; display: flex; align-items: center; justify-content: center; margin: 4px auto 10px; box-shadow: 0 0 28px #22D31B; }
          .ph-title { text-align: center; font-weight: 800; font-size: .95rem; margin: 0 0 12px; }
          .ph-bubble { max-width: 80%; padding: 8px 12px; border-radius: 14px 14px 14px 4px; background: rgba(255,122,0,.12); font-size: .74rem; margin-bottom: 8px; }
          .ph-bubble.me { margin-left: auto; border-radius: 14px 14px 4px 14px; background: rgba(34,211,27,.15); }
          .ph-leaves { position: relative; display: flex; align-items: center; justify-content: center; gap: 6px; font: 700 1rem 'IBM Plex Mono', monospace; color: #22D31B; margin-top: 18px; }
          .ph-leaves i { position: absolute; width: 10px; height: 14px; border-radius: 80% 0 80% 0; background: #22D31B; top: 4px; }
          .ph-dots { display: flex; justify-content: center; gap: 6px; padding-top: 8px; }
          .ph-dots i { width: 6px; height: 6px; border-radius: 50%; background: rgba(120,120,120,.35); transition: all .3s; }
          .ph-dots i.on { width: 20px; border-radius: 4px; background: #FF7A00; box-shadow: 0 0 10px #FF7A00; }

          /* ---------- DEPOIMENTOS ---------- */
          .sec-test { position: relative; padding: 96px 0 104px; overflow: hidden; transition: background .4s; }
          .stage { position: relative; height: 340px; perspective: 1100px; max-width: 900px; margin: 0 auto; }
          .t-card { position: absolute; top: 0; left: 0; right: 0; margin: 0 auto; width: min(400px, 86vw); min-height: 270px; padding: 30px; border-radius: 26px; border: 1px solid var(--cborder); cursor: pointer; }
          .t-card.center { box-shadow: 0 0 50px rgba(255,122,0,.25); }
          .t-frame { position: absolute; inset: -3px; border-radius: 29px; overflow: hidden; z-index: -1; }
          .t-frame::before { content: ''; position: absolute; left: 50%; top: 50%; width: 720px; height: 720px; margin: -360px 0 0 -360px; background: conic-gradient(from 0deg, #FF7A00, #22D31B, #FFB347, #FF7A00); animation: spin 5s linear infinite; }
          .t-card.center::after { content: ''; position: absolute; inset: 0; border-radius: 26px; background: var(--card); z-index: -1; }
          .t-av { width: 46px; height: 46px; border-radius: 50%; background: linear-gradient(135deg, #FF7A00, #22D31B); display: flex; align-items: center; justify-content: center; font-weight: 900; color: #fff; box-shadow: 0 0 18px rgba(255,122,0,.5); }
          .t-nav { display: flex; align-items: center; justify-content: center; gap: 28px; margin-top: 58px; }
          .t-arrow { width: 56px; height: 56px; border-radius: 50%; border: 2px solid rgba(255,122,0,.5); background: var(--card); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all .25s; }
          .t-arrow:hover { background: rgba(255,122,0,.12); border-color: #FF7A00; transform: scale(1.1); box-shadow: 0 0 26px rgba(255,122,0,.55); }
          .t-arrow:active { transform: scale(.94); }
          .t-arrow:focus-visible { outline: 3px solid #22D31B; outline-offset: 3px; }
          .t-count { display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 130px; }
          .t-count-num { font: 700 1.05rem 'IBM Plex Mono', monospace; color: var(--text); }
          .t-count-num i { font-style: normal; color: var(--muted); }
          .t-track { position: relative; width: 120px; height: 4px; border-radius: 3px; background: rgba(120,120,120,.25); overflow: hidden; }
          .t-prog { position: absolute; inset: 0; border-radius: 3px; background: linear-gradient(90deg, #FF7A00, #22D31B); transform-origin: left; animation: fillBar 6s linear forwards; box-shadow: 0 0 8px #FF7A00; }
          @keyframes fillBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }

          /* ---------- CTA: tela cheia ---------- */
          .sec-cta2 {
  position: relative;
  width: 100%;
  min-height: 67vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  isolation: isolate;
  padding: 50px 24px 50px;
  background: linear-gradient(180deg, rgba(16,51,26,.94) 0%, rgba(6,30,14,.90) 55%, rgba(3,15,7,.88) 100%);
}
          .cta-aurora { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; z-index: 0; }
          .cta-aurora.a { width: 55vw; height: 55vw; max-width: 760px; max-height: 760px; left: -10%; top: -20%; background: #FF7A00; opacity: .28; animation: auroraA 14s ease-in-out infinite alternate; }
          .cta-aurora.b { width: 50vw; height: 50vw; max-width: 700px; max-height: 700px; right: -8%; top: 5%; background: #22D31B; opacity: .22; animation: auroraB 17s ease-in-out infinite alternate; }
          .cta-aurora.c { width: 40vw; height: 40vw; max-width: 560px; max-height: 560px; left: 35%; bottom: -20%; background: #FFB347; opacity: .16; animation: auroraA 20s ease-in-out infinite alternate-reverse; }
          @keyframes auroraA { to { transform: translate(8vw, 6vh) scale(1.2); } }
          @keyframes auroraB { to { transform: translate(-9vw, 8vh) scale(1.15); } }
          .cta-bigtext { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); overflow: hidden; pointer-events: none; z-index: 0; }
          .cta-bigtext-track { display: flex; width: max-content; animation: marquee 60s linear infinite; font: 900 13rem/1 'Fraunces', Georgia, serif; color: transparent; -webkit-text-stroke: 1.5px rgba(255,255,255,.07); white-space: nowrap; }
          .cta-floor { position: absolute; left: -50%; right: -50%; bottom: 0; height: 50%; z-index: 0; transform: perspective(380px) rotateX(64deg); transform-origin: 50% 100%; background-image: linear-gradient(rgba(34,211,27,.5) 2px, transparent 2px), linear-gradient(90deg, rgba(255,122,0,.45) 2px, transparent 2px); background-size: 80px 80px; background-position: 0 0, 0 0; animation: floorMove 2.2s linear infinite; mask-image: linear-gradient(transparent 0%, #000 70%); -webkit-mask-image: linear-gradient(transparent 0%, #000 70%); }
          @keyframes floorMove { to { background-position: 0 80px, 0 0; } }
          .cta-content { position: relative; z-index: 2; width: 100%; max-width: 820px; text-align: center; }
          .orbit { position: relative; width: 440px; height: 440px; max-width: 100%; margin: -20px auto 6px; transform: scale(var(--os, 1)); }
          .orbit-ring { position: absolute; left: 50%; top: 50%; border-radius: 50%; border: 1px dashed rgba(255,255,255,.2); animation: spin linear infinite; }
          .orbit-item { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform: rotate(var(--a)) translateX(var(--r)) rotate(calc(-1 * var(--a))); }
          .orbit-chip { position: absolute; left: -25px; top: -25px; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(8,20,10,.88); border: 1.5px solid rgba(255,122,0,.65); box-shadow: 0 0 18px rgba(255,122,0,.5); animation: spin linear infinite; }
          .orbit-core { position: absolute; left: 50%; top: 50%; width: 128px; height: 128px; margin: -64px 0 0 -64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle, #1b3a1b, #07120a); border: 3px solid #FF7A00; box-shadow: 0 0 50px rgba(255,122,0,.6), inset 0 0 26px rgba(255,122,0,.25); }
          .orbit-core img { position: relative; z-index: 1; width: 88px; height: 88px; object-fit: contain; animation: float 4s ease-in-out infinite; }
          .orbit-pulse { position: absolute; inset: 0; border-radius: 50%; border: 2px solid #22D31B; animation: hubWave 3s ease-out infinite; }
          .cta-pill { display: inline-flex; align-items: center; gap: 10px; padding: 8px 18px; border-radius: 999px; border: 1px solid rgba(34,211,27,.4); background: rgba(34,211,27,.1); color: #fff; font: 600 .82rem Inter, sans-serif; margin-bottom: 22px; }
          .cta-title { margin: 0 0 18px; font-weight: 900; font-size: clamp(2.6rem, 8vw, 5.6rem); letter-spacing: -.04em; line-height: 1.04; color: #fff; }
          .cta-shimmer { background: linear-gradient(100deg, #FF7A00 0%, #FFD08A 25%, #22D31B 50%, #FFD08A 75%, #FF7A00 100%); background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: shimmer 5s linear infinite; filter: drop-shadow(0 0 18px rgba(255,122,0,.5)); }
          @keyframes shimmer { to { background-position: -250% 0; } }
          .cta-sub { color: rgba(255,255,255,.75); font-size: 1.15rem; margin: 0 auto 38px; line-height: 1.65; max-width: 560px; }
          .cta-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 70px; z-index: 3; background: repeating-linear-gradient(90deg, #14301a 0 18px, #0f2615 18px 36px); border-top: 3px solid #22D31B; box-shadow: 0 -8px 40px rgba(34,211,27,.35); }
          .cta-ground::before { content: ''; position: absolute; left: 0; right: 0; top: -3px; height: 3px; background: repeating-linear-gradient(90deg, #22D31B 0 20px, #FFB347 20px 28px, transparent 28px 48px); animation: groundLed 1.2s linear infinite; filter: drop-shadow(0 0 6px #22D31B); }
          @keyframes groundLed { to { background-position: 48px 0; } }
          .march { position: absolute; bottom: 66px; left: 0; animation: march linear infinite; will-change: transform; }
          .march.rev { animation-name: marchRev; }
          @keyframes march { from { transform: translateX(-180px); } to { transform: translateX(calc(100vw + 180px)); } }
          @keyframes marchRev { from { transform: translateX(calc(100vw + 180px)); } to { transform: translateX(-180px); } }

          @media (max-width: 900px) {
            .circuit { display: flex; flex-direction: column; height: auto; gap: 18px; }
            .circuit-svg { display: none; }
            .c-col { gap: 18px; }
            .c-hub-wrap { order: -1; margin-bottom: 8px; }
            .flow-grid { grid-template-columns: 1fr; gap: 64px; }
            .road-text { grid-template-columns: 1fr; }
            .band-stats { grid-template-columns: repeat(2, 1fr); }
            .band-cell:nth-child(2) { border-right: none; }
            .band-cell { border-bottom: 1px solid var(--cborder); }
            .grid-8 { grid-template-columns: repeat(4, 1fr) !important; }
          }
          @media (max-width: 768px) {
            .hero-title { font-size: 2.6rem !important; }
            .hide-mobile { display: none !important; }
            .hero-grid { grid-template-columns: 1fr !important; }
            .accessibility-menu { width: 280px !important; right: 10px !important; top: 80px !important; }
            .stick-ant-container { bottom: 12px !important; right: 12px !important; width: 52px !important; height: 52px !important; }
            .chip-led { display: none !important; }
            .band-num { font-size: 2rem; }
            .band-cell { gap: 12px; padding: 26px 10px; }
            .cta-bigtext-track { font-size: 7rem; }
            .orbit { --os: .78; margin: -50px auto -30px; }
            .sec-cta2 { padding: 90px 20px 82px; }
            .station-bubble { width: 56px; height: 56px; border-radius: 18px; }
            .stage { height: 400px; }
          }
          @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
          }
        `}</style>

        <FallingLeaves count={40} speed={0.5} />
        <ScrollAnt />

        <StickFigureAnt isOpen={accessibilityOpen} onClick={() => setAccessibilityOpen((p) => !p)} darkMode={darkMode} />
        <AccessibilityMenu isOpen={accessibilityOpen} onClose={() => setAccessibilityOpen(false)} theme={theme} />

        {/* ── NAVBAR ── */}
        <nav style={{ position: 'sticky', top: 0, zIndex: 100, borderBottom: navSolid ? `1px solid ${theme.navBorder}` : '1px solid transparent', background: navSolid ? theme.navBg : 'transparent', backdropFilter: navSolid ? 'blur(10px)' : 'none', transition: 'all 0.35s' }}>
          {navSolid && <div className="nav-led" />}
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <motion.img src="/img/logo.png" alt="MoviPay" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', display: 'block' }} whileHover={{ scale: 1.1, rotate: 6 }} transition={{ type: 'spring', stiffness: 300 }} />
              <span style={{ fontWeight: 900, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
                <span style={{ color: '#FF7A00' }}>Movi</span>
                <span style={{ color: '#22D31B' }}>Pay</span>
              </span>
            </div>

            <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <a href="#categorias" className="nav-link">Serviços</a>
              <a href="#como-funciona" className="nav-link">Como funciona</a>
              <a href="#depoimentos" className="nav-link">Avaliações</a>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button type="button" onClick={toggleDarkMode} className="theme-toggle" aria-label={darkMode ? 'Ativar modo claro' : 'Ativar modo noturno'} title={darkMode ? 'Modo claro' : 'Modo noturno'}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={darkMode ? 'sun' : 'moon'} initial={{ opacity: 0, rotate: -90, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: 90, scale: 0.6 }} transition={{ duration: 0.25 }} style={{ display: 'flex' }}>
                    <Icon name={darkMode ? 'sun' : 'moon'} size={20} color={theme.toggleIcon} />
                  </motion.span>
                </AnimatePresence>
              </button>
              <Link href="/login" className="btn-outline hide-mobile" style={{ padding: '10px 22px', fontSize: '0.875rem' }}>Entrar</Link>
              <Link href="/register" className="btn-primary" style={{ padding: '10px 22px', fontSize: '0.875rem' }}>Começar grátis</Link>
            </div>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section style={{ position: 'relative', overflow: 'hidden', minHeight: '92vh', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
            <motion.div style={{ position: 'absolute', top: '10%', left: '20%', width: 500, height: 500, background: `radial-gradient(circle, ${theme.glowOrange} 0%, transparent 70%)`, borderRadius: '50%' }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 6, repeat: Infinity }} />
            <motion.div style={{ position: 'absolute', top: '25%', right: '10%', width: 400, height: 400, background: `radial-gradient(circle, ${theme.glowGreen} 0%, transparent 70%)`, borderRadius: '50%' }} animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, delay: 1 }} />
            <Fireflies count={14} />
          </div>

          <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto', padding: '70px 24px 20px', flex: 1, display: 'flex', alignItems: 'center', width: '100%' }}>
            <div className="hero-grid" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 0.95fr)', alignItems: 'center', gap: 56 }}>
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} style={{ textAlign: 'left' }}>
                <motion.div className="section-label" style={{ margin: '0 0 24px' }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                  <img src="/img/logo.png" alt="" style={{ width: 18, height: 18, borderRadius: '50%' }} />
                  Serviços locais, agora mais simples
                </motion.div>

                <h1 className="hero-title display" style={{ fontWeight: 900, fontSize: '4.4rem', lineHeight: 1.06, letterSpacing: '-0.04em', marginBottom: 24 }}>
                  Conectando quem{' '}
                  <span style={{ display: 'block' }}><span className="gradient-text">precisa com quem sabe</span></span>
                </h1>

                <div className="hero-pill">
                  <span className="live-dot" />
                  Procurando agora:
                  <AnimatePresence mode="wait">
                    <motion.b key={HERO_WORDS[wordIdx]} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                      {HERO_WORDS[wordIdx]}
                    </motion.b>
                  </AnimatePresence>
                </div>

                <p style={{ fontSize: '1.18rem', color: theme.textMuted, maxWidth: 540, margin: '0 0 36px', lineHeight: 1.65 }}>
                  Encontre profissionais qualificados perto de você em segundos. Elétrica, limpeza, pintura e muito mais, com segurança total.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                  <Link href="/register" className="btn-primary" style={{ fontSize: '1.05rem' }}>
                    Começar agora — é grátis
                    <Icon name="arrowRight" size={18} className="arrow-icon" />
                  </Link>
                  <Link href="/login" className="btn-outline" style={{ fontSize: '1.05rem' }}>Já tenho conta</Link>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.25 }} style={{ position: 'relative', paddingBottom: 30 }}>
                <LiveRadarMap darkMode={darkMode} />
                <FloatingChip icon="broom" label="Limpeza" rating="4.9" dist="0.3km" delay={1.0} style={{ left: '-5%', top: '10%' }} />
                <FloatingChip icon="bolt" label="Elétrica" rating="4.8" dist="0.7km" delay={1.4} style={{ right: '-6%', top: '34%' }} />
                <FloatingChip icon="hammer" label="Pedreiro" rating="4.7" dist="1.1km" delay={1.8} style={{ left: '-3%', bottom: '18%' }} />
              </motion.div>
            </div>
          </div>

          <div className="scroll-hint hide-mobile" style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <Icon name="chevronDown" size={22} color={theme.textMuted} />
          </div>

          <FormigaCanvas />
        </section>

        {/* ── SEÇÕES, CADA UMA COM SEU CHARME ── */}
        <CategoriesSection theme={theme} />
        <StatsBand theme={theme} />
        <FeaturesSection theme={theme} />
        <RoadSection theme={theme} />
        <FlowSection theme={theme} />
        <SparkleDivider theme={theme} />
        <TestimonialsSection theme={theme} />
        <CtaSection />

        {/* ── FOOTER ── */}
        <footer style={{ position: 'relative', background: theme.footerBg, borderTop: `1px solid ${theme.footerBorder}`, padding: '72px 24px 44px', transition: 'background 0.4s', overflow: 'hidden', zIndex: 10 }}>
          <FooterLeafPile />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src="/img/logo.png" alt="MoviPay" style={{ width: 28, height: 28, borderRadius: '50%' }} />
              <span style={{ fontWeight: 900, fontSize: '1rem' }}>
                <span style={{ color: '#FF7A00' }}>Movi</span>
                <span>Pay</span>
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: theme.footerMuted }}>© 2026 MoviPay — TCC ETEC Maria Cristina Medeiros</p>
            <div style={{ display: 'flex', gap: 20 }}>
              <Link href="/login" style={{ fontSize: '0.85rem', color: theme.textMuted, textDecoration: 'none', fontWeight: 600 }}>Entrar</Link>
              <Link href="/register" style={{ fontSize: '0.85rem', color: theme.textMuted, textDecoration: 'none', fontWeight: 600 }}>Cadastrar</Link>
            </div>
          </div>
        </footer>
      </div>
    </LeafProvider>
  );
}