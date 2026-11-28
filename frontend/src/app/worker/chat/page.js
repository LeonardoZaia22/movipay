'use client';
import { useEffect, useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import api from '@/services/api';

/* ─── DESIGN TOKENS ─────────────────────────────────────────────── */
// Display: Fraunces · Body: Inter · Mono: IBM Plex Mono
// Acentos: Laranja #FF7A00 · Verde #22D31B

/* ─── SVG ICONS ─────────────────────────────────────────────────── */
function Icon({ name, size = 24, color = 'currentColor', strokeWidth = 1.8, style }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', style };
  switch (name) {
    case 'search': return <svg {...p}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
    case 'send': return <svg {...p}><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>;
    case 'paperclip': return <svg {...p}><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.49" /></svg>;
    case 'x': return <svg {...p}><line x1="4" y1="4" x2="20" y2="20" /><line x1="20" y1="4" x2="4" y2="20" /></svg>;
    case 'menu': return <svg {...p}><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>;
    case 'archive': return <svg {...p}><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" rx="1" ry="1" /></svg>;
    case 'star': return <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none" style={style}><polygon points="12 2 15.09 8.63 22 9.24 16.5 14.14 18.18 21 12 17.27 5.82 21 7.5 14.14 2 9.24 8.91 8.63 12 2" /></svg>;
    case 'shield': return <svg {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
    case 'check': return <svg {...p}><polyline points="20 6 9 17 4 12" /></svg>;
    case 'checks': return <svg {...p}><polyline points="1 13 6 18 15 7" /><polyline points="10 15 13 18 22 7" /></svg>;
    case 'clock': return <svg {...p}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 16 14" /></svg>;
    case 'message': return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    case 'phone': return <svg {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
    case 'video': return <svg {...p}><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>;
    case 'image': return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>;
    case 'info': return <svg {...p}><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>;
    case 'sparkle': return <svg {...p}><path d="M12 2l1.5 5h5L14 10.5l1.5 5L12 13l-3.5 2.5L10 10.5 5.5 7h5z" /></svg>;
    case 'calendar': return <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'package': return <svg {...p}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>;
    case 'smile': return <svg {...p}><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" /></svg>;
    default: return null;
  }
}

/* ─── STATUS CONFIG ─────────────────────────────────────────────── */
const ORDER_STATUS = {
  pending: { label: 'Pendente', color: '#FFB347', bg: 'rgba(255,179,71,0.12)', border: 'rgba(255,179,71,0.35)', icon: 'clock', step: 0 },
  accepted: { label: 'Aceito', color: '#3B82F6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.35)', icon: 'check', step: 1 },
  in_progress: { label: 'Em andamento', color: '#22D31B', bg: 'rgba(34,211,27,0.12)', border: 'rgba(34,211,27,0.35)', icon: 'clock', step: 2 },
  completed: { label: 'Concluído', color: '#22D31B', bg: 'rgba(34,211,27,0.12)', border: 'rgba(34,211,27,0.35)', icon: 'check', step: 3 },
  cancelled: { label: 'Cancelado', color: '#B83A08', bg: 'rgba(184,58,8,0.10)', border: 'rgba(184,58,8,0.30)', icon: 'x', step: 0 },
};

const EMPTY_MESSAGES = [];
const QUICK_REPLIES = ['Olá! Sou o prestador do seu serviço 👋', 'Qual horário funciona melhor para você?', 'Pode confirmar os detalhes do serviço?', 'Estou a caminho!'];

/* ─── FORMIGA ANDANDO (decorativa) ──────────────────────────────── */
function MiniAnt({ size = 40, leaf = true }) {
  const legs = [[-6, 2, -14, 12], [0, 3, 0, 14], [6, 2, 14, 12]];
  return (
    <svg className="ant" width={size} height={size * 0.7} viewBox="0 0 60 42" aria-hidden="true" style={{ overflow: 'visible' }}>
      {legs.map((l, i) => (
        <g key={i}>
          <line className={`ant-leg ${i % 2 ? 'b' : 'a'}`} x1={30 + l[0]} y1={24} x2={30 + l[2]} y2={24 + l[3]} stroke="#7A2E00" strokeWidth="2" strokeLinecap="round" style={{ transformOrigin: `${30 + l[0]}px 24px` }} />
        </g>
      ))}
      <ellipse cx="14" cy="24" rx="11" ry="8" fill="#C2410C" />
      <ellipse cx="30" cy="22" rx="6" ry="5.5" fill="#EA580C" />
      <circle cx="44" cy="19" r="7.5" fill="#FF7A00" />
      <circle cx="47" cy="17" r="2" fill="#fff" /><circle cx="47.6" cy="17" r="1" fill="#111" />
      <path d="M48 12 q4 -8 9 -6" stroke="#7A2E00" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {leaf && <path className="ant-leaf" d="M2 14 q8 -16 24 -10 q-4 14 -24 10z" fill="#22D31B" />}
    </svg>
  );
}

/* ─── MESSAGE BUBBLE ────────────────────────────────────────────── */
function MessageBubble({ message, isMine, contactInitial, theme, index }) {
  const time = new Date(message.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const isLocal = message._local === true;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.92, x: isMine ? 20 : -20 }}
      animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.4), type: 'spring', stiffness: 260, damping: 22 }}
      style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', alignItems: 'flex-end', margin: '3px 0' }}
    >
      {!isMine && (
        <div className="c-avatar" style={{ width: 32, height: 32, fontSize: '0.75rem', marginRight: 8, marginBottom: 18 }}>{contactInitial}</div>
      )}
      <div style={{ maxWidth: '72%', display: 'flex', flexDirection: 'column', gap: 4, alignItems: isMine ? 'flex-end' : 'flex-start' }}>
        <div className={`c-bubble ${isMine ? 'mine' : 'theirs'}`} style={{ opacity: isLocal ? 0.7 : 1 }}>
          {isMine && <span className="c-bubble-shine" aria-hidden="true" />}
          <span style={{ position: 'relative' }}>{message.content}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 6px' }}>
          <span style={{ fontSize: '0.65rem', color: theme.textMuted, fontFamily: 'var(--mono)' }}>{isLocal ? 'Enviando…' : time}</span>
          {isMine && <Icon name={message.read ? 'checks' : isLocal ? 'clock' : 'check'} size={13} color={message.read ? '#22D31B' : theme.textMuted} />}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── DATE SEPARATOR ────────────────────────────────────────────── */
function DateSeparator({ date }) {
  const today = new Date();
  const msgDate = new Date(date);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  let label;
  if (msgDate.toDateString() === today.toDateString()) label = 'Hoje';
  else if (msgDate.toDateString() === yesterday.toDateString()) label = 'Ontem';
  else label = msgDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  return (
    <div className="c-datesep">
      <span className="c-datesep-line" />
      <span className="c-datesep-pill"><Icon name="calendar" size={11} />{label}</span>
      <span className="c-datesep-line" />
    </div>
  );
}

/* ─── STATUS BADGE ──────────────────────────────────────────────── */
function StatusBadge({ status }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 999, fontSize: '0.6rem', fontWeight: 700, background: status.bg, color: status.color, border: `1px solid ${status.border}`, whiteSpace: 'nowrap' }}>
      <Icon name={status.icon} size={9} />
      {status.label}
    </span>
  );
}

/* ─── CONVERSATION ITEM (Sidebar) ───────────────────────────────── */
function ConversationItem({ conversation, isActive, onClick, theme, index }) {
  const contactName = conversation.client_name?.trim() || 'Cliente';
  const contactInitial = contactName?.charAt(0) || '?';
  const unreadCount = conversation.unread_count || 0;
  const lastMessage = conversation.last_message;
  const lastTime = lastMessage ? new Date(lastMessage.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
  const status = ORDER_STATUS[conversation.status] || ORDER_STATUS.pending;

  return (
    <motion.button
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 220, damping: 22 }}
      whileHover={{ x: 4 }}
      onClick={onClick}
      className={`c-conv ${isActive ? 'active' : ''}`}
    >
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div className={`c-avatar ${isActive ? 'ring' : ''}`} style={{ width: 48, height: 48, fontSize: '1.1rem' }}>{contactInitial}</div>
        <span className="c-status-dot" style={{ background: status.color, borderColor: theme.cardBg }} />
        {unreadCount > 0 && (
          <motion.span className="c-unread" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <h4 style={{ fontWeight: 800, fontSize: '0.88rem', color: theme.text, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{contactName}</h4>
          <span style={{ fontSize: '0.65rem', color: theme.textMuted, fontFamily: 'var(--mono)', flexShrink: 0 }}>{lastTime}</span>
        </div>
        <p style={{ fontSize: '0.74rem', color: theme.textMuted, margin: '0 0 6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {conversation.service_title || `Pedido #${conversation.id}`}
        </p>
        <StatusBadge status={status} />
      </div>
    </motion.button>
  );
}

/* ─── CHAT HEADER ───────────────────────────────────────────────── */
function ChatHeader({ conversation, theme, onBack, onInfo }) {
  const router = useRouter();
  const contactName = conversation.client_name?.trim() || 'Cliente';
  const contactInitial = contactName.charAt(0);
  const status = ORDER_STATUS[conversation.status] || ORDER_STATUS.pending;

  const openProfile = () => {
    router.push(`/client/profile?user=${encodeURIComponent(conversation.client_id)}`);
  };

  return (
    <motion.div className="c-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <button onClick={onBack} className="c-btn-icon c-menu-btn" aria-label="Abrir conversas"><Icon name="menu" size={18} /></button>
      <button type="button" className="c-contact-link" onClick={openProfile} disabled={conversation.client_id == null} aria-label="Abrir perfil do cliente">
        <span className="c-avatar ring" style={{ width: 46, height: 46, fontSize: '1.1rem' }}>{contactInitial}</span>
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
          <h3 style={{ fontWeight: 800, fontSize: '0.98rem', color: theme.text, margin: 0 }}>{contactName}</h3>
          <StatusBadge status={status} />
        </div>
        <p style={{ fontSize: '0.75rem', color: theme.textMuted, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {conversation.service_title || `Pedido #${conversation.id}`}
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" disabled className="c-btn-icon danger" aria-label="Arquivar" title="Arquivamento indisponível"><Icon name="archive" size={16} /></button>
        <button onClick={onInfo} className="c-btn-icon" aria-label="Detalhes"><Icon name="info" size={16} /></button>
      </div>
      <span className="c-header-led" aria-hidden="true" />
    </motion.div>
  );
}

/* ─── MESSAGE INPUT ─────────────────────────────────────────────── */
function MessageInput({ text, setText, onSend, sending, theme, inputRef }) {
  const hasText = text.trim().length > 0;

  return (
    <motion.div className="c-inputbar" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
      <div className="c-chips">
        {QUICK_REPLIES.map((q, i) => (
          <motion.button
            key={q} type="button" className="c-chip"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.07 }}
            whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}
            onClick={() => { setText(q); inputRef.current?.focus(); }}
          >
            {q}
          </motion.button>
        ))}
      </div>
      <form onSubmit={onSend} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <div className="c-input-wrap">
          <button type="button" className="c-input-btn" disabled aria-label="Anexar arquivo" title="Anexos indisponíveis"><Icon name="paperclip" size={20} /></button>
          <button type="button" className="c-input-btn g" disabled aria-label="Enviar foto" title="Envio de fotos indisponível"><Icon name="image" size={20} /></button>
          <textarea
            ref={inputRef}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Escreva uma mensagem…"
            aria-label="Mensagem"
            rows={1}
            className="c-input"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend(e); } }}
          />
          {hasText && (
            <button type="button" onClick={() => setText('')} className="c-input-btn" aria-label="Limpar"><Icon name="x" size={16} /></button>
          )}
        </div>
        <motion.button type="submit" disabled={!hasText || sending} whileTap={{ scale: 0.88 }} className={`c-send-btn ${hasText ? 'ready' : ''}`} aria-label="Enviar mensagem">
          {sending ? (
            <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ display: 'flex' }}>
              <Icon name="clock" size={18} color="#fff" />
            </motion.span>
          ) : (
            <Icon name="send" size={20} color="currentColor" />
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}

/* ─── EMPTY CHAT STATE ──────────────────────────────────────────── */
function EmptyChatState({ theme, conversation }) {
  const contactName = conversation.client_name?.trim() || 'Cliente';
  const contactInitial = contactName.charAt(0);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
      <div className="c-orbit">
        <span className="c-orbit-ring a" /><span className="c-orbit-ring b" />
        <span className="c-orbit-dot d1" /><span className="c-orbit-dot d2" />
        <div className="c-avatar ring" style={{ width: 84, height: 84, fontSize: '2rem' }}>{contactInitial}</div>
      </div>
      <h3 style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.4rem', color: theme.text, margin: '26px 0 8px' }}>{contactName}</h3>
      <p style={{ color: theme.textMuted, fontSize: '0.9rem', marginBottom: 6, maxWidth: 300 }}>{conversation.service_title}</p>
      <p style={{ color: theme.textMuted, fontSize: '0.78rem', marginBottom: 24, opacity: 0.8 }}>Quebre o gelo: escolha uma mensagem rápida abaixo ou escreva a sua 🍃</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="c-pill o"><Icon name="sparkle" size={14} />Apresente-se ao cliente</span>
        <span className="c-pill g"><Icon name="shield" size={14} />Detalhes do serviço</span>
      </div>
    </div>
  );
}

/* ─── WELCOME STATE ─────────────────────────────────────────────── */
function WelcomeState({ theme }) {
  const cards = [
    { icon: 'shield', color: '#FF7A00', title: 'Converse com o cliente', text: 'Alinhe os detalhes do serviço pela conversa.' },
    { icon: 'clock', color: '#22D31B', title: 'Combine o horário', text: 'Confirme com o cliente quando você pode chegar.' },
    { icon: 'package', color: '#3B82F6', title: 'Acompanhe o pedido', text: 'Consulte o status e o valor do serviço no chat.' },
  ];
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
      <div className="c-orbit big">
        <span className="c-orbit-ring a" /><span className="c-orbit-ring b" />
        <span className="c-orbit-dot d1" /><span className="c-orbit-dot d2" />
        <div className="c-welcome-icon"><Icon name="message" size={44} color="#fff" /></div>
      </div>
      <h3 style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.7rem', color: theme.text, margin: '30px 0 8px' }}>Suas mensagens</h3>
      <p style={{ color: theme.textMuted, fontSize: '0.95rem', maxWidth: 360, marginBottom: 30, lineHeight: 1.6 }}>
        Selecione uma conversa para falar com um cliente sobre o serviço.
      </p>
      <div className="c-welcome-cards" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        {cards.map((c, i) => (
          <motion.div key={c.title} className="c-wcard" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12 }} whileHover={{ y: -6 }} style={{ '--c': c.color }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, color: c.color, fontWeight: 800, fontSize: '0.86rem' }}>
              <span className="c-wcard-ico"><Icon name={c.icon} size={16} color={c.color} /></span>{c.title}
            </div>
            <p style={{ fontSize: '0.78rem', color: theme.textMuted, margin: 0, lineHeight: 1.5 }}>{c.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─── FOLHA FLUTUANTE ───────────────────────────────────────────── */
function FloatingLeaf({ delay, x, size, color, duration }) {
  return (
    <motion.div style={{ position: 'absolute', top: 0, left: x + '%', pointerEvents: 'none', zIndex: 0 }} initial={{ y: -40, opacity: 0, rotate: 0 }} animate={{ y: '110vh', x: [0, 30, -20, 20], opacity: [0, 0.55, 0.55, 0], rotate: [0, 180, 360, 540] }} transition={{ duration, delay, repeat: Infinity, ease: 'linear' }}>
      <span style={{ fontSize: size, color, opacity: 0.55 }}>🍃</span>
    </motion.div>
  );
}

/* ─── MAIN COMPONENT ────────────────────────────────────────────── */
export default function WorkerChatPage() {
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();
  const toast = useToast();
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);

  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messageBatch, setMessageBatch] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const activeOrderId = useRef(null);
  const selectedId = selected?.id;
  const messages = messageBatch && messageBatch.orderId === selectedId ? messageBatch.items : EMPTY_MESSAGES;
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const sidebarRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }, [messages, reduceMotion]);

  // Carregar conversas
  useEffect(() => {
    api.get('/orders')
      .then(r => {
        const active = (r.data.orders || []).filter(o => ['pending', 'accepted', 'in_progress', 'completed'].includes(o.status));
        const withChat = active.map(o => ({
          ...o,
          unread_count: o.unread_count ?? 0,
          last_message: o.last_message ?? null,
        }));
        setConversations(withChat);
        if (withChat.length > 0) {
          activeOrderId.current = withChat[0].id;
          setSelected(withChat[0]);
        }
      })
      .catch(() => toast('Erro ao carregar conversas', 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedId == null) return;
    let active = true;
    let pending = false;
    async function loadMessages() {
      if (pending) return;
      pending = true;
      try {
        const { data } = await api.get(`/chat/${selectedId}`);
        if (active) setMessageBatch({ orderId: selectedId, items: data.messages || [] });
      } catch {
        // Keep the last successful read while polling retries.
      } finally {
        pending = false;
      }
    }
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [selectedId, refresh]);

  // Enviar mensagem
  const sendMessage = async (e) => {
    e?.preventDefault();
    if (!text.trim() || !selected || sending) return;
    const content = text.trim();
    setText('');
    try {
      setSending(true);
      await api.post(`/chat/${selected.id}`, { content });
      if (activeOrderId.current === selected.id) setRefresh(value => value + 1);
    } catch {
      if (activeOrderId.current === selected.id) setText(draft => draft || content);
      toast('Não foi possível enviar a mensagem', 'error');
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const filteredConversations = useMemo(() => {
    if (!search.trim()) return conversations;
    const q = search.trim().toLowerCase();
    return conversations.filter(c =>
      (c.client_name || '').toLowerCase().includes(q) ||
      (c.service_title || '').toLowerCase().includes(q) ||
      c.id.toString().includes(q)
    );
  }, [conversations, search]);

  const leaves = Array.from({ length: 9 }, (_, i) => ({
    delay: i * 1.5 + 0.5, x: (i * 11.3) % 100, size: 10 + (i % 3) * 3,
    color: i % 2 === 0 ? '#22D31B' : '#FF9A33', duration: 14 + (i % 6),
  }));

  const selStatus = selected ? (ORDER_STATUS[selected.status] || ORDER_STATUS.pending) : null;
  const steps = ['Pedido', 'Aceito', 'Em andamento', 'Concluído'];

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
        @keyframes pulseDot { 0%,100% { box-shadow: 0 0 0 0 rgba(34,211,27,.7); } 50% { box-shadow: 0 0 0 6px rgba(34,211,27,0); } }
        @keyframes shine { 0%,60% { left: -60%; } 100% { left: 140%; } }
        @keyframes floaty { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes gradMove { to { background-position: 100% 0; } }
        @keyframes march { from { left: -80px; } to { left: 100%; } }
        @keyframes legA { 0%,100% { transform: rotate(-26deg); } 50% { transform: rotate(26deg); } }
        @keyframes legB { 0%,100% { transform: rotate(26deg); } 50% { transform: rotate(-26deg); } }
        @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-1.6px); } }
        @keyframes sendRing { 0% { box-shadow: 0 0 0 0 rgba(255,122,0,.55), 0 6px 20px rgba(255,122,0,.35); } 70%,100% { box-shadow: 0 0 0 14px rgba(255,122,0,0), 0 6px 20px rgba(255,122,0,.35); } }
        @keyframes orbitDot { to { transform: rotate(360deg); } }
        @keyframes haloPulse { 0%,100% { transform: scale(.92); opacity: .6; } 50% { transform: scale(1.12); opacity: 1; } }

        .c-eyebrow { font-family: var(--mono); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: ${theme.mono}; display: inline-flex; align-items: center; gap: 8px; }
        .c-eyebrow::before { content: ''; width: 20px; height: 1.5px; background: #FF7A00; display: inline-block; }

        /* Avatar */
        .c-avatar { position: relative; border-radius: 50%; background: linear-gradient(135deg, #FF7A00, #22D31B); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; flex-shrink: 0; box-shadow: 0 4px 16px rgba(255,122,0,.3); }
        .c-avatar.ring::after { content: ''; position: absolute; inset: -4px; border-radius: 50%; background: conic-gradient(from var(--ang), #FF7A00, transparent 30%, #22D31B 55%, transparent 80%, #FF7A00); -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px)); mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px)); animation: ledSpin 4s linear infinite; }
        .c-online { position: absolute; right: 0; bottom: 0; width: 13px; height: 13px; border-radius: 50%; background: #22D31B; border: 2.5px solid ${theme.cardBg}; animation: pulseDot 1.8s infinite; }
        .c-status-dot { position: absolute; right: -1px; bottom: -1px; width: 14px; height: 14px; border-radius: 50%; border: 3px solid; }
        .c-unread { position: absolute; top: -5px; right: -5px; min-width: 20px; height: 20px; border-radius: 10px; background: #FF7A00; color: #fff; font-size: .65rem; font-weight: 800; display: flex; align-items: center; justify-content: center; padding: 0 6px; box-shadow: 0 4px 12px rgba(255,122,0,.5); }

        /* Botões */
        .c-contact-link { padding: 0; border: 0; background: none; flex: none; border-radius: 50%; cursor: pointer; }
        .c-chat-page button:focus-visible, .c-modal button:focus-visible { outline: 2px solid #FF7A00; outline-offset: 3px; }
        .c-chat-page button:disabled, .c-modal button:disabled { cursor: not-allowed; opacity: .55; }
        .c-welcome-menu { position: absolute; top: 12px; left: 12px; z-index: 3; }
        .c-btn-icon { width: 38px; height: 38px; border-radius: 12px; border: 1px solid ${theme.line}; background: ${theme.cardBg}; color: ${theme.textMuted}; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .25s; flex-shrink: 0; }
        .c-btn-icon:hover { background: rgba(255,122,0,.1); border-color: rgba(255,122,0,.4); color: #FF7A00; transform: translateY(-2px) rotate(-4deg); box-shadow: 0 6px 16px rgba(255,122,0,.2); }
        .c-btn-icon.danger:hover { background: rgba(184,58,8,.1); border-color: #B83A08; color: #B83A08; box-shadow: 0 6px 16px rgba(184,58,8,.2); }
        .c-menu-btn { display: none; }

        /* Busca */
        .c-search { display: flex; align-items: center; gap: 10px; background: ${theme.bg}; border: 1.5px solid ${theme.line}; border-radius: 14px; padding: 12px 16px; transition: border-color .2s, box-shadow .2s; }
        .c-search:focus-within { border-color: #FF7A00; box-shadow: 0 0 0 4px rgba(255,122,0,.1), 0 0 22px rgba(255,122,0,.18); }
        .c-search input { flex: 1; min-width: 0; background: transparent; border: none; outline: none; font-size: .88rem; color: ${theme.text}; font-family: var(--body); font-weight: 500; }
        .c-search input::placeholder { color: ${theme.textMuted}; }

        /* Sidebar */
        .c-sidebar { position: relative; width: 360px; flex-shrink: 0; border-right: 1px solid ${theme.line}; background: ${theme.cardBg}; display: flex; flex-direction: column; overflow: hidden; z-index: 3; }
        .c-sidebar-glow { position: absolute; width: 260px; height: 260px; border-radius: 50%; left: -90px; top: -90px; background: radial-gradient(circle, rgba(255,122,0,.16), transparent 70%); pointer-events: none; animation: haloPulse 6s ease-in-out infinite; }
        .c-sidebar-head { position: relative; padding: 18px 16px; border-bottom: 1px solid ${theme.line}; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .c-sidebar-head::after { content: ''; position: absolute; left: 0; bottom: -1px; height: 2px; width: 100%; background: linear-gradient(90deg, transparent, #FF7A00, #22D31B, transparent); background-size: 200% 100%; animation: gradMove 3s linear infinite alternate; }
        .c-close-side { display: none; }
        .c-conv { position: relative; width: 100%; display: flex; align-items: center; gap: 12px; padding: 14px 12px; border-radius: 18px; background: transparent; border: 1.5px solid transparent; cursor: pointer; text-align: left; margin-bottom: 8px; transition: background .25s, border-color .25s, box-shadow .25s; font-family: var(--body); }
        .c-conv:hover { background: rgba(255,122,0,.05); border-color: rgba(255,122,0,.15); }
        .c-conv.active { background: linear-gradient(135deg, rgba(255,122,0,.1), rgba(34,211,27,.06)); border-color: rgba(255,122,0,.35); box-shadow: 0 8px 26px rgba(255,122,0,.15); }
        .c-conv.active::before { content: ''; position: absolute; left: -12px; top: 18%; bottom: 18%; width: 4px; border-radius: 4px; background: linear-gradient(#FF7A00, #22D31B); box-shadow: 0 0 12px #FF7A00; }

        /* Área do chat */
        .c-main { position: relative; flex: 1; display: flex; flex-direction: column; min-width: 0; background: ${theme.bg}; overflow: hidden; }
        .c-pattern { position: absolute; inset: 0; pointer-events: none; z-index: 0; background-image: radial-gradient(rgba(255,122,0,.15) 1.2px, transparent 1.6px); background-size: 26px 26px; -webkit-mask-image: radial-gradient(ellipse at 50% 40%, #000 20%, transparent 80%); mask-image: radial-gradient(ellipse at 50% 40%, #000 20%, transparent 80%); }
        .c-orb { position: absolute; border-radius: 50%; filter: blur(70px); pointer-events: none; z-index: 0; }
        .c-orb.a { width: 340px; height: 340px; right: -80px; top: -60px; background: rgba(255,122,0,.14); animation: haloPulse 9s ease-in-out infinite; }
        .c-orb.b { width: 320px; height: 320px; left: -60px; bottom: 60px; background: rgba(34,211,27,.12); animation: haloPulse 11s ease-in-out infinite reverse; }

        /* Header */
        .c-header { position: relative; display: flex; align-items: center; gap: 14px; padding: 14px 20px; border-bottom: 1px solid ${theme.line}; background: ${theme.cardBg}EE; backdrop-filter: blur(20px); z-index: 10; }
        .c-header-led { position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: linear-gradient(90deg, #FF7A00, #22D31B, #FFB347, #FF7A00); background-size: 300% 100%; animation: gradMove 5s linear infinite alternate; box-shadow: 0 0 12px rgba(255,122,0,.6); }

        /* Mensagens */
        .c-messages { position: relative; flex: 1; overflow-y: auto; padding: 20px 24px 16px; display: flex; flex-direction: column; z-index: 2; }
        .c-bubble { position: relative; overflow: hidden; padding: 11px 16px; font-size: .92rem; line-height: 1.5; word-break: break-word; }
        .c-bubble.mine { color: #fff; border-radius: 20px 20px 4px 20px; background: linear-gradient(135deg, #FF7A00, #FF9A33); box-shadow: 0 6px 22px rgba(255,122,0,.3); }
        .c-bubble.theirs { color: ${theme.text}; border-radius: 20px 20px 20px 4px; background: ${theme.cardBg}; border: 1.5px solid ${theme.cardBorder}; box-shadow: 0 4px 14px rgba(0,0,0,.05); }
        .c-bubble-shine { position: absolute; top: 0; bottom: 0; left: -60%; width: 35%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent); transform: skewX(-20deg); animation: shine 6s ease-in-out infinite; pointer-events: none; }
        .c-datesep { display: flex; align-items: center; gap: 12px; margin: 18px 0 10px; }
        .c-datesep-line { flex: 1; height: 1px; background: linear-gradient(90deg, transparent, ${theme.line}, transparent); }
        .c-datesep-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border-radius: 999px; background: ${theme.cardBg}; border: 1px solid ${theme.line}; color: ${theme.textMuted}; font: 700 .66rem var(--mono); letter-spacing: .1em; text-transform: uppercase; box-shadow: 0 2px 10px rgba(0,0,0,.04); }

        /* Faixa da formiga */
        .c-ground { position: relative; flex-shrink: 0; height: 30px; pointer-events: none; z-index: 2; border-top: 1.5px dashed rgba(34,211,27,.35); background: linear-gradient(180deg, rgba(34,211,27,.07), transparent); }
        .c-ground .walker { position: absolute; bottom: 100%; margin-bottom: -4px; left: -80px; animation: march 26s linear infinite; }
        .c-ground .walker.w2 { animation-duration: 38s; animation-delay: -15s; }
        .ant { overflow: visible; animation: bob .25s ease-in-out infinite; }
        .ant-leg.a { animation: legA .5s ease-in-out infinite; }
        .ant-leg.b { animation: legB .5s ease-in-out infinite; }

        /* Input */
        .c-inputbar { position: relative; padding: 12px 20px 16px; border-top: 1px solid ${theme.line}; background: ${theme.cardBg}EE; backdrop-filter: blur(20px); z-index: 10; }
        .c-chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px; scrollbar-width: none; }
        .c-chips::-webkit-scrollbar { display: none; }
        .c-chip { flex-shrink: 0; border: 1px solid rgba(255,122,0,.3); background: rgba(255,122,0,.08); color: #FF7A00; border-radius: 999px; padding: 7px 14px; font: 700 .76rem var(--body); cursor: pointer; transition: background .2s, box-shadow .2s; white-space: nowrap; }
        .c-chip:hover { background: rgba(255,122,0,.18); box-shadow: 0 6px 16px rgba(255,122,0,.2); }
        .c-input-wrap { flex: 1; position: relative; display: flex; align-items: flex-end; gap: 6px; background: ${theme.bg}; border: 1.5px solid ${theme.line}; border-radius: 26px; padding: 4px 8px 4px 12px; transition: border-color .2s, box-shadow .2s; }
        .c-input-wrap:focus-within { border-color: #FF7A00; box-shadow: 0 0 0 4px rgba(255,122,0,.1), 0 0 26px rgba(255,122,0,.2); }
        .c-input-btn { padding: 8px; color: ${theme.textMuted}; background: transparent; border: none; cursor: pointer; border-radius: 50%; display: flex; transition: all .2s; }
        .c-input-btn:hover { background: rgba(255,122,0,.12); color: #FF7A00; transform: scale(1.12) rotate(-8deg); }
        .c-input-btn.g:hover { background: rgba(34,211,27,.12); color: #22D31B; }
        .c-input { flex: 1; background: transparent; border: none; outline: none; font-size: .92rem; color: ${theme.text}; font-family: var(--body); resize: none; min-height: 24px; max-height: 120px; line-height: 1.5; padding: 9px 0; width: 100%; }
        .c-input::placeholder { color: ${theme.textMuted}; }
        .c-send-btn { position: relative; width: 50px; height: 50px; border-radius: 50%; flex-shrink: 0; background: ${theme.line}; color: ${theme.textMuted}; border: none; cursor: not-allowed; display: flex; align-items: center; justify-content: center; transition: background .3s, transform .2s; }
        .c-send-btn.ready { background: linear-gradient(135deg, #FF7A00, #FF9A33); color: #fff; cursor: pointer; animation: sendRing 1.8s ease-out infinite; }
        .c-send-btn.ready:hover { transform: scale(1.1) rotate(-8deg); }

        /* Estados vazios */
        .c-orbit { position: relative; width: 150px; height: 150px; display: flex; align-items: center; justify-content: center; }
        .c-orbit.big { width: 190px; height: 190px; }
        .c-orbit-ring { position: absolute; border-radius: 50%; border: 1.5px dashed rgba(255,122,0,.45); inset: 0; animation: spin 24s linear infinite; }
        .c-orbit-ring.b { inset: 16px; border-color: rgba(34,211,27,.45); animation-direction: reverse; animation-duration: 16s; }
        .c-orbit-dot { position: absolute; inset: 0; animation: orbitDot 7s linear infinite; }
        .c-orbit-dot::after { content: ''; position: absolute; top: -5px; left: 50%; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: #FF7A00; box-shadow: 0 0 14px 3px rgba(255,122,0,.8); }
        .c-orbit-dot.d2 { animation-duration: 11s; animation-direction: reverse; inset: 16px; }
        .c-orbit-dot.d2::after { background: #22D31B; box-shadow: 0 0 14px 3px rgba(34,211,27,.8); }
        .c-welcome-icon { width: 96px; height: 96px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #FF7A00, #22D31B); box-shadow: 0 14px 40px rgba(255,122,0,.4); animation: floaty 3.4s ease-in-out infinite; }
        .c-pill { display: inline-flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 999px; font-weight: 800; font-size: .78rem; }
        .c-pill.o { background: rgba(255,122,0,.1); border: 1px solid rgba(255,122,0,.3); color: #FF7A00; }
        .c-pill.g { background: rgba(34,211,27,.1); border: 1px solid rgba(34,211,27,.3); color: #22D31B; }
        .c-wcard { position: relative; padding: 18px 20px; border-radius: 18px; background: ${theme.cardBg}; border: 1.5px solid ${theme.line}; min-width: 200px; max-width: 230px; text-align: left; overflow: hidden; transition: border-color .3s, box-shadow .3s; }
        .c-wcard::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px; background: var(--c); box-shadow: 0 0 14px var(--c); }
        .c-wcard:hover { border-color: var(--c); box-shadow: 0 16px 36px rgba(0,0,0,.1); }
        .c-wcard-ico { width: 30px; height: 30px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--c) 14%, transparent); }

        /* Modal */
        .c-modal { position: relative; width: 100%; max-width: 420px; background: ${theme.cardBg}; border-radius: 28px 28px 0 0; padding: 26px 24px 30px; box-shadow: 0 -20px 60px rgba(0,0,0,.25); max-height: 88vh; overflow-y: auto; }
        .c-modal::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 4px; background: linear-gradient(90deg, #FF7A00, #22D31B, #FFB347, #FF7A00); background-size: 300% 100%; animation: gradMove 4s linear infinite alternate; }
        .c-steps { display: flex; align-items: flex-start; margin-top: 4px; }
        .c-step { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; position: relative; font-size: .62rem; font-weight: 700; color: ${theme.textMuted}; text-align: center; }
        .c-step .dot { width: 24px; height: 24px; border-radius: 50%; border: 2px solid ${theme.line}; background: ${theme.cardBg}; display: flex; align-items: center; justify-content: center; z-index: 1; }
        .c-step.on { color: ${theme.text}; }
        .c-step.on .dot { background: #22D31B; border-color: #22D31B; box-shadow: 0 0 14px #22D31B; }
        .c-step.cur .dot { background: #FF7A00; border-color: #FF7A00; box-shadow: 0 0 16px #FF7A00; animation: pulseDot 1.6s infinite; }
        .c-step:not(:last-child)::after { content: ''; position: absolute; top: 11px; left: 50%; width: 100%; height: 2px; background: ${theme.line}; }
        .c-step.on:not(:last-child)::after { background: linear-gradient(90deg, #22D31B, #22D31B); box-shadow: 0 0 8px #22D31B; }

        @media (max-width: 1024px) {
          .c-sidebar { position: fixed; left: 0; top: 0; bottom: 0; width: min(320px, 100%); z-index: 50; transform: translateX(${sidebarOpen ? '0' : '-100%'}); transition: transform .3s ease; box-shadow: 0 0 40px rgba(0,0,0,.25); }
          .c-sidebar-overlay { display: block; position: fixed; inset: 0; background: rgba(0,0,0,.5); backdrop-filter: blur(4px); z-index: 40; }
          .c-menu-btn, .c-close-side { display: flex; }
        }
        @media (max-width: 768px) {
          .c-messages { padding: 16px 12px 16px; }
          .c-welcome-cards { flex-direction: column; align-items: stretch; }
          .c-wcard { max-width: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
        }
      `}</style>

      <MotionConfig reducedMotion="user">
      {/* Overlay mobile */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div className="c-sidebar-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      <div className="c-chat-page" style={{ display: 'flex', height: 'calc(100vh - 56px)', overflow: 'hidden', background: theme.bg }}>

        {/* ── SIDEBAR ── */}
        <aside ref={sidebarRef} className="c-sidebar">
          <span className="c-sidebar-glow" aria-hidden="true" />
          <div className="c-sidebar-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="c-avatar ring" style={{ width: 40, height: 40, fontSize: '0.95rem' }}>{user?.name?.charAt(0) || 'U'}</div>
              <div>
                <p style={{ fontWeight: 800, fontSize: '0.95rem', color: theme.text, margin: 0 }}>{user?.name?.split(' ')[0] || 'Usuário'}</p>
                <p style={{ fontSize: '0.7rem', color: theme.textMuted, margin: 0, fontFamily: 'var(--mono)' }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#22D31B', marginRight: 6, animation: 'pulseDot 1.8s infinite' }} />
                  {conversations.length} conversa{conversations.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="c-btn-icon c-close-side" aria-label="Fechar conversas"><Icon name="x" size={18} /></button>
          </div>

          <div style={{ position: 'relative', padding: '12px 16px', borderBottom: `1px solid ${theme.line}` }}>
            <div className="c-search">
              <Icon name="search" size={16} color={theme.textMuted} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar cliente ou pedido…" aria-label="Buscar cliente ou pedido" />
            </div>
          </div>

          <div style={{ position: 'relative', flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[0, 1, 2, 3].map(i => (
                  <motion.div key={i} animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.15 }} style={{ display: 'flex', gap: 12, padding: 12 }}>
                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: theme.line, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 16, background: theme.line, borderRadius: 8, marginBottom: 8, width: '60%' }} />
                      <div style={{ height: 14, background: theme.line, borderRadius: 8, width: '80%' }} />
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', padding: '40px 20px', color: theme.textMuted }}>
                <div style={{ animation: 'floaty 3s ease-in-out infinite', marginBottom: 14 }}><MiniAnt size={64} /></div>
                <p style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: 4, color: theme.text }}>Nenhuma conversa</p>
                <p style={{ fontSize: '0.78rem' }}>{search.trim() ? 'Busque pelo nome do cliente, serviço ou número do pedido.' : 'Os pedidos recebidos aparecem aqui.'}</p>
              </div>
            ) : (
              filteredConversations.map((conv, i) => (
                <ConversationItem
                  key={conv.id}
                  index={i}
                  conversation={conv}
                  isActive={selected?.id === conv.id}
                  onClick={() => {
                    if (conv.id !== selectedId) {
                      activeOrderId.current = conv.id;
                      setSelected(conv);
                      setText('');
                    }
                    setSidebarOpen(false);
                  }}
                  theme={theme}
                />
              ))
            )}
          </div>
        </aside>

        {/* ── CHAT AREA ── */}
        <div className="c-main">
          <div className="c-pattern" aria-hidden="true" />
          <span className="c-orb a" aria-hidden="true" />
          <span className="c-orb b" aria-hidden="true" />
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }} aria-hidden="true">
            {!reduceMotion && leaves.map((l, i) => <FloatingLeaf key={i} {...l} />)}
          </div>

          {selected ? (
            <>
              <ChatHeader
                conversation={selected}
                theme={theme}
                onBack={() => setSidebarOpen(true)}
                onInfo={() => setShowInfo(true)}
              />

              <div className="c-messages">
                {messages.length === 0 ? (
                  <EmptyChatState key="empty" theme={theme} conversation={selected} />
                ) : (
                  <>
                    {messages.map((msg, idx) => {
                      const showDate = idx === 0 || new Date(messages[idx - 1]?.created_at).toDateString() !== new Date(msg.created_at).toDateString();
                      return (
                        <div key={msg.id}>
                          {showDate && <DateSeparator date={msg.created_at} />}
                          <MessageBubble
                            message={msg}
                            isMine={msg.sender_id === user?.id}
                            contactInitial={(selected.client_name?.trim() || 'Cliente').charAt(0)}
                            theme={theme}
                            index={idx}
                          />
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              <div className="c-ground" aria-hidden="true">
                <div className="walker"><MiniAnt size={44} /></div>
                <div className="walker w2"><MiniAnt size={34} /></div>
              </div>

              <MessageInput text={text} setText={setText} onSend={sendMessage} sending={sending} theme={theme} inputRef={inputRef} />
            </>
          ) : (
            <>
              <button type="button" className="c-btn-icon c-menu-btn c-welcome-menu" onClick={() => setSidebarOpen(true)} aria-label="Abrir conversas"><Icon name="menu" size={18} /></button>
              <WelcomeState theme={theme} />
            </>
          )}
        </div>
      </div>

      {/* Modal de detalhes */}
      <AnimatePresence>
        {showInfo && selected && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
            onClick={() => setShowInfo(false)}
          >
            <motion.div
              className="c-modal"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                  <div className="c-eyebrow" style={{ marginBottom: 4 }}>pedido #{selected.id}</div>
                  <h3 style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.25rem', color: theme.text, margin: 0 }}>Detalhes do pedido</h3>
                </div>
                <button onClick={() => setShowInfo(false)} className="c-btn-icon" aria-label="Fechar"><Icon name="x" size={18} /></button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ padding: 16, borderRadius: 18, background: theme.bg, border: `1px solid ${theme.line}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #FF7A00, #22D31B)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(255,122,0,.35)' }}>
                      <Icon name="package" size={24} color="#fff" />
                    </div>
                    <div>
                      <p style={{ fontWeight: 800, fontSize: '0.98rem', color: theme.text, margin: 0 }}>{selected.service_title}</p>
                      <div style={{ marginTop: 4 }}><StatusBadge status={selStatus} /></div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <p style={{ fontSize: '0.65rem', color: theme.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4, fontFamily: 'var(--mono)' }}>Status</p>
                      <p style={{ fontWeight: 800, fontSize: '0.9rem', color: theme.text, margin: 0 }}>{selStatus.label}</p>
                    </div>
                    <div>
                      <p style={{ fontSize: '0.65rem', color: theme.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4, fontFamily: 'var(--mono)' }}>Valor</p>
                      <p style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: '1.2rem', color: '#FF7A00', margin: 0 }}>{selected.price ? `R$ ${parseFloat(selected.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '—'}</p>
                    </div>
                  </div>
                </div>

                {selected.status !== 'cancelled' && (
                  <div style={{ padding: '16px 10px 14px', borderRadius: 18, background: theme.bg, border: `1px solid ${theme.line}` }}>
                    <div className="c-steps">
                      {steps.map((s, i) => (
                        <div key={s} className={`c-step ${i <= selStatus.step ? 'on' : ''} ${i === selStatus.step && selStatus.step < 3 ? 'cur' : ''}`}>
                          <span className="dot">{i <= selStatus.step && <Icon name="check" size={12} color="#fff" strokeWidth={3} />}</span>
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ padding: 16, borderRadius: 18, background: theme.bg, border: `1px solid ${theme.line}` }}>
                  <p style={{ fontSize: '0.65rem', color: theme.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, fontFamily: 'var(--mono)' }}>
                    Cliente
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="c-avatar ring" style={{ width: 48, height: 48, fontSize: '1.2rem' }}>
                      {(selected.client_name?.trim() || 'Cliente').charAt(0)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 800, fontSize: '0.95rem', color: theme.text, margin: 0 }}>{selected.client_name?.trim() || 'Cliente'}</p>
                      <p style={{ fontSize: '0.75rem', color: theme.textMuted, margin: '2px 0 0' }}>Solicitante do serviço</p>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button type="button" disabled title="Chamadas indisponíveis" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 14, background: 'linear-gradient(135deg, #FF7A00, #FF9A33)', color: '#fff', border: 'none', fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer', fontFamily: 'var(--body)', boxShadow: '0 8px 22px rgba(255,122,0,.35)' }}>
                    <Icon name="phone" size={16} color="#fff" />Ligar
                  </button>
                  <button type="button" disabled title="Chamadas indisponíveis" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 14, background: 'rgba(59,130,246,.08)', color: '#3B82F6', border: '1.5px solid #3B82F6', fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer', fontFamily: 'var(--body)' }}>
                    <Icon name="video" size={16} color="#3B82F6" />Vídeo
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </MotionConfig>
    </DashboardLayout>
  );
}