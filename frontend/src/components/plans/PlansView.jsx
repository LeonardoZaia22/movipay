'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check, Copy, Gift, QrCode, Sparkles,
  Star, ArrowRight, ShieldCheck, Zap, TrendingUp, Lock, Flame,
} from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency } from '@/utils/formatters';
import { planRank } from '@/services/plansData';
import api from '@/services/api';
import formigaImage from '@/img/formiga.png';
import operariaImage from '@/img/operaria.png';
import rainhaImage from '@/img/rainha.png';

/* ============================================================
   CONSTANTES
   ============================================================ */

const PLAN_STYLE = {
  formiga: { 
    grad: 'linear-gradient(135deg,#0A98F5,#0672B8)', 
    glow: 'rgba(10,152,245,0.35)', 
    img: formigaImage.src
  },
  operaria: { 
    grad: 'linear-gradient(135deg,#16740C,#0F4D08)', 
    glow: 'rgba(22,116,12,0.40)', 
    img: operariaImage.src
  },
  rainha: { 
    grad: 'linear-gradient(135deg,#F59E0B,#EF4444)', 
    glow: 'rgba(245,158,11,0.45)', 
    img: rainhaImage.src
  },
};

/**
 * ⚠️ Valores comerciais exibidos na tela.
 * IMPORTANTE: alinhe esses mesmos valores no backend (endpoint GET /plans)
 * para que o Pix cobre exatamente o preço mostrado aqui.
 */
const PLAN_PRICE_OVERRIDE = { operaria: 89.99, rainha: 149.99 };
const PLAN_ORIGINAL_PRICE = { operaria: 119.9, rainha: 199.9 };

const PAY_STATUS = {
  pending: 'Aguardando',
  approved: 'Pago',
  expired: 'Expirado',
  cancelled: 'Cancelado',
};

const displayPrice = (plan) => PLAN_PRICE_OVERRIDE[plan.slug] ?? plan.price;

/* ============================================================
   CSS DAS ANIMAÇÕES
   ============================================================ */

const ANIM_CSS = `
  @keyframes floatOrb {
    0%,100% { transform: translate(0,0) scale(1); }
    33%     { transform: translate(40px,-30px) scale(1.08); }
    66%     { transform: translate(-30px,25px) scale(0.95); }
  }
  @keyframes shimmerText {
    0%   { background-position: 0% 50%; }
    100% { background-position: 200% 50%; }
  }
  @keyframes shimmerSweep {
    0%      { transform: translateX(-150%) skewX(-20deg); }
    60%,100%{ transform: translateX(250%) skewX(-20deg); }
  }
  @keyframes shimmerBtn {
    0%      { transform: translateX(-150%) skewX(-20deg); }
    60%,100%{ transform: translateX(350%) skewX(-20deg); }
  }
  @keyframes pulseGlow {
    0%,100% { box-shadow: 0 14px 44px rgba(245,158,11,0.45); }
    50%     { box-shadow: 0 18px 64px rgba(245,158,11,0.78), 0 0 0 4px rgba(245,158,11,0.12); }
  }
  @keyframes badgePulse {
    0%   { box-shadow: 0 0 0 0 rgba(255,122,0,0.45); }
    70%  { box-shadow: 0 0 0 12px rgba(255,122,0,0); }
    100% { box-shadow: 0 0 0 0 rgba(255,122,0,0); }
  }
  @keyframes floatIcon {
    0%,100% { transform: translateY(0); }
    50%     { transform: translateY(-4px); }
  }
`;

/* ============================================================
   FUNDO ANIMADO (orbs + grid)
   ============================================================ */

function AnimatedBackground({ darkMode }) {
  const orb = (bg, size, pos, dur, delay, op) => ({
    position: 'absolute',
    width: size, height: size, borderRadius: '50%',
    ...pos,
    background: bg,
    filter: 'blur(80px)',
    animation: `floatOrb ${dur}s ease-in-out ${delay}s infinite`,
    opacity: darkMode ? op * 0.65 : op,
    willChange: 'transform',
  });

  return (
    <>
      <style>{ANIM_CSS}</style>
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        overflow: 'hidden', zIndex: 0,
      }}>
        <div style={orb(
          'radial-gradient(circle, rgba(255,122,0,0.55), transparent 70%)',
          440, { top: '-10%', left: '-6%' }, 22, 0, 0.55,
        )} />
        <div style={orb(
          'radial-gradient(circle, rgba(34,211,27,0.5), transparent 70%)',
          400, { top: '22%', right: '-10%' }, 28, -4, 0.5,
        )} />
        <div style={orb(
          'radial-gradient(circle, rgba(245,158,11,0.5), transparent 70%)',
          360, { bottom: '2%', left: '30%' }, 30, -10, 0.45,
        )} />
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage:
            `linear-gradient(${darkMode ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.04)'} 1px, transparent 1px),
             linear-gradient(90deg, ${darkMode ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.04)'} 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 70% 50% at 50% 0%, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 50% at 50% 0%, black 30%, transparent 75%)',
        }} />
      </div>
    </>
  );
}

/* ============================================================
   SHIMMER GENÉRICO
   ============================================================ */

function Shimmer({ delay = 0, duration = 3.5, alpha = 0.28 }) {
  return (
    <span aria-hidden style={{
      position: 'absolute', top: 0, left: 0,
      width: '60%', height: '100%',
      background: `linear-gradient(90deg, transparent, rgba(255,255,255,${alpha}), transparent)`,
      transform: 'translateX(-150%) skewX(-20deg)',
      animation: `shimmerSweep ${duration}s ease-in-out ${delay}s infinite`,
      pointerEvents: 'none',
    }} />
  );
}

/* ============================================================
   COMPONENTE PRINCIPAL
   ============================================================ */

export default function PlansView() {
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);
  const toast = useToast();

  const [catalog, setCatalog] = useState(null);
  const [mine, setMine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [checkout, setCheckout] = useState(null);
  const [confirmFree, setConfirmFree] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [paying, setPaying] = useState(false);

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([api.get('/plans'), api.get('/plans/me')]);
      setCatalog(a.data);
      setMine(b.data);
    } catch { toast('Erro ao carregar os planos', 'error'); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { load(); }, [load]);

  /* ---------- loading state ---------- */
  if (loading || !catalog || !mine) {
    return (
      <>
        <AnimatedBackground darkMode={darkMode} />
        <div style={{
          padding: 60, textAlign: 'center',
          color: theme.textMuted, position: 'relative', zIndex: 1,
        }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            style={{ display: 'inline-block', marginBottom: 12 }}
          >
            <Sparkles size={28} color="#FF7A00" />
          </motion.div>
          <div style={{ fontWeight: 700 }}>Carregando planos…</div>
        </div>
      </>
    );
  }

  const audience = catalog.audience;
  const isWorker = audience === 'worker';
  const current = mine.plan_slug;
  const sub = mine.subscription;
  const cancelled = sub?.status === 'cancelled';

  const card = {
    background: theme.cardBg,
    border: `1px solid ${theme.cardBorder}`,
    borderRadius: 20,
    color: theme.text,
  };

  /* ---------- ações (mantidas) ---------- */
  async function start(plan) {
    if (displayPrice(plan) === 0) { setConfirmFree(true); return; }
    setBusy(plan.slug);
    try {
      const { data } = await api.post(`/plans/${plan.slug}/subscribe`);
      setCheckout(data.payment);
    } catch (e) {
      toast(e.response?.data?.message || 'Não foi possível iniciar a assinatura.', 'error');
    } finally { setBusy(null); }
  }

  async function goFree() {
    setBusy('formiga');
    try {
      await api.post('/plans/formiga/subscribe');
      toast('Plano Formiga ativado.', 'success');
      setConfirmFree(false);
      await load();
    } catch (e) {
      toast(e.response?.data?.message || 'Não foi possível trocar de plano.', 'error');
    } finally { setBusy(null); }
  }

  async function confirmPayment() {
    setPaying(true);
    try {
      await new Promise((r) => setTimeout(r, 900));
      const { data } = await api.post(`/plans/payments/${checkout.id}/confirm`);
      toast(`Plano ${checkout.plan_name} ativado! 🎉`, 'success');
      setCheckout(null);
      await load();
      return data;
    } catch (e) {
      toast(e.response?.data?.message || 'Não foi possível confirmar.', 'error');
    } finally { setPaying(false); }
  }

  async function closeCheckout() {
    if (checkout && !paying) {
      api.post(`/plans/payments/${checkout.id}/cancel`).catch(() => {});
    }
    setCheckout(null);
    load();
  }

  async function cancelSub() {
    try {
      const { data } = await api.post('/plans/cancel');
      toast(data.message, 'info');
      setConfirmCancel(false);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Não foi possível cancelar.', 'error');
    }
  }

  /* ---------- render ---------- */
  return (
    <>
      <AnimatedBackground darkMode={darkMode} />

      <div style={{
        position: 'relative', zIndex: 1,
        padding: '32px clamp(16px,3vw,32px) 96px',
        color: theme.text,
      }}>
        {/* ==================== HERO ==================== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', maxWidth: 760, margin: '0 auto 32px' }}
        >
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 12, fontWeight: 800, color: '#FF7A00',
            background: 'rgba(255,122,0,0.12)', borderRadius: 999,
            padding: '6px 14px',
            animation: 'badgePulse 2s ease-out infinite',
          }}>
            <Sparkles size={13} /> Planos MoviPay
          </span>

          <h1 style={{
            fontFamily: 'Fraunces, serif', fontWeight: 900,
            fontSize: 'clamp(30px,5.5vw,48px)',
            margin: '14px 0 10px', lineHeight: 1.08,
          }}>
            {isWorker ? (
              <>
                Faça seu trabalho{' '}
                <span style={{
                  background: 'linear-gradient(90deg,#FF7A00,#22D31B,#FF7A00)',
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text', color: 'transparent',
                  animation: 'shimmerText 4s linear infinite',
                }}>ser visto</span>
              </>
            ) : (
              <>
                Contrate e ganhe{' '}
                <span style={{
                  background: 'linear-gradient(90deg,#FF7A00,#22D31B,#FF7A00)',
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text', color: 'transparent',
                  animation: 'shimmerText 4s linear infinite',
                }}>mais vantagens</span>
              </>
            )}
          </h1>

          <p style={{
            margin: '0 auto', color: theme.textMuted,
            fontSize: 15, maxWidth: 620, lineHeight: 1.55,
          }}>
            {isWorker
              ? 'O plano aumenta sua exposição de forma controlada: ajuda você a aparecer entre profissionais parecidos, nunca à frente de quem é mais relevante para o cliente.'
              : 'Suba de nível para acumular Folhas mais rápido, ter seus pedidos vistos primeiro e receber atendimento prioritário.'}
          </p>

          {/* chips de confiança */}
          <div style={{
            display: 'flex', gap: 8, flexWrap: 'wrap',
            justifyContent: 'center', marginTop: 16,
          }}>
            {[
              { icon: ShieldCheck, label: 'Pagamento seguro' },
              { icon: Zap, label: 'Ativação imediata' },
              { icon: TrendingUp, label: 'Sem fidelidade' },
              { icon: Lock, label: 'Cancele quando quiser' },
            ].map(({ icon: I, label }) => (
              <span key={label} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                fontSize: 12, fontWeight: 700, color: theme.textMuted,
                padding: '6px 12px', borderRadius: 999,
                border: `1px solid ${theme.cardBorder}`,
                background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
              }}>
                <I size={12} color="#22D31B" /> {label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* ============== ASSINATURA ATUAL ============== */}
        {sub && current !== 'formiga' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              ...card, maxWidth: 1100, margin: '0 auto 22px',
              padding: '14px 18px',
              display: 'flex', flexWrap: 'wrap', gap: 12,
              alignItems: 'center', justifyContent: 'space-between',
              borderColor: '#22D31B',
              position: 'relative', overflow: 'hidden',
            }}
          >
            <Shimmer alpha={0.15} duration={4} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }}>
              <span style={{
                width: 44, height: 44, borderRadius: 14,
                background: PLAN_STYLE[current].grad, color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 8px 22px ${PLAN_STYLE[current].glow}`,
                padding: 6,
              }}>
                <img 
                  src={PLAN_STYLE[current].img} 
                  alt={mine.plan.nome} 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                />
              </span>
              <div>
                <strong style={{ fontSize: 15 }}>
                  {cancelled ? 'Assinatura cancelada' : 'Assinatura ativa'}: {mine.plan.nome}
                </strong>
                <div style={{ fontSize: 12.5, color: theme.textMuted }}>
                  {cancelled ? 'Benefícios mantidos até ' : 'Renova em '}
                  {new Date(sub.period_end).toLocaleDateString('pt-BR')}
                </div>
              </div>
            </div>
            {!cancelled && (
              <button
                onClick={() => setConfirmCancel(true)}
                style={{
                  background: 'none', border: 'none', color: '#EF4444',
                  fontWeight: 800, fontSize: 13, cursor: 'pointer',
                  position: 'relative', zIndex: 1,
                }}
              >
                Cancelar assinatura
              </button>
            )}
          </motion.div>
        )}

        {/* ==================== CARDS ==================== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))',
          gap: 20, maxWidth: 1100, margin: '0 auto',
          alignItems: 'stretch',
        }}>
          {catalog.plans.map((plan, pi) => {
            const st = PLAN_STYLE[plan.slug];
            const isCurrent = plan.slug === current;
            const highlight = plan.slug === 'rainha';
            const upgrade = planRank(plan.slug) > planRank(current);
            const price = displayPrice(plan);
            const isFree = price === 0;
            const original = PLAN_ORIGINAL_PRICE[plan.slug];
            const discount = original ? Math.round((1 - price / original) * 100) : null;
            const savings = original ? original - price : 0;

            return (
              <motion.div
                key={plan.slug}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: pi * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -8 }}
                style={{
                  ...card,
                  position: 'relative',
                  display: 'flex', flexDirection: 'column',
                  overflow: 'hidden',
                  borderWidth: isCurrent || highlight ? 2 : 1,
                  borderColor: isCurrent ? '#22D31B' : highlight ? '#F59E0B' : theme.cardBorder,
                  boxShadow: isCurrent ? `0 14px 44px ${st.glow}` : undefined,
                  animation: highlight && !isCurrent ? 'pulseGlow 3s ease-in-out infinite' : undefined,
                }}
              >
                {/* HEADER */}
                <div style={{
                  background: st.grad,
                  backgroundImage: `url(${st.img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  color: '#fff',
                  display: 'flex', alignItems: 'stretch',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <Shimmer delay={pi * 0.6} />

                  {isCurrent && (
                    <span style={{
                      position: 'absolute', top: 14, right: 14,
                      fontSize: 11, fontWeight: 800,
                      background: '#fff', color: '#15803D',
                      borderRadius: 999, padding: '4px 10px', zIndex: 2,
                    }}>Plano atual</span>
                  )}
                  {!isCurrent && highlight && (
                    <span style={{
                      position: 'absolute', top: 14, right: 14,
                      fontSize: 11, fontWeight: 800,
                      background: 'rgba(255,255,255,0.95)', color: '#B45309',
                      borderRadius: 999, padding: '4px 10px', zIndex: 2,
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                    }}><Flame size={10} /> Mais popular</span>
                  )}

                  <div style={{
                    flex: 1, minWidth: 0, minHeight: 140, boxSizing: 'border-box',
                    display: 'flex', flexDirection: 'column', justifyContent: 'center',
                    padding: '38px 16px 12px 42%',
                    position: 'relative',
                  }}>
                    <h2 style={{
                      margin: '0 0 6px',
                      fontFamily: 'Fraunces, serif',
                      fontWeight: 900, fontSize: 30,
                    }}>{plan.nome}</h2>
                    <p style={{
                      margin: 0, fontSize: 13, opacity: 0.94,
                    }}>{plan.tagline}</p>
                  </div>
                </div>

                {/* PREÇO */}
                <div style={{ padding: '18px 20px 6px' }}>
                  <div style={{
                    display: 'flex', alignItems: 'baseline',
                    gap: 6, flexWrap: 'wrap',
                  }}>
                    <span style={{
                      fontFamily: 'IBM Plex Mono, monospace',
                      fontWeight: 700, fontSize: 34, letterSpacing: '-0.5px',
                    }}>
                      {isFree ? 'Grátis' : formatCurrency(price)}
                    </span>
                    {!isFree && (
                      <span style={{ color: theme.textMuted, fontSize: 13 }}>/mês</span>
                    )}
                  </div>

                  {original && (
                    <div style={{
                      marginTop: 4, display: 'flex', alignItems: 'center',
                      gap: 8, flexWrap: 'wrap',
                    }}>
                      <span style={{
                        color: theme.textMuted, fontSize: 12.5,
                        textDecoration: 'line-through',
                      }}>{formatCurrency(original)}</span>
                      <span style={{
                        fontSize: 11, fontWeight: 800, color: '#15803D',
                        background: 'rgba(34,211,27,0.14)',
                        padding: '2px 8px', borderRadius: 999,
                      }}>−{discount}%</span>
                      <span style={{
                        fontSize: 11.5, fontWeight: 700, color: '#FF7A00',
                      }}>
                        🔥 economize {formatCurrency(savings)}/mês
                      </span>
                    </div>
                  )}

                  <div style={{
                    marginTop: 8, fontSize: 12.5, color: theme.textMuted,
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    <Star size={13} color="#FFB627" fill="#FFB627" />
                    {isWorker
                      ? `Peso de exposição nas buscas: ${plan.exposure_weight.toFixed(2).replace('.', ',')}×`
                      : `Folhas: ${plan.folhas_multiplier.toFixed(1).replace('.', ',')}× em tudo que você ganha`}
                  </div>
                </div>

                {/* BENEFÍCIOS */}
                <ul style={{
                  listStyle: 'none', margin: 0,
                  padding: '10px 20px 4px',
                  display: 'grid', gap: 9, flex: 1, alignContent: 'start',
                }}>
                  {plan.features.map((f, i) => {
                    const inherited = f.startsWith('Tudo do plano');
                    return (
                      <motion.li
                        key={f}
                        initial={{ opacity: 0, x: -14 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ delay: 0.15 + i * 0.07, duration: 0.35 }}
                        style={{
                          display: 'flex', gap: 10, alignItems: 'flex-start',
                          fontSize: 13.5, lineHeight: 1.4,
                          ...(inherited ? {
                            padding: '8px 10px', borderRadius: 10,
                            background: darkMode
                              ? 'rgba(34,211,27,0.10)'
                              : 'rgba(34,211,27,0.09)',
                            fontWeight: 700,
                          } : {}),
                        }}
                      >
                        <motion.span
                          initial={{ scale: 0 }}
                          whileInView={{ scale: 1 }}
                          viewport={{ once: true }}
                          transition={{
                            delay: 0.3 + i * 0.07,
                            type: 'spring', stiffness: 400, damping: 14,
                          }}
                          style={{
                            width: 18, height: 18, borderRadius: '50%',
                            background: inherited ? '#22D31B' : st.grad, color: '#fff',
                            display: 'inline-flex',
                            alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0, marginTop: 1,
                          }}
                        >
                          {inherited
                            ? <Gift size={11} />
                            : <Check size={12} strokeWidth={3.5} />}
                        </motion.span>
                        <span>{f}</span>
                      </motion.li>
                    );
                  })}
                </ul>

                {/* CTA */}
                <div style={{ padding: 20 }}>
                  {isCurrent ? (
                    <div style={{
                      textAlign: 'center', padding: '13px 0', borderRadius: 14,
                      fontWeight: 800, fontSize: 14, color: '#15803D',
                      background: 'rgba(34,211,27,0.12)',
                    }}>✓ Você está neste plano</div>
                  ) : (
                    <motion.button
                      onClick={() => start(plan)}
                      disabled={!!busy}
                      whileHover={!busy && !isFree ? { scale: 1.02, y: -1 } : {}}
                      whileTap={!busy && !isFree ? { scale: 0.98 } : {}}
                      style={{
                        position: 'relative', overflow: 'hidden',
                        width: '100%', padding: '14px 0', borderRadius: 14,
                        border: isFree ? `1px solid ${theme.line}` : 'none',
                        cursor: busy ? 'not-allowed' : 'pointer',
                        fontWeight: 800, fontSize: 14,
                        color: isFree ? theme.text : '#fff',
                        background: isFree ? 'transparent' : st.grad,
                        opacity: busy ? 0.6 : 1,
                        boxShadow: isFree ? 'none' : `0 10px 24px ${st.glow}`,
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: 6,
                      }}
                    >
                      {!isFree && (
                        <span aria-hidden style={{
                          position: 'absolute', top: 0, left: 0,
                          width: '40%', height: '100%',
                          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                          transform: 'translateX(-150%) skewX(-20deg)',
                          animation: 'shimmerBtn 3.2s ease-in-out infinite',
                          pointerEvents: 'none',
                        }} />
                      )}
                      <span style={{
                        position: 'relative', zIndex: 1,
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                      }}>
                        {busy === plan.slug ? 'Aguarde…' : isFree
                          ? 'Voltar ao gratuito'
                          : (
                            <>
                              {upgrade ? `Assinar ${plan.nome}` : `Mudar para ${plan.nome}`}
                              <ArrowRight size={16} />
                            </>
                          )}
                      </span>
                    </motion.button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ==================== TRUST LINE ==================== */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          style={{
            maxWidth: 1100, margin: '24px auto 0',
            display: 'flex', flexWrap: 'wrap', gap: 12,
            justifyContent: 'center',
          }}
        >
          {[
            { icon: ShieldCheck, t: 'Pix protegido' },
            { icon: Zap, t: 'Liberação na hora' },
            { icon: TrendingUp, t: 'Sem contrato de fidelidade' },
            { icon: Lock, t: 'Cancele em 1 clique' },
          ].map(({ icon: I, t }) => (
            <div key={t} style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontSize: 12.5, fontWeight: 700, color: theme.textMuted,
              padding: '8px 14px', borderRadius: 12,
              background: darkMode
                ? 'rgba(255,255,255,0.035)'
                : 'rgba(0,0,0,0.025)',
              border: `1px solid ${theme.cardBorder}`,
            }}>
              <I size={14} color="#22D31B" /> {t}
            </div>
          ))}
        </motion.div>

        {/* ==================== EXPLICAÇÃO ==================== */}
        <div style={{
          ...card, maxWidth: 1100, margin: '22px auto 0',
          padding: '16px 20px',
        }}>
          <strong style={{ fontSize: 14 }}>
            {isWorker ? 'Como a exposição funciona' : 'Como as Folhas funcionam nos planos'}
          </strong>
          <p style={{
            margin: '6px 0 0', color: theme.textMuted,
            fontSize: 13.5, lineHeight: 1.55,
          }}>
            {isWorker
              ? 'A ordem dos resultados considera avaliação, distância, disponibilidade, perfil completo e atividade recente. O plano multiplica essa nota (até 1,70×), então ele desempata entre profissionais parecidos — mas categoria e área de atendimento continuam sendo filtro: ninguém aparece numa busca que não atende, com plano nenhum.'
              : 'O multiplicador do seu plano é aplicado nas Folhas que você recebe por serviços concluídos, avaliações enviadas e pelo bônus diário. Quanto mais você usa o MoviPay, mais o plano compensa.'}
          </p>
        </div>

        {/* ==================== HISTÓRICO ==================== */}
        {mine.payments.length > 0 && (
          <div style={{
            ...card, maxWidth: 1100, margin: '18px auto 0',
            padding: '16px 20px',
          }}>
            <strong style={{ fontSize: 14 }}>Histórico de pagamentos</strong>
            <div style={{ marginTop: 8 }}>
              {mine.payments.map((p) => (
                <div key={p.id} style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', padding: '10px 0',
                  borderBottom: `1px solid ${theme.line}`, fontSize: 13.5,
                }}>
                  <div>
                    <strong>Plano {p.plan_name}</strong>
                    <div style={{ fontSize: 12, color: theme.textMuted }}>
                      {new Date(p.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700,
                    }}>{formatCurrency(p.amount)}</div>
                    <div style={{
                      fontSize: 12, fontWeight: 700,
                      color: p.status === 'approved' ? '#22A31B' : theme.textMuted,
                    }}>{PAY_STATUS[p.status] || p.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ==================== CHECKOUT PIX ==================== */}
      <Modal
        open={!!checkout}
        onClose={closeCheckout}
        title={checkout ? `Assinar plano ${checkout.plan_name}` : ''}
        size="sm"
      >
        {checkout && (
          <div>
            <div style={{ textAlign: 'center', margin: '4px 0 12px' }}>
              <div style={{
                fontFamily: 'IBM Plex Mono, monospace',
                fontSize: 32, fontWeight: 700, color: theme.text,
              }}>{formatCurrency(checkout.amount)}</div>
              <div style={{ fontSize: 12.5, color: theme.textMuted }}>
                por mês · pagamento via Pix
              </div>
            </div>

            <div style={{
              display: 'flex', justifyContent: 'center', marginBottom: 12,
            }}>
              <div style={{
                width: 156, height: 156, borderRadius: 16,
                background: '#fff', border: `1px solid ${theme.line}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
              }}>
                <QrCode size={112} color="#17241A" />
              </div>
            </div>
            <p style={{
              textAlign: 'center', fontSize: 11,
              color: theme.textMuted, margin: '-4px 0 10px',
            }}>QR de demonstração</p>

            <div style={{
              display: 'flex', gap: 8, alignItems: 'center',
              background: darkMode ? 'rgba(255,255,255,0.05)' : '#f6f6f1',
              borderRadius: 12, padding: '8px 10px',
            }}>
              <code style={{
                flex: 1, fontSize: 11,
                overflow: 'hidden', textOverflow: 'ellipsis',
                whiteSpace: 'nowrap', color: theme.text,
              }}>{checkout.pix_code}</code>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(checkout.pix_code);
                  toast('Código Pix copiado!', 'success');
                }}
                aria-label="Copiar"
                style={{
                  border: 'none', background: 'none',
                  cursor: 'pointer', color: '#FF7A00',
                }}
              ><Copy size={17} /></button>
            </div>

            <p style={{
              fontSize: 11.5, color: theme.textMuted,
              margin: '10px 0 14px', textAlign: 'center',
            }}>
              Ambiente de demonstração: não há cobrança real. O botão abaixo simula a confirmação do Pix. Na versão com gateway, o plano é liberado automaticamente quando o pagamento é aprovado.
            </p>

            <motion.button
              onClick={confirmPayment}
              disabled={paying}
              whileHover={!paying ? { scale: 1.02 } : {}}
              whileTap={!paying ? { scale: 0.98 } : {}}
              style={{
                position: 'relative', overflow: 'hidden',
                width: '100%', padding: '14px 0', borderRadius: 14,
                border: 'none', color: '#fff', fontWeight: 800, fontSize: 14,
                cursor: paying ? 'not-allowed' : 'pointer',
                background: 'linear-gradient(135deg,#22D31B,#15A80F)',
                opacity: paying ? 0.7 : 1,
                boxShadow: '0 10px 24px rgba(34,211,27,0.35)',
              }}
            >
              <span aria-hidden style={{
                position: 'absolute', top: 0, left: 0,
                width: '40%', height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                transform: 'translateX(-150%) skewX(-20deg)',
                animation: 'shimmerBtn 3s ease-in-out infinite',
                pointerEvents: 'none',
              }} />
              <span style={{ position: 'relative', zIndex: 1 }}>
                {paying ? 'Confirmando pagamento…' : 'Já paguei — simular confirmação'}
              </span>
            </motion.button>
          </div>
        )}
      </Modal>

      {/* ==================== MODAL VOLTAR AO GRÁTIS ==================== */}
      <Modal
        open={confirmFree}
        onClose={() => setConfirmFree(false)}
        title="Voltar ao plano Formiga?"
        size="sm"
      >
        <p style={{ color: theme.textMuted, fontSize: 14, marginTop: 0 }}>
          Sua assinatura paga será cancelada. Os benefícios continuam valendo até o fim do período já pago.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={() => setConfirmFree(false)}
            style={{
              padding: '10px 18px', borderRadius: 12,
              border: `1px solid ${theme.line}`, background: 'transparent',
              color: theme.text, fontWeight: 700, cursor: 'pointer',
            }}
          >Voltar</button>
          <button
            onClick={goFree}
            disabled={!!busy}
            style={{
              padding: '10px 18px', borderRadius: 12, border: 'none',
              background: '#EF4444', color: '#fff',
              fontWeight: 800, cursor: 'pointer',
            }}
          >Confirmar</button>
        </div>
      </Modal>

      {/* ==================== MODAL CANCELAR ==================== */}
      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Cancelar assinatura?"
        size="sm"
      >
        <p style={{ color: theme.textMuted, fontSize: 14, marginTop: 0 }}>
          Você mantém os benefícios até o fim do período já pago e não será cobrado de novo.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={() => setConfirmCancel(false)}
            style={{
              padding: '10px 18px', borderRadius: 12,
              border: `1px solid ${theme.line}`, background: 'transparent',
              color: theme.text, fontWeight: 700, cursor: 'pointer',
            }}
          >Voltar</button>
          <button
            onClick={cancelSub}
            style={{
              padding: '10px 18px', borderRadius: 12, border: 'none',
              background: '#EF4444', color: '#fff',
              fontWeight: 800, cursor: 'pointer',
            }}
          >Cancelar assinatura</button>
        </div>
      </Modal>
    </>
  );
}