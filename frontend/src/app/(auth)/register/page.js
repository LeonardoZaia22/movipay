'use client';
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import {
  motion, AnimatePresence, MotionConfig, useAnimationControls, useReducedMotion,
  useMotionValue, useSpring, useTransform, useMotionTemplate,
} from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { useForm, rules } from '@/hooks/useForm';
import { useTheme } from '@/context/ThemeContext';
import FallingLeaves from '@/components/effects/FallingLeaves';

const STEPS = ['Dados', 'Perfil', 'Detalhes', 'Termos'];

/* ─── ICONS (SVG, sem emojis) ───────────────────────────────────── */
function Icon({ name, size = 20, color = 'currentColor', strokeWidth = 1.8, style }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', style };
  switch (name) {
    case 'check': return <svg {...p}><polyline points="20 6 9 17 4 12" /></svg>;
    case 'arrowRight': return <svg {...p}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>;
    case 'arrowLeft': return <svg {...p}><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>;
    case 'user': return <svg {...p}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
    case 'mail': return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>;
    case 'phone': return <svg {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
    case 'lock': return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case 'eye': return <svg {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>;
    case 'eyeOff': return <svg {...p}><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.7 19.7 0 0 1 4.22-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a19.7 19.7 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>;
    case 'client': return <svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>;
    case 'worker': return <svg {...p}><path d="M21 7l-3.5 3.5a3 3 0 0 1-4.2 0l-1-1a3 3 0 0 1 0-4.2L15.8 2 21 7z" /><path d="M14 10L3 21" /></svg>;
    case 'camera': return <svg {...p}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>;
    case 'mapPin': return <svg {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>;
    case 'sparkle': return <svg {...p}><path d="M12 2l1.5 5h5L14 10.5l1.5 5L12 13l-3.5 2.5L10 10.5 5.5 7h5z" /></svg>;
    case 'sun': return <svg {...p}><circle cx="12" cy="12" r="4.5" /><line x1="12" y1="1.5" x2="12" y2="4" /><line x1="12" y1="20" x2="12" y2="22.5" /><line x1="4.2" y1="4.2" x2="6" y2="6" /><line x1="18" y1="18" x2="19.8" y2="19.8" /><line x1="1.5" y1="12" x2="4" y2="12" /><line x1="20" y1="12" x2="22.5" y2="12" /><line x1="4.2" y1="19.8" x2="6" y2="18" /><line x1="18" y1="6" x2="19.8" y2="4.2" /></svg>;
    case 'moon': return <svg {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>;
    case 'leaf': return <svg {...p}><path d="M5 21c0-9 6-15 15-15-1 9-7 15-15 15z" /><path d="M5 21c3-3 6-6 9-9" /></svg>;
    case 'shield': return <svg {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><polyline points="9 12 11 14 15 10" /></svg>;
    case 'bolt': return <svg {...p}><polygon points="13 2 4 14 11 14 10 22 20 9 13 9 13 2" /></svg>;
    case 'swap': return <svg {...p}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>;
    case 'doc': return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="14" y2="17" /></svg>;
    case 'alert': return <svg {...p}><path d="M12 3l10 18H2L12 3z" /><line x1="12" y1="10" x2="12" y2="14" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
    default: return null;
  }
}

/* ─── HELPERS ───────────────────────────────────────────────────── */
function formatPhone(raw) {
  const d = String(raw || '').replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function passwordScore(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const STRENGTH = [
  { label: 'Digite uma senha', color: '#93A79B' },
  { label: 'Fraca', color: '#FF3B5C' },
  { label: 'Razoável', color: '#FF9A33' },
  { label: 'Boa', color: '#C6D31B' },
  { label: 'Forte', color: '#22D31B' },
];

/* ─── FIELD ─────────────────────────────────────────────────────── */
function Field({ name, label, type = 'text', placeholder, required, form, inputRefs, restoreFocus, icon, theme, togglePassword, showPassword, mask }) {
  const hasError = form.errors[name] && form.touched[name];
  const id = `reg-${name}`;
  return (
    <div>
      <label htmlFor={id} style={{ fontSize: '0.8rem', fontWeight: 700, color: theme.text, display: 'block', marginBottom: 6 }}>
        {label} {required && <span style={{ color: '#FF3B5C' }}>*</span>}
      </label>
      <div className="reg-field" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {icon && (
          <span className="reg-icon" style={{ position: 'absolute', left: 14, display: 'flex', color: hasError ? '#FF3B5C' : theme.textFaint, pointerEvents: 'none' }}>
            <Icon name={icon} size={16} />
          </span>
        )}
        <input
          id={id}
          ref={el => { inputRefs.current[name] = el; }}
          name={name}
          type={togglePassword ? (showPassword ? 'text' : 'password') : type}
          autoComplete={name === 'email' ? 'email' : name === 'password' || name === 'confirmPassword' ? 'new-password' : name === 'phone' ? 'tel' : 'name'}
          value={form.values[name]}
          onChange={e => { form.handleChange(name, mask ? mask(e.target.value) : e.target.value); restoreFocus(name); }}
          onBlur={() => form.handleBlur(name)}
          placeholder={placeholder}
          spellCheck={false}
          className={`reg-input ${hasError ? 'has-error' : ''}`}
          style={{ paddingLeft: icon ? 42 : 14, paddingRight: togglePassword ? 44 : 14 }}
        />
        {togglePassword && (
          <button type="button" onClick={() => togglePassword(v => !v)}
            style={{ position: 'absolute', right: 12, background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', color: theme.textFaint, padding: 4 }}
            aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={showPassword ? 'off' : 'on'} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.15 }} style={{ display: 'flex' }}>
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
              </motion.span>
            </AnimatePresence>
          </button>
        )}
      </div>
      <AnimatePresence>
        {hasError && (
          <motion.p initial={{ opacity: 0, height: 0, y: -6 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0 }}
            style={{ fontSize: '0.74rem', color: theme.errorText, marginTop: 6, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden' }}>
            <Icon name="alert" size={13} /> {form.errors[name]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── STEP 1 · DADOS ────────────────────────────────────────────── */
function StepData({ form, inputRefs, restoreFocus, theme, showPw, setShowPw, showPw2, setShowPw2 }) {
  const common = { form, inputRefs, restoreFocus, theme };
  const score = passwordScore(form.values.password);
  const st = STRENGTH[score];
  const confirm = form.values.confirmPassword;
  const match = confirm && confirm === form.values.password;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[
        <Field key="n" name="name" label="Nome completo" placeholder="Seu nome completo" required icon="user" {...common} />,
        <Field key="e" name="email" label="E-mail" type="email" placeholder="seu@email.com" required icon="mail" {...common} />,
        <Field key="p" name="phone" label="Telefone" type="tel" placeholder="(11) 99999-9999" required icon="phone" mask={formatPhone} {...common} />,
      ].map((el, i) => (
        <motion.div key={el.key} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.07 }}>{el}</motion.div>
      ))}

      <motion.div initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.26 }}>
        <Field name="password" label="Senha" placeholder="Mínimo 6 caracteres" required icon="lock" togglePassword={setShowPw} showPassword={showPw} {...common} />
        {/* medidor de força */}
        <div style={{ marginTop: 10 }} aria-live="polite">
          <div style={{ display: 'flex', gap: 5 }}>
            {[1, 2, 3, 4].map(n => (
              <motion.span key={n}
                animate={{ background: score >= n ? st.color : theme.line, boxShadow: score >= n ? `0 0 10px ${st.color}88` : '0 0 0 transparent' }}
                transition={{ duration: 0.3 }}
                style={{ flex: 1, height: 5, borderRadius: 99, display: 'block' }} />
            ))}
          </div>
          <p style={{ fontSize: '0.72rem', marginTop: 6, fontWeight: 700, color: score ? st.color : theme.textFaint, transition: 'color .3s' }}>
            {st.label}
          </p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.34 }}>
        <Field name="confirmPassword" label="Confirmar senha" placeholder="Repita a senha" required icon="lock" togglePassword={setShowPw2} showPassword={showPw2} {...common} />
        <AnimatePresence>
          {match && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              style={{ fontSize: '0.74rem', color: '#22D31B', marginTop: 6, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden' }}>
              <Icon name="check" size={13} strokeWidth={3} /> As senhas coincidem
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* ─── STEP 2 · MODO ─────────────────────────────────────────────── */
function StepMode({ mode, setMode, theme }) {
  const options = [
    { value: 'client', icon: 'client', title: 'Sou cliente', body: 'Quero contratar profissionais para meus serviços', accent: '#22D31B' },
    { value: 'worker', icon: 'worker', title: 'Sou prestador', body: 'Quero oferecer meus serviços e ganhar dinheiro', accent: '#FF7A00' },
  ];
  return (
    <div role="radiogroup" aria-label="Tipo de conta" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p style={{ fontSize: '0.85rem', color: theme.textMuted, textAlign: 'center', marginBottom: 4 }}>
        Como você quer começar? Você pode mudar depois nas configurações.
      </p>
      {options.map((opt, i) => {
        const active = mode === opt.value;
        return (
          <motion.button
            key={opt.value} type="button" role="radio" aria-checked={active}
            onClick={() => setMode(opt.value)}
            className="mode-card"
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}
            style={{
              width: '100%', padding: 18, borderRadius: 18, textAlign: 'left', cursor: 'pointer', position: 'relative', overflow: 'hidden',
              border: `2px solid ${active ? opt.accent : theme.line}`,
              background: active ? `${opt.accent}14` : theme.inputBg,
              boxShadow: active ? `0 14px 40px ${opt.accent}33, inset 0 0 30px ${opt.accent}10` : 'none',
              transition: 'border-color 0.25s, background 0.25s, box-shadow 0.25s',
              color: theme.text,
            }}
          >
            {active && <span className="mode-shine" style={{ '--c': opt.accent }} />}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, position: 'relative' }}>
              <motion.div
                animate={active ? { scale: [1, 1.15, 1], rotate: [0, -8, 0] } : { scale: 1, rotate: 0 }}
                transition={{ duration: 0.5 }}
                style={{ width: 52, height: 52, borderRadius: 16, background: active ? `${opt.accent}26` : theme.bgAlt, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
              >
                <Icon name={opt.icon} size={24} color={active ? opt.accent : theme.textMuted} />
              </motion.div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 800, fontSize: '1rem' }}>{opt.title}</p>
                <p style={{ fontSize: '0.8rem', color: theme.textMuted, marginTop: 2 }}>{opt.body}</p>
              </div>
              <div style={{
                width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                border: `2px solid ${active ? opt.accent : theme.line}`,
                background: active ? opt.accent : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
              }}>
                <AnimatePresence>
                  {active && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ display: 'flex' }}>
                      <Icon name="check" size={13} color="#fff" strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

const CATEGORY_OPTIONS = [
  ['limpeza', 'Limpeza'], ['eletrica', 'Elétrica'], ['pintura', 'Pintura'],
  ['encanamento', 'Encanamento'], ['jardinagem', 'Jardinagem'],
  ['informatica', 'Informática'], ['mudanca', 'Mudança'],
  ['reforma', 'Reforma'], ['cuidado-pessoal', 'Cuidado Pessoal'], ['aulas', 'Aulas'],
];

const NEIGHBORHOOD_MAP = {
  'Centro': [-23.7060, -46.3685],
  'Vila Nova': [-23.7032, -46.3642],
  'Jardim das Flores': [-23.7073, -46.3709],
};

/* ─── SELECT (styled) ───────────────────────────────────────────── */
function Select({ id, label, value, onChange, children, theme, optional }) {
  return (
    <div>
      <label htmlFor={id} style={{ fontSize: '0.8rem', fontWeight: 700, color: theme.text, display: 'block', marginBottom: 6 }}>
        {label} {optional && <span style={{ color: theme.textMuted, fontWeight: 500 }}>(opcional)</span>}
      </label>
      <select id={id} value={value} onChange={onChange} className="reg-input" style={{ paddingLeft: 14, cursor: 'pointer' }}>
        {children}
      </select>
    </div>
  );
}

/* ─── STEP 3 · DETALHES ─────────────────────────────────────────── */
function StepDetails({ mode, form, theme, toast }) {
  const isWorker = mode === 'worker';

  function onAvatar(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { toast('A foto precisa ter no máximo 2MB.', 'warning'); e.target.value = ''; return; }
    const r = new FileReader();
    r.onload = ev => form.handleChange('avatar_url', ev.target.result);
    r.readAsDataURL(f);
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <p style={{ fontSize: '0.85rem', color: theme.textMuted, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Icon name={isWorker ? 'worker' : 'mapPin'} size={15} color="#FF7A00" />
        {isWorker ? 'Conte sobre suas habilidades' : 'Onde você está?'}
      </p>

      {isWorker ? (
        <>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: theme.text, display: 'block', marginBottom: 8 }}>
              Foto de perfil <span style={{ color: theme.textMuted, fontWeight: 500 }}>(opcional)</span>
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div className="avatar-ring">
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: theme.bgAlt, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.5rem', color: theme.textMuted }}>
                  {form.values.avatar_url
                    ? <img src={form.values.avatar_url} alt="Prévia da foto de perfil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : (form.values.name?.charAt(0)?.toUpperCase() || '?')}
                </div>
              </div>
              <div>
                <input type="file" accept="image/*" id="reg-avatar" style={{ display: 'none' }} onChange={onAvatar} />
                <label htmlFor="reg-avatar" className="ghost-btn" style={{ color: theme.text }}>
                  <Icon name="camera" size={14} /> Selecionar foto
                </label>
                <p style={{ fontSize: '0.7rem', color: theme.textMuted, marginTop: 8 }}>JPG/PNG/WebP — máximo 2MB.</p>
              </div>
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: theme.text, display: 'block', marginBottom: 8 }}>Especialidade principal</span>
            <div role="radiogroup" aria-label="Especialidade principal" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORY_OPTIONS.map(([v, l]) => {
                const on = form.values.category === v;
                return (
                  <motion.button key={v} type="button" role="radio" aria-checked={on}
                    onClick={() => form.handleChange('category', v)}
                    whileHover={{ y: -2 }} whileTap={{ scale: 0.94 }}
                    animate={{ scale: on ? [1, 1.08, 1] : 1 }}
                    className={`cat-chip ${on ? 'on' : ''}`}>
                    {on && <Icon name="check" size={12} strokeWidth={3} />} {l}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="reg-bio" style={{ fontSize: '0.8rem', fontWeight: 700, color: theme.text, display: 'block', marginBottom: 6 }}>
              Bio profissional <span style={{ color: theme.textMuted, fontWeight: 500 }}>(opcional)</span>
            </label>
            <textarea id="reg-bio" value={form.values.bio} onChange={e => form.handleChange('bio', e.target.value)}
              placeholder="Ex: Eletricista com 10 anos de experiência. Atendo residências e comércios com qualidade e pontualidade..."
              rows={4} className="reg-input" style={{ padding: 14, resize: 'none' }} />
          </div>

          <div className="tip-card" style={{ '--c': '255,122,0' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 800, color: '#E86D00', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="sparkle" size={13} color="#E86D00" /> Dica
            </p>
            <p style={{ fontSize: '0.75rem', color: theme.textMuted, lineHeight: 1.6 }}>
              Quanto mais detalhada sua bio, mais clientes você atrai. Mencione experiência, certificações e diferenciais.
            </p>
          </div>

          <Select id="reg-neighborhood" label="Localização (bairro)" value={form.values.neighborhood} theme={theme} onChange={e => {
            const v = e.target.value;
            form.handleChange('neighborhood', v);
            if (NEIGHBORHOOD_MAP[v]) { form.handleChange('lat', NEIGHBORHOOD_MAP[v][0]); form.handleChange('lng', NEIGHBORHOOD_MAP[v][1]); }
          }}>
            <option value="">Selecione o bairro...</option>
            <option value="Centro">Centro</option>
            <option value="Vila Nova">Vila Nova</option>
            <option value="Jardim das Flores">Jardim das Flores</option>
          </Select>
          <p style={{ fontSize: '0.7rem', color: theme.textMuted, marginTop: -8 }}>Usada para posicionar seu marcador no mapa.</p>
        </>
      ) : (
        <>
          <div>
            <label htmlFor="reg-city" style={{ fontSize: '0.8rem', fontWeight: 700, color: theme.text, display: 'block', marginBottom: 6 }}>
              Cidade / Bairro <span style={{ color: theme.textMuted, fontWeight: 500 }}>(opcional)</span>
            </label>
            <div className="reg-field" style={{ position: 'relative' }}>
              <span className="reg-icon" style={{ position: 'absolute', left: 14, top: 14, color: theme.textFaint, display: 'flex', pointerEvents: 'none' }}><Icon name="mapPin" size={16} /></span>
              <input id="reg-city" value={form.values.city} onChange={e => form.handleChange('city', e.target.value)} placeholder="Ex: São Paulo, Moema"
                className="reg-input" style={{ paddingLeft: 42 }} />
            </div>
          </div>
          <Select id="reg-referral" label="Como nos encontrou?" optional value={form.values.referral} onChange={e => form.handleChange('referral', e.target.value)} theme={theme}>
            <option value="">Selecione...</option>
            <option value="indicacao">Indicação de amigo</option>
            <option value="instagram">Instagram</option>
            <option value="google">Google</option>
            <option value="escola">Escola / Faculdade</option>
            <option value="outro">Outro</option>
          </Select>

          <div className="tip-card" style={{ '--c': '34,211,27' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 800, color: '#1E9E1A', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="leaf" size={13} color="#1E9E1A" /> Bônus de boas-vindas
            </p>
            <p style={{ fontSize: '0.75rem', color: theme.textMuted, lineHeight: 1.6 }}>
              Ao criar sua conta você já ganha <strong>150 Folhas</strong> — a moeda de desconto do MoviPay — para usar no seu primeiro pedido.
            </p>
          </div>
        </>
      )}
    </motion.div>
  );
}

const TERMS_BY_MODE = {
  client: {
    title: 'Termos de uso do cliente',
    intro: 'Ao criar sua conta como cliente no MoviPay, você declara que leu e aceita as regras abaixo.',
    items: [
      'Você usará a plataforma para contratar serviços de forma responsável, clara e com informações verdadeiras sobre sua localização e necessidades.',
      'É responsabilidade do cliente confirmar prazo, valor, endereço e condições do serviço antes de autorizar qualquer contratação.',
      'O MoviPay atua como intermediador de contato e organização do processo; não é responsável por serviços realizados entre clientes e prestadores fora do uso da plataforma.',
      'Você concorda em respeitar as regras de conduta, comunicação ética e pagamento acordado dentro do aplicativo.',
      'A plataforma pode exigir verificação de dados e pode cancelar contas que realizarem fraude, abuso, assédio ou atividades incompatíveis com a comunidade.',
    ],
    footer: 'Ao continuar, você confirma que compreende os termos de uso e a responsabilidade de utilizar o MoviPay com ética e respeito.',
  },
  worker: {
    title: 'Termos de uso do prestador',
    intro: 'Ao criar sua conta como prestador no MoviPay, você declara que aceita as regras de prestação e uso da plataforma.',
    items: [
      'Você se compromete a informar dados reais sobre sua profissão, experiência, disponibilidade e localização, além de manter o perfil atualizado.',
      'É responsabilidade do prestador prestar serviços com profissionalismo, honestidade, pontualidade e respeito ao cliente e ao ambiente de trabalho.',
      'O MoviPay é uma plataforma de conexão e gestão de oportunidades; as negociações, valores, prazos e execução do serviço são de responsabilidade do prestador e do cliente.',
      'Você concorda em seguir as regras de comunicação, qualidade, segurança e ética da comunidade MoviPay, sem práticas abusivas, assédio ou fraude.',
      'A plataforma pode remover, sinalizar ou suspender perfis que apresentarem comportamento incompatível com os termos, avaliações fraudulentas ou dados falsos.',
    ],
    footer: 'Ao concluir o cadastro, você confirma que aceita estas condições para atuar como prestador no MoviPay.',
  },
};

function StepTerms({ mode, theme, termsAccepted, setTermsAccepted, accent }) {
  const terms = TERMS_BY_MODE[mode === 'worker' ? 'worker' : 'client'];
  const [read, setRead] = useState(0);

  function onScroll(e) {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    setRead(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 100);
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="tip-card" style={{ '--c': mode === 'worker' ? '255,122,0' : '34,211,27', padding: 16 }}>
        <p style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', color: mode === 'worker' ? '#E86D00' : '#1E9E1A', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icon name="doc" size={14} /> {terms.title}
        </p>
        <p style={{ fontSize: '0.84rem', color: theme.textMuted, lineHeight: 1.7, margin: 0 }}>{terms.intro}</p>
      </div>

      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 14, right: 14, height: 3, borderRadius: 3, background: theme.line, overflow: 'hidden', zIndex: 1 }}>
          <motion.div animate={{ width: `${read}%` }} transition={{ duration: 0.15 }} style={{ height: '100%', background: accent, boxShadow: `0 0 10px ${accent}` }} />
        </div>
        <div onScroll={onScroll} tabIndex={0} aria-label="Texto dos termos de uso"
          style={{ border: `1px solid ${theme.line}`, borderRadius: 14, background: theme.inputBg, padding: '20px 16px 16px', maxHeight: 230, overflowY: 'auto' }}>
          <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {terms.items.map(item => (
              <li key={item} style={{ fontSize: '0.78rem', lineHeight: 1.7, color: theme.textMuted }}>{item}</li>
            ))}
          </ul>
          <p style={{ fontSize: '0.78rem', color: theme.textMuted, lineHeight: 1.7, borderTop: `1px solid ${theme.line}`, paddingTop: 14, marginTop: 14 }}>
            {terms.footer}
          </p>
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: theme.bgAlt, border: `1px solid ${termsAccepted ? accent : theme.line}`, borderRadius: 12, padding: 12, cursor: 'pointer', transition: 'border-color .25s' }}>
        <input type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
        <span className={`check-box ${termsAccepted ? 'on' : ''}`} style={{ marginTop: 1 }}>
          <AnimatePresence>
            {termsAccepted && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ display: 'flex' }}>
                <Icon name="check" size={13} color="#fff" strokeWidth={3} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <span style={{ fontSize: '0.8rem', color: theme.text, lineHeight: 1.5 }}>
          Li e aceito os termos de uso do MoviPay para conta de {mode === 'worker' ? 'prestador' : 'cliente'}.
        </span>
      </label>
    </motion.div>
  );
}

const stepVariants = {
  enter: dir => ({ opacity: 0, x: dir > 0 ? 40 : -40, filter: 'blur(4px)' }),
  center: { opacity: 1, x: 0, filter: 'blur(0px)' },
  exit: dir => ({ opacity: 0, x: dir > 0 ? -40 : 40, filter: 'blur(4px)' }),
};

/* ─── EXPLOSÃO DE CONFETE (tela de sucesso) ─────────────────────── */
function Burst() {
  const [pieces] = useState(() => Array.from({ length: 34 }, (_, i) => {
    const a = (i / 34) * Math.PI * 2 + Math.random() * 0.4;
    const d = 90 + Math.random() * 140;
    return { id: i, x: Math.cos(a) * d, y: Math.sin(a) * d, r: Math.random() * 540, s: 5 + Math.random() * 7, c: ['#FF7A00', '#22D31B', '#FFB347'][i % 3], round: i % 2 === 0 };
  }));
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '50%', top: 42, pointerEvents: 'none' }}>
      {pieces.map(p => (
        <motion.span key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: [1, 1, 0], scale: 1, rotate: p.r }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ position: 'absolute', width: p.s, height: p.s, borderRadius: p.round ? '50%' : 2, background: p.c }} />
      ))}
    </div>
  );
}

/* ─── PAGE ──────────────────────────────────────────────────────── */
export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const { darkMode, toggleDarkMode } = useTheme();
  const reduceMotion = useReducedMotion();
  const [motionReady, setMotionReady] = useState(false);
  const shakeControls = useAnimationControls();
  const motionDisabled = motionReady && reduceMotion;

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [mode, setMode] = useState('client');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [success, setSuccess] = useState(false);
  const [particles, setParticles] = useState([]);
  const inputRefs = useRef({});

  useEffect(() => {
    setMotionReady(true);
  }, []);

  function shake() {
    if (!reduceMotion) void shakeControls.start({ x: [0, -12, 11, -8, 6, -3, 0], transition: { duration: 0.5 } });
  }

  const theme = darkMode ? {
    bg: '#081408', grid: 'rgba(34,211,27,0.07)',
    glowOrange: 'rgba(255,122,0,0.16)', glowGreen: 'rgba(34,211,27,0.16)',
    navBg: 'rgba(8,20,8,0.7)', navBorder: 'rgba(34,211,27,0.15)',
    text: '#FFFFFF', textMuted: '#8FB88F', textFaint: '#4F7350',
    cardBg: 'rgba(14,30,14,0.78)', line: 'rgba(34,211,27,0.2)',
    bgAlt: 'rgba(8,20,8,0.75)', inputBg: 'rgba(8,20,8,0.85)', inputText: '#FFFFFF',
    errorBg: 'rgba(255,90,90,0.08)', errorBorder: 'rgba(255,90,90,0.45)', errorText: '#FF8A8A',
    glass: 'rgba(18,36,18,0.62)', glassBorder: 'rgba(34,211,27,0.22)',
  } : {
    bg: '#FFFBF5', grid: 'rgba(18,38,27,0.06)',
    glowOrange: 'rgba(255,122,0,0.18)', glowGreen: 'rgba(34,211,27,0.16)',
    navBg: 'rgba(255,255,255,0.7)', navBorder: 'rgba(34,211,27,0.15)',
    text: '#12261B', textMuted: '#5C7568', textFaint: '#93A79B',
    cardBg: 'rgba(255,255,255,0.8)', line: 'rgba(18,38,27,0.14)',
    bgAlt: 'rgba(241,234,217,0.55)', inputBg: 'rgba(255,255,255,0.95)', inputText: '#12261B',
    errorBg: '#FEF2F2', errorBorder: '#FCA5A5', errorText: '#DC2626',
    glass: 'rgba(255,255,255,0.75)', glassBorder: 'rgba(255,122,0,0.2)',
  };

  const isWorker = mode === 'worker';
  const accent = isWorker ? '#FF7A00' : '#22D31B';
  const accentSoft = isWorker ? '#FFB347' : '#5BE84F';
  const accentRgb = isWorker ? '255,122,0' : '34,211,27';

  const form = useForm(
    { name: '', email: '', phone: '', password: '', confirmPassword: '', bio: '', city: '', category: 'limpeza', referral: '', avatar_url: '', lat: null, lng: null, neighborhood: '' },
    {
      name: [rules.required(), rules.minLength(2, 'Nome muito curto')],
      email: [rules.required(), rules.email()],
      phone: [rules.required('Telefone obrigatório')],
      password: [rules.required(), rules.minLength(6)],
      confirmPassword: [rules.required('Confirme a senha'), (v, all) => v !== all.password ? 'As senhas não coincidem' : ''],
    }
  );

  /* partículas (só no cliente) */
  useEffect(() => {
    if (reduceMotion) return;
    setParticles(Array.from({ length: 26 }, (_, i) => ({
      id: i, left: Math.random() * 100, size: 3 + Math.random() * 6,
      dur: 9 + Math.random() * 12, delay: -Math.random() * 20, color: i % 2 ? '#FF7A00' : '#22D31B',
    })));
  }, [reduceMotion]);

  /* spotlight do mouse */
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 120, damping: 20 });
  const sy = useSpring(my, { stiffness: 120, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${sx}px ${sy}px, rgba(255,122,0,0.16), rgba(34,211,27,0.08) 45%, transparent 70%)`;
  useEffect(() => {
    if (reduceMotion) return;
    const move = e => { if (e.pointerType !== 'mouse') return; mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [mx, my, reduceMotion]);

  /* tilt 3D do card (suave, pois o card tem muitos campos) */
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotX = useSpring(useTransform(ty, [-0.5, 0.5], [3.5, -3.5]), { stiffness: 150, damping: 18 });
  const rotY = useSpring(useTransform(tx, [-0.5, 0.5], [-3.5, 3.5]), { stiffness: 150, damping: 18 });
  function onCardMove(e) {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    tx.set((e.clientX - r.left) / r.width - 0.5);
    ty.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onCardLeave() { tx.set(0); ty.set(0); }

  /* parallax do palco lateral */
  const px = useSpring(0, { stiffness: 110, damping: 22 });
  const py = useSpring(0, { stiffness: 110, damping: 22 });
  function moveStage(e) {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const f = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - f.left) / f.width - 0.5) * 30);
    py.set(((e.clientY - f.top) / f.height - 0.5) * 22);
  }
  function resetStage() { px.set(0); py.set(0); }

  function restoreFocus(name) {
    requestAnimationFrame(() => {
      const input = inputRefs.current[name];
      if (!input) return;
      if (document.activeElement !== input) {
        input.focus();
        const len = input.value?.length || 0;
        if (['text', 'search', 'tel', 'url', 'password'].includes(input.type)) {
          input.setSelectionRange(len, len);
        }
      }
    });
  }

  function validateStep0() {
    ['name', 'email', 'phone', 'password', 'confirmPassword'].forEach(f => form.handleBlur(f));
    const v = form.values;
    if (!v.name?.trim() || v.name.length < 2) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return false;
    if (!v.phone?.trim()) return false;
    if (!v.password || v.password.length < 6) return false;
    if (v.confirmPassword !== v.password) return false;
    return true;
  }

  function goNext() {
    if (step === 0 && !validateStep0()) {
      shake();
      toast('Preencha todos os campos corretamente', 'warning');
      return;
    }
    if (step === 3 && !termsAccepted) {
      shake();
      toast('Você precisa aceitar os termos para finalizar o cadastro.', 'warning');
      return;
    }
    setDir(1);
    setStep(s => s + 1);
  }
  function goBack() { setDir(-1); setStep(s => s - 1); }

  async function handleSubmit() {
    if (!termsAccepted) {
      shake();
      toast('Você precisa aceitar os termos para criar sua conta.', 'warning');
      return;
    }
    try {
      setLoading(true);
      await register({
        name: form.values.name, email: form.values.email, password: form.values.password, mode,
        phone: form.values.phone, bio: form.values.bio, city: form.values.city,
        avatar_url: form.values.avatar_url, lat: form.values.lat, lng: form.values.lng,
        neighborhood: form.values.neighborhood, category: form.values.category,
        accepted_terms: true,
        terms_version: '2026.09.23',
      });
      setSuccess(true);
      toast('Conta criada! Bem-vindo ao MoviPay', 'success');
    } catch (err) {
      shake();
      toast(err?.response?.data?.error || 'Erro ao criar conta', 'error');
    } finally {
      setLoading(false);
    }
  }

  const sidePanels = [
    { icon: 'user', title: 'Bem-vindo ao radar', body: 'Preencha seus dados e comece a pedir ou oferecer serviços em minutos.',
      chips: [{ i: 'bolt', t: 'Cadastro rápido' }, { i: 'shield', t: 'Dados protegidos' }, { i: 'swap', t: 'Troque de modo depois' }] },
    { icon: isWorker ? 'worker' : 'client', title: 'Cliente ou prestador?', body: 'Escolha como quer começar — dá para trocar de modo depois, sem perder nada.',
      chips: [{ i: 'client', t: 'Contratar serviços' }, { i: 'worker', t: 'Oferecer serviços' }, { i: 'swap', t: 'Mude quando quiser' }] },
    { icon: 'sparkle', title: 'Quase lá!', body: isWorker ? 'Detalhes de perfil ajudam clientes a te encontrar mais rápido.' : 'Só mais um passo e seu perfil está pronto.',
      chips: isWorker
        ? [{ i: 'camera', t: 'Foto de perfil' }, { i: 'sparkle', t: 'Bio que atrai clientes' }, { i: 'mapPin', t: 'Seu bairro no mapa' }]
        : [{ i: 'mapPin', t: 'Sua cidade' }, { i: 'leaf', t: 'Folhas de boas-vindas' }, { i: 'sparkle', t: 'Perfil pronto' }] },
    { icon: 'shield', title: 'Termos e regras', body: 'A última etapa confirma as regras do MoviPay para sua conta e para a comunidade.',
      chips: [{ i: 'doc', t: 'Regras claras' }, { i: 'shield', t: 'Comunidade segura' }, { i: 'check', t: 'Versão registrada' }] },
  ];
  const panel = sidePanels[step];
  const chipPos = [
    { top: 6, left: 0 },
    { top: 96, right: 0 },
    { bottom: 6, left: 34 },
  ];

  const titles = ['Criar sua conta', 'Qual é o seu perfil?', 'Últimos detalhes', 'Termos de uso'];
  const subtitles = ['Passo 1 de 4 — Dados básicos', 'Passo 2 de 4 — você pode mudar depois', 'Passo 3 de 4 — quase lá!', 'Passo 4 de 4 — aceite as regras'];

  return (
    <MotionConfig reducedMotion="user">
    <div className="reg-page" style={{ '--accent': accent, '--accent-soft': accentSoft, '--accent-rgb': accentRgb, minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', background: theme.bg, color: theme.text, fontFamily: 'Inter, sans-serif', transition: 'background .4s ease, color .4s ease' }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }

        @keyframes gridMove { from { background-position: 0 0; } to { background-position: 48px 48px; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes spinRev { to { transform: rotate(-360deg); } }
        @keyframes riseUp {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          10% { opacity: .8; } 90% { opacity: .6; }
          100% { transform: translateY(-110vh) scale(.4); opacity: 0; }
        }
        @keyframes aurora {
          0% { transform: translate(0,0) scale(1) rotate(0deg); }
          50% { transform: translate(60px,-40px) scale(1.25) rotate(25deg); }
          100% { transform: translate(0,0) scale(1) rotate(0deg); }
        }
        @keyframes lightWave {
          from { transform: translate3d(-10%, 6%, 0) rotate(-12deg); }
          to { transform: translate3d(12%, -8%, 0) rotate(14deg); }
        }
        @keyframes gradientText { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        @keyframes pulseRing { 0% { transform: scale(.8); opacity: .7; } 100% { transform: scale(2.2); opacity: 0; } }
        @keyframes logoFloat { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-14px) rotate(1.5deg); } }
        @keyframes logoGlow { from { transform: translate(-5%,3%) scale(.9); opacity: .6; } to { transform: translate(7%,-5%) scale(1.12); opacity: 1; } }
        @keyframes shine { from { transform: translateX(-120%) skewX(-20deg); } to { transform: translateX(320%) skewX(-20deg); } }
        @keyframes scan { 0% { top: -10%; opacity: 0; } 15% { opacity: .9; } 85% { opacity: .9; } 100% { top: 110%; opacity: 0; } }

        .grid-bg {
          position: absolute; inset: 0; z-index: 0; pointer-events: none;
          background-image: linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px);
          background-size: 48px 48px; animation: gridMove 6s linear infinite;
          -webkit-mask-image: radial-gradient(ellipse at center, #000 30%, transparent 78%);
                  mask-image: radial-gradient(ellipse at center, #000 30%, transparent 78%);
        }
        .light-wave {
          position: absolute; inset: -65% -40%; pointer-events: none;
          background: radial-gradient(ellipse at 36% 52%, rgba(255,154,64,.15), transparent 46%), radial-gradient(ellipse at 64% 42%, rgba(34,211,27,.12), transparent 45%);
          animation: lightWave 13s ease-in-out infinite alternate;
        }
        .particle { position: absolute; bottom: -20px; border-radius: 50%; animation: riseUp linear infinite; filter: blur(.5px); }
        .aurora { position: absolute; border-radius: 50%; filter: blur(70px); animation: aurora 14s ease-in-out infinite; }

        .grad-text {
          background: linear-gradient(90deg, #FF7A00, #FFB347, #22D31B, #FF7A00); background-size: 200% auto;
          -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent;
          animation: gradientText 4s linear infinite;
        }

        .reg-layout {
          position: relative; z-index: 2; width: 100%; max-width: 1280px; flex: 1; margin: 0 auto;
          padding: 32px clamp(20px, 5vw, 72px) 56px;
          display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 460px);
          align-items: center; gap: clamp(32px, 6vw, 96px);
        }
        .reg-aside { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; min-width: 0; }
        .reg-form-side { min-width: 0; width: 100%; }
        @media (max-width: 900px) {
          .reg-layout { grid-template-columns: minmax(0, 1fr); max-width: 520px; padding-top: 20px; }
          .reg-aside { display: none; }
        }

        .stage { position: relative; width: min(100%, 440px); height: 330px; }
        .stage::before {
          content: ''; position: absolute; inset: 6% 4%; border-radius: 50%; z-index: 0; pointer-events: none;
          background: radial-gradient(ellipse at 34% 38%, rgba(var(--accent-rgb), .36), transparent 64%), radial-gradient(ellipse at 68% 64%, rgba(255,154,64,.22), transparent 65%);
          filter: blur(28px); animation: logoGlow 7s ease-in-out infinite alternate;
        }
        .logo-big { animation: logoFloat 6s ease-in-out infinite; filter: drop-shadow(0 16px 26px rgba(83,44,18,.2)); }

        .glass-chip {
          position: absolute; display: flex; align-items: center; gap: 10; z-index: 2;
          background: ${theme.glass}; border: 1px solid ${theme.glassBorder};
          backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
          border-radius: 16px; padding: 10px 14px; white-space: nowrap;
          box-shadow: 0 14px 40px rgba(0,0,0,${darkMode ? .35 : .08});
          font-size: .8rem; font-weight: 800; gap: 10px;
        }

        .card-border { position: relative; border-radius: 28px; padding: 2px; overflow: hidden; }
        .card-border::before {
          content: ''; position: absolute; left: 50%; top: 50%; width: 220%; aspect-ratio: 1; transform: translate(-50%, -50%);
          background: conic-gradient(from 0deg, transparent 0 52%, var(--accent) 68%, #FFB347 80%, #22D31B 90%, transparent 100%);
          animation: spin 5s linear infinite;
        }
        .card-inner { position: relative; border-radius: 26px; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); overflow: hidden; }
        .card-scan {
          position: absolute; left: 0; right: 0; height: 90px; pointer-events: none; z-index: 0;
          background: linear-gradient(180deg, transparent, rgba(var(--accent-rgb), .08), transparent);
          animation: scan 7s ease-in-out infinite;
        }

        .reg-input {
          width: 100%; background: ${theme.inputBg}; color: ${theme.inputText};
          border: 1.5px solid ${theme.line}; border-radius: 12px; padding: 13px 14px;
          font-size: .9rem; font-family: inherit; outline: none;
          transition: border-color .2s, box-shadow .2s, background .4s;
        }
        .reg-input::placeholder { color: ${theme.textFaint}; }
        .reg-input:focus { border-color: var(--accent); box-shadow: 0 0 0 4px rgba(var(--accent-rgb), .14), 0 6px 20px rgba(var(--accent-rgb), .12); }
        .reg-input.has-error { border-color: ${theme.errorBorder}; background: ${theme.errorBg}; }
        .reg-icon { transition: color .2s, transform .3s; }
        .reg-field:focus-within .reg-icon { color: var(--accent) !important; transform: scale(1.15) rotate(-6deg); }

        .btn-primary {
          position: relative; overflow: hidden; flex: 1; border: none; cursor: pointer; color: #fff; font-weight: 800;
          background: linear-gradient(135deg, var(--accent), var(--accent-soft)); border-radius: 14px; padding: 14px 0; font-size: .92rem;
          box-shadow: 0 8px 24px rgba(var(--accent-rgb), .38); display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: transform .2s, box-shadow .2s, opacity .2s, background .4s;
        }
        .btn-primary::before { content: ''; position: absolute; top: 0; left: -75%; width: 50%; height: 100%; background: linear-gradient(120deg, transparent, rgba(255,255,255,.5), transparent); transform: skewX(-20deg); transition: left .6s ease; }
        .btn-primary:hover::before, .btn-primary:focus-visible::before { left: 130%; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 14px 34px rgba(var(--accent-rgb), .5); }
        .btn-primary:hover .btn-arrow { transform: translateX(5px); }
        .btn-arrow { transition: transform .25s; display: flex; }
        .btn-primary:disabled { opacity: .65; cursor: default; transform: none; }

        .ghost-btn {
          display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-weight: 700; font-size: .82rem;
          background: ${theme.inputBg}; border: 1.5px solid ${theme.line}; border-radius: 12px; padding: 9px 14px;
          transition: border-color .2s, transform .2s, box-shadow .2s;
        }
        .ghost-btn:hover { border-color: var(--accent); transform: translateY(-2px); box-shadow: 0 8px 20px rgba(var(--accent-rgb), .14); }

        .avatar-ring { position: relative; width: 78px; height: 78px; padding: 3px; border-radius: 50%; flex-shrink: 0; }
        .avatar-ring::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(#FF7A00, #FFB347, #22D31B, #FF7A00); animation: spin 4s linear infinite; }
        .avatar-ring > div { position: relative; }

        .cat-chip {
          display: inline-flex; align-items: center; gap: 5px; cursor: pointer; font-family: inherit; font-size: .78rem; font-weight: 700;
          padding: 8px 13px; border-radius: 999px; color: ${theme.textMuted}; background: ${theme.inputBg}; border: 1.5px solid ${theme.line};
          transition: background .2s, border-color .2s, color .2s, box-shadow .2s;
        }
        .cat-chip:hover { border-color: var(--accent); color: ${theme.text}; }
        .cat-chip.on { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: 0 6px 18px rgba(var(--accent-rgb), .4); }

        .tip-card { background: rgba(var(--c), .08); border: 1px solid rgba(var(--c), .26); border-radius: 14px; padding: 14px; position: relative; overflow: hidden; }
        .tip-card::after { content: ''; position: absolute; top: 0; left: 0; width: 40%; height: 100%; background: linear-gradient(120deg, transparent, rgba(var(--c), .12), transparent); animation: shine 5s ease-in-out infinite; }

        .mode-shine { position: absolute; top: 0; left: 0; width: 35%; height: 100%; pointer-events: none; background: linear-gradient(120deg, transparent, color-mix(in srgb, var(--c) 25%, transparent), transparent); animation: shine 3.2s ease-in-out infinite; }

        .check-box { width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid ${theme.line}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: background .2s, border-color .2s, box-shadow .2s; }
        .check-box.on { background: var(--accent); border-color: var(--accent); box-shadow: 0 0 14px rgba(var(--accent-rgb), .55); }

        .theme-toggle { width: 40px; height: 40px; border-radius: 50%; background: ${darkMode ? '#182A18' : '#FFFFFF'}; border: 1px solid ${darkMode ? 'rgba(34,211,27,.3)' : 'rgba(34,211,27,.35)'}; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .4s, border-color .4s, transform .2s; }
        .theme-toggle:hover { transform: scale(1.1) rotate(-12deg); }
        .nav-link { color: ${theme.textMuted}; font-weight: 600; font-size: .9rem; text-decoration: none; transition: color .2s; position: relative; }
        .nav-link::after { content: ''; position: absolute; left: 0; bottom: -4px; height: 2px; width: 0; background: #FF7A00; transition: width .25s; }
        .nav-link:hover { color: #FF7A00; }
        .nav-link:hover::after { width: 100%; }

        @media (prefers-reduced-motion: reduce) {
          .reg-page *, .reg-page *::before, .reg-page *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      {/* ── Fundo ── */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div className="grid-bg" />
        <div className="light-wave" />
        <div className="aurora" style={{ top: '-12%', left: '-6%', width: 460, height: 460, background: theme.glowOrange }} />
        <div className="aurora" style={{ bottom: '-14%', right: '-4%', width: 520, height: 520, background: theme.glowGreen, animationDelay: '-5s' }} />
        <div className="aurora" style={{ top: '40%', left: '45%', width: 320, height: 320, background: theme.glowOrange, animationDelay: '-9s', opacity: 0.6 }} />
        {motionReady && !reduceMotion && particles.map(p => (
          <span key={p.id} className="particle" style={{ left: `${p.left}%`, width: p.size, height: p.size, background: p.color, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, opacity: 0.7 }} />
        ))}
        {motionReady && !reduceMotion && <motion.div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', background: spotlight }} />}
        {motionReady && !reduceMotion && <FallingLeaves />}
      </div>

      {/* ── Navbar ── */}
      <motion.nav
        initial={{ y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        style={{ position: 'relative', zIndex: 3, background: theme.navBg, backdropFilter: 'blur(14px)', borderBottom: `1px solid ${theme.navBorder}`, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 clamp(12px, 4vw, 24px)', flexShrink: 0, transition: 'background .4s, border-color .4s' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <motion.img src="/img/logo.png" alt="MoviPay" style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
            whileHover={{ scale: 1.15, rotate: 360 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} />
          <span style={{ fontWeight: 900, fontSize: '1.1rem' }}>
            <span style={{ color: '#FF7A00' }}>Movi</span><span style={{ color: '#22D31B' }}>Pay</span>
          </span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <button type="button" onClick={toggleDarkMode} className="theme-toggle"
            aria-label={darkMode ? 'Ativar modo claro' : 'Ativar modo noturno'} title={darkMode ? 'Modo claro' : 'Modo noturno'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={darkMode ? 'sun' : 'moon'} initial={{ opacity: 0, rotate: -90, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: 90, scale: 0.6 }} transition={{ duration: 0.25 }} style={{ display: 'flex' }}>
                <Icon name={darkMode ? 'sun' : 'moon'} size={18} color={darkMode ? '#FFB347' : '#FF7A00'} />
              </motion.span>
            </AnimatePresence>
          </button>
          <Link href="/login" className="nav-link">Entrar</Link>
        </div>
      </motion.nav>

      <main className="reg-layout">

        {/* ── LADO ESQUERDO: palco que muda por etapa ── */}
        <aside className="reg-aside" aria-hidden="true" onPointerMove={moveStage} onPointerLeave={resetStage}>
          <motion.div style={motionDisabled ? undefined : { x: px, y: py }} className="stage">
            {/* órbitas */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 270, height: 270, marginLeft: -135, marginTop: -135, borderRadius: '50%', border: `1.5px dashed ${theme.glassBorder}`, animation: 'spin 24s linear infinite', zIndex: 1 }}>
              <span style={{ position: 'absolute', top: -7, left: '50%', width: 14, height: 14, marginLeft: -7, borderRadius: '50%', background: accent, boxShadow: `0 0 18px ${accent}`, transition: 'background .4s, box-shadow .4s' }} />
              <span style={{ position: 'absolute', bottom: -5, left: '28%', width: 10, height: 10, borderRadius: '50%', background: '#FFB347', boxShadow: '0 0 14px #FFB347' }} />
            </div>
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 186, height: 186, marginLeft: -93, marginTop: -93, borderRadius: '50%', border: `1.5px solid ${theme.glassBorder}`, animation: 'spinRev 15s linear infinite', zIndex: 1 }}>
              <span style={{ position: 'absolute', top: '50%', right: -6, width: 11, height: 11, marginTop: -5, borderRadius: '50%', background: accentSoft, boxShadow: `0 0 14px ${accentSoft}` }} />
            </div>

            {/* logo central */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 132, height: 132, marginLeft: -66, marginTop: -66, zIndex: 2 }}>
              <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${accent}`, animation: 'pulseRing 2.6s ease-out infinite' }} />
              <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid #22D31B', animation: 'pulseRing 2.6s ease-out infinite', animationDelay: '1.3s' }} />
              <img src="/img/logo.png" alt="" className="logo-big" style={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>

            {/* chips flutuantes (mudam por etapa) */}
            <AnimatePresence mode="wait">
              <motion.div key={step} style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
                {panel.chips.map((c, i) => (
                  <motion.div key={c.t} className="glass-chip" style={chipPos[i]}
                    initial={{ opacity: 0, scale: 0.7, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: motionDisabled ? 0 : [0, i % 2 ? 10 : -10, 0] }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ opacity: { duration: 0.35, delay: i * 0.1 }, scale: { type: 'spring', stiffness: 200, damping: 14, delay: i * 0.1 }, y: { duration: 5 + i, repeat: Infinity, ease: 'easeInOut' } }}>
                    <span style={{ width: 32, height: 32, borderRadius: 10, background: `rgba(${accentRgb},.16)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={c.i} size={16} color={accent} />
                    </span>
                    {c.t}
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.45 }} style={{ maxWidth: 380, marginTop: 8 }}>
              <h2 style={{ fontWeight: 900, fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 12 }}>
                {panel.title.split(' ').slice(0, -1).join(' ')}{' '}
                <span className="grad-text">{panel.title.split(' ').slice(-1)}</span>
              </h2>
              <p style={{ color: theme.textMuted, fontSize: '0.95rem', lineHeight: 1.7 }}>{panel.body}</p>
            </motion.div>
          </AnimatePresence>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 26 }}>
            {STEPS.map((_, i) => (
              <motion.span key={i} animate={{ width: i === step ? 28 : 8, background: i <= step ? accent : theme.line, boxShadow: i === step ? `0 0 14px ${accent}` : '0 0 0 transparent' }} transition={{ duration: 0.3 }} style={{ height: 8, borderRadius: 99, display: 'block' }} />
            ))}
          </div>
        </aside>

        {/* ── LADO DIREITO: formulário ── */}
        <motion.section className="reg-form-side" style={{ perspective: 1000 }} aria-label="Criar conta"
          initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 110, damping: 16, delay: 0.1 }}>

          {success ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              style={{ position: 'relative', textAlign: 'center', padding: '70px 20px' }}>
              <Burst />
              <div style={{ position: 'relative', width: 96, height: 96, margin: '0 auto 22px' }}>
                <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${accent}`, animation: 'pulseRing 2s ease-out infinite' }} />
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 10, delay: 0.1 }}
                  style={{ width: 96, height: 96, borderRadius: '50%', background: `rgba(${accentRgb},.16)`, border: `2px solid ${accent}`, boxShadow: `0 0 40px rgba(${accentRgb},.45)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <motion.svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <motion.polyline points="20 6 9 17 4 12" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.4 }} />
                  </motion.svg>
                </motion.div>
              </div>
              <h2 style={{ fontWeight: 900, fontSize: '1.8rem', marginBottom: 8, letterSpacing: '-0.02em' }}>Conta <span className="grad-text">criada!</span></h2>
              <p style={{ color: theme.textMuted, fontSize: '0.92rem' }}>Redirecionando para o seu painel…</p>
            </motion.div>
          ) : (
            <>
              {/* indicador de etapas */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 22 }} role="list" aria-label="Progresso do cadastro">
                {STEPS.map((s, i) => (
                  <div key={s} role="listitem" aria-current={i === step ? 'step' : undefined} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
                    <motion.div animate={{ background: i <= step ? accent : theme.line, color: i <= step ? '#fff' : theme.textMuted, boxShadow: i === step ? `0 0 0 5px rgba(${accentRgb},.18), 0 0 18px rgba(${accentRgb},.55)` : '0 0 0 0 transparent' }}
                      style={{ width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 800, flexShrink: 0 }}>
                      {i < step ? <Icon name="check" size={13} color="#fff" strokeWidth={3} /> : i + 1}
                    </motion.div>
                    <span style={{ marginLeft: 8, fontSize: '0.72rem', fontWeight: 700, color: i === step ? theme.text : theme.textMuted, whiteSpace: 'nowrap' }}>{s}</span>
                    {i < STEPS.length - 1 && (
                      <div style={{ flex: 1, height: 2, margin: '0 10px', borderRadius: 2, background: theme.line, overflow: 'hidden', minWidth: 10 }}>
                        <motion.div animate={{ width: i < step ? '100%' : '0%' }} transition={{ duration: 0.4 }} style={{ height: '100%', background: accent, boxShadow: `0 0 8px ${accent}` }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <motion.div animate={shakeControls}>
                <motion.div className="card-border" onPointerMove={onCardMove} onPointerLeave={onCardLeave}
                  style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', boxShadow: darkMode ? '0 30px 80px rgba(0,0,0,0.45)' : `0 30px 70px rgba(${accentRgb},0.16)` }}>
                  <div className="card-inner" style={{ background: theme.cardBg, transition: 'background .4s' }}>
                    <span className="card-scan" aria-hidden="true" />
                    <motion.div animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.4 }}
                      style={{ height: 3, background: `linear-gradient(90deg, ${accent}, ${accentSoft})`, boxShadow: `0 0 12px ${accent}`, position: 'relative' }} />

                    <div style={{ padding: '28px 26px', position: 'relative' }}>
                      <AnimatePresence mode="wait" custom={dir}>
                        <motion.div key={step} custom={dir} variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.28 }}>
                          <h1 style={{ fontWeight: 900, fontSize: '1.6rem', letterSpacing: '-0.02em', marginBottom: 4 }}>
                            {step === 0 ? <>Criar sua <span className="grad-text">conta</span></> : titles[step]}
                          </h1>
                          <p style={{ color: theme.textMuted, fontSize: '0.82rem', marginBottom: 22 }}>{subtitles[step]}</p>

                          {step === 0 && <StepData form={form} inputRefs={inputRefs} restoreFocus={restoreFocus} theme={theme} showPw={showPw} setShowPw={setShowPw} showPw2={showPw2} setShowPw2={setShowPw2} />}
                          {step === 1 && <StepMode mode={mode} setMode={setMode} theme={theme} />}
                          {step === 2 && <StepDetails mode={mode} form={form} theme={theme} toast={toast} />}
                          {step === 3 && <StepTerms mode={mode} theme={theme} termsAccepted={termsAccepted} setTermsAccepted={setTermsAccepted} accent={accent} />}
                        </motion.div>
                      </AnimatePresence>

                      <div style={{ display: 'flex', gap: 10, marginTop: 26 }}>
                        {step > 0 && (
                          <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={goBack}
                            style={{ flex: 1, border: `1.5px solid ${theme.line}`, background: 'transparent', color: theme.text, fontWeight: 700, padding: '13px 0', borderRadius: 14, fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit' }}>
                            <Icon name="arrowLeft" size={15} /> Voltar
                          </motion.button>
                        )}
                        {step < 3 ? (
                          <motion.button type="button" className="btn-primary" whileTap={{ scale: 0.97 }} onClick={goNext}>
                            Próximo <span className="btn-arrow"><Icon name="arrowRight" size={16} /></span>
                          </motion.button>
                        ) : (
                          <motion.button type="button" className="btn-primary" whileTap={{ scale: 0.97 }} onClick={handleSubmit} disabled={loading}>
                            {loading ? (
                              <motion.span animate={motionDisabled ? undefined : { rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} style={{ display: 'flex' }}>
                                <Icon name="leaf" size={15} color="#fff" />
                              </motion.span>
                            ) : <Icon name="sparkle" size={15} color="#fff" />}
                            {loading ? 'Criando conta…' : 'Criar minha conta'}
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              <p style={{ textAlign: 'center', fontSize: '0.88rem', color: theme.textMuted, marginTop: 22 }}>
                Já tem conta?{' '}
                <Link href="/login" style={{ color: '#FF7A00', fontWeight: 700, textDecoration: 'none' }}>Entrar</Link>
              </p>
            </>
          )}
        </motion.section>
      </main>
    </div>
    </MotionConfig>
  );
}