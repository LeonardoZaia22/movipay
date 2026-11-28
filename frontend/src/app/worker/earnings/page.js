'use client';
import { useEffect, useState, useRef, useId } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useTheme, getThemeColors } from '@/context/ThemeContext';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, formatDate } from '@/utils/formatters';
import api from '@/services/api';

/* ─── SVG ICONS ─────────────────────────────────────────────────── */
function Icon({ name, size = 20, color = 'currentColor', strokeWidth = 1.8, style }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', style };
  switch (name) {
    case 'lock': return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case 'money': return <svg {...p}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>;
    case 'trendingUp': return <svg {...p}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>;
    case 'checkCircle': return <svg {...p}><circle cx="12" cy="12" r="9" /><polyline points="9 12 11 14 15 10" /></svg>;
    case 'star': return <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none" style={style}><polygon points="12 2 15.09 8.63 22 9.24 16.5 14.14 18.18 21 12 17.27 5.82 21 7.5 14.14 2 9.24 8.91 8.63 12 2" /></svg>;
    case 'inbox': return <svg {...p}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></svg>;
    case 'wallet': return <svg {...p}><path d="M20 12V8a2 2 0 0 0-2-2H5a2 2 0 0 1 0-4h13" /><path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" /><path d="M18 12a2 2 0 0 0 0 4h4v-4z" /></svg>;
    case 'chart': return <svg {...p}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
    case 'check': return <svg {...p}><polyline points="20 6 9 17 4 12" /></svg>;
    default: return null;
  }
}

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

/* ─── CONTADOR ANIMADO (aceita formatador) ──────────────────────── */
function CountUp({ value, format = v => Math.round(v).toLocaleString('pt-BR'), duration = 1.2 }) {
  const [v, setV] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const steps = 60;
    let cur = 0;
    const inc = value / steps;
    const t = setInterval(() => {
      cur += inc;
      if (cur >= value) { setV(value); clearInterval(t); } else setV(cur);
    }, (duration * 1000) / steps);
    return () => clearInterval(t);
  }, [inView, value, duration]);
  return <span ref={ref}>{format(v)}</span>;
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

/* ─── MOEDA ─────────────────────────────────────────────────────── */
function Coin({ size = 46 }) {
  return (
    <svg className="coin3d" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs><radialGradient id="ecoin" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#FFC46B" /><stop offset="0.55" stopColor="#FF7A00" /><stop offset="1" stopColor="#C85A00" /></radialGradient></defs>
      <circle cx="20" cy="20" r="18" fill="url(#ecoin)" stroke="#FFD08A" strokeWidth="2" />
      <circle cx="20" cy="20" r="14" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="1" strokeDasharray="2 2" />
      <text x="20" y="26" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff" fontFamily="Inter, sans-serif">R$</text>
    </svg>
  );
}

function FloatingLeaf({ delay, x, size, color, duration }) {
  return (
    <motion.div style={{ position: 'absolute', top: 0, left: x + '%', pointerEvents: 'none', zIndex: 0 }} initial={{ y: -40, opacity: 0, rotate: 0 }} animate={{ y: '120vh', x: [0, 30, -20, 20], opacity: [0, 0.55, 0.55, 0], rotate: [0, 180, 360, 540] }} transition={{ duration, delay, repeat: Infinity, ease: 'linear' }}>
      <span style={{ fontSize: size, color, opacity: 0.55 }}>🍃</span>
    </motion.div>
  );
}

const integer = new Intl.NumberFormat('pt-BR');
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
const statusGroups = [
  { label: 'Concluídos', statuses: ['completed'], color: '#16a875' },
  { label: 'Em andamento', statuses: ['accepted', 'in_progress'], color: '#3b82f6' },
  { label: 'Pendentes', statuses: ['pending'], color: '#ed951d' },
  { label: 'Cancelados', statuses: ['cancelled', 'canceled'], color: '#e45c67' },
];
const revealChart = { once: true, amount: .2 };

function EarningsAnalytics({ orders, monthlyData, loading, ordersFailed }) {
  const [period, setPeriod] = useState(6);
  const [metric, setMetric] = useState('revenue');
  const reduceMotion = useReducedMotion();
  const gradientId = useId();
  const data = monthlyData.slice(-period);
  const values = data.map(month => month[metric]);
  const format = metric === 'revenue' ? formatCurrency : value => integer.format(value);
  const minimum = Math.min(0, ...values);
  const peak = Math.max(1, ...values);
  const maximum = metric === 'orders' ? Math.ceil(peak / 4) * 4 : peak;
  const points = values.map((value, i) => ({
    x: 20 + 560 * i / (values.length - 1),
    y: 18 + 148 * (maximum - value) / (maximum - minimum),
  }));
  const baseline = 18 + 148 * maximum / (maximum - minimum);
  const line = points.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const area = `${line} L580,${baseline} L20,${baseline} Z`;
  const periodRevenue = data.reduce((sum, month) => sum + month.revenue, 0);
  const periodOrders = data.reduce((sum, month) => sum + month.orders, 0);
  const groups = statusGroups.map(group => ({
    ...group,
    count: orders.filter(order => group.statuses.includes(order.status)).length,
  }));
  const other = orders.length - groups.reduce((sum, group) => sum + group.count, 0);
  if (other > 0) groups.push({ label: 'Outros status', color: '#8691a4', count: other });

  if (loading) return <div className="e-skel" role="status" aria-label="Carregando análise de ganhos" />;
  if (ordersFailed) return <p className="e-card ea-muted" role="status">Não foi possível carregar os dados para os gráficos.</p>;

  return (
    <section className="ea-section" aria-label="Análise de ganhos">
      <motion.div className="e-card ea-main" initial={reduceMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={revealChart}>
        <div className="ea-head">
          <div>
            <h2>Evolução mensal</h2>
            <p className="ea-muted">Serviços concluídos · mês atual até hoje</p>
          </div>
          <div className="ea-filters" role="group" aria-label="Período do gráfico">
            {[3, 6, 12].map(months => <button type="button" key={months} aria-pressed={period === months} onClick={() => setPeriod(months)}>{months} meses</button>)}
          </div>
        </div>
        <div className="ea-filters" role="group" aria-label="Métrica do gráfico">
          {[['revenue', 'Receita'], ['orders', 'Pedidos']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}>{label}</button>
          ))}
        </div>
        <div className="ea-plot">
          <div className="ea-axis" aria-hidden="true">
            {[0, 1, 2, 3, 4].map(tick => {
              const value = maximum - (maximum - minimum) * tick / 4;
              return <span key={tick}>{metric === 'revenue' ? 'R$ ' : ''}{compact.format(value)}</span>;
            })}
          </div>
          <svg viewBox="0 0 600 184" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
                <stop stopColor="#ff973c" stopOpacity=".38" /><stop offset="100%" stopColor="#ff973c" stopOpacity=".03" />
              </linearGradient>
            </defs>
            {[18, 55, 92, 129, 166].map(y => <line key={y} x1="0" x2="600" y1={y} y2={y} className="ea-gridline" />)}
            <motion.path key={`area-${period}-${metric}`} d={area} fill={`url(#${gradientId})`} initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .45 }} />
            <motion.path key={`line-${period}-${metric}`} className="ea-line" d={line} initial={reduceMotion ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .85, ease: 'easeOut' }} />
            {points.map(({ x, y }, i) => (
              <motion.line key={`${period}-${metric}-${i}`} x1={x} x2={x} y1={y} y2={y} className="ea-point"
                initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .55 + i * .02 }} />
            ))}
          </svg>
        </div>
        <div className="ea-months" aria-hidden="true">
          {data.map(({ label, key }, i) => <span key={key} style={{ left: `${points[i].x / 6}%` }} className={period === 12 && i % 2 === 1 ? 'ea-month-alternate' : undefined}>{label}</span>)}
        </div>
        <details className="ea-details">
          <summary>Ver valores por mês</summary>
          <table>
            <thead><tr><th scope="col">Mês</th><th scope="col">{metric === 'revenue' ? 'Receita' : 'Pedidos concluídos'}</th></tr></thead>
            <tbody>{data.map(month => <tr key={month.key}><th scope="row">{month.label}/{month.year}</th><td>{format(month[metric])}</td></tr>)}</tbody>
          </table>
        </details>
      </motion.div>

      <div className="ea-secondary">
        <div className="e-card">
          <h2>Resumo do período</h2>
          <p className="ea-muted">Últimos {period} meses, incluindo o atual</p>
          <dl className="ea-summary">
            <div><dt>Receita de serviços concluídos</dt><dd>{formatCurrency(periodRevenue)}</dd></div>
            <div><dt>Serviços concluídos</dt><dd>{integer.format(periodOrders)}</dd></div>
            <div><dt>Ticket médio por serviço</dt><dd>{periodOrders > 0 ? formatCurrency(periodRevenue / periodOrders) : '—'}</dd></div>
          </dl>
        </div>
        <div className="e-card">
          <h2>Pedidos por status</h2>
          <p className="ea-muted">{integer.format(orders.length)} pedidos no histórico</p>
          <ul className="ea-status">
            {groups.map(({ label, color, count }, i) => {
              const share = orders.length ? count / orders.length : 0;
              return <li key={label}>
                <div><span>{label}</span><strong>{integer.format(count)} · {integer.format(share * 100)}%</strong></div>
                <div className="ea-track" aria-hidden="true">
                  <motion.span style={{ background: color }} initial={reduceMotion ? false : { scaleX: 0 }}
                    animate={reduceMotion ? { scaleX: share } : undefined} whileInView={{ scaleX: share }}
                    viewport={revealChart} transition={{ duration: reduceMotion ? 0 : .65, delay: reduceMotion ? 0 : i * .07 }} />
                </div>
              </li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function WorkerEarningsPage() {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const theme = getThemeColors(darkMode);
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [wallet, setWallet] = useState({ balance: 0, held: 0 });
  const [loading, setLoading] = useState(true);
  const [ordersFailed, setOrdersFailed] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    Promise.all([
      api.get('/orders').then(r => setOrders(r.data.orders || [])).catch(() => {
        setOrdersFailed(true);
        toast('Erro ao carregar pedidos', 'error');
      }),
      api.get('/payments/wallet').then(r => setWallet(r.data)).catch(() => toast('Erro ao carregar carteira', 'error')),
    ]).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completed = orders.filter(o => o.status === 'completed');
  const now = new Date();
  const monthlyData = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() + index - 11, 1);
    const year = date.getFullYear();
    const month = date.getMonth();
    return { label: MONTHS[month], year, key: `${year}-${month}`, revenue: 0, orders: 0 };
  });
  const monthsByKey = new Map(monthlyData.map(month => [month.key, month]));
  let totalRevenue = 0;
  for (const order of completed) {
    const price = Number(order.price);
    const amount = Number.isFinite(price) ? price : 0;
    totalRevenue += amount;
    const rawDate = order.completed_at || order.created_at;
    if (!rawDate) continue;
    const date = new Date(rawDate);
    const month = monthsByKey.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (month && date <= now) {
      month.revenue += amount;
      month.orders += 1;
    }
  }
  const monthRevenue = monthlyData[monthlyData.length - 1].revenue;
  const rating = user?.avg_rating ? parseFloat(user.avg_rating) : null;

  const stats = [
    { icon: 'money', label: 'Este mês', value: monthRevenue, format: v => formatCurrency(v), color: '#22D31B' },
    { icon: 'trendingUp', label: 'Total histórico', value: totalRevenue, format: v => formatCurrency(v), color: '#FF7A00' },
    { icon: 'checkCircle', label: 'Pedidos feitos', value: completed.length, format: v => Math.round(v), color: '#3B82F6' },
    { icon: 'star', label: 'Nota média', value: rating, format: v => v.toFixed(1), color: '#FFB347' },
  ];

  const leaves = Array.from({ length: 9 }, (_, i) => ({
    delay: i * 1.4 + 0.4, x: (i * 11.1) % 100, size: 11 + (i % 3) * 4,
    color: i % 2 === 0 ? '#22D31B' : '#FF9A33', duration: 12 + (i % 5),
  }));

  return (
    <DashboardLayout>
      <style>{`
        :root { --display: 'Fraunces', serif; --body: 'Inter', sans-serif; --mono: 'IBM Plex Mono', monospace; }
        * { box-sizing: border-box; }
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
        @keyframes leafRise { 0% { transform: translateY(0) rotate(0); opacity: 0; } 15% { opacity: .85; } 100% { transform: translateY(-280px) translateX(30px) rotate(240deg); opacity: 0; } }
        @keyframes coinFlip { 0%,55% { transform: rotateY(0); } 80%,100% { transform: rotateY(360deg); } }
        @keyframes lockShake { 0%,86%,100% { transform: rotate(0); } 90% { transform: rotate(-14deg); } 94% { transform: rotate(14deg); } 98% { transform: rotate(-8deg); } }
        @keyframes dashMove { to { stroke-dashoffset: -40; } }

        .e-bg { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
        .e-bg::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(rgba(255,122,0,.13) 1.2px, transparent 1.6px); background-size: 28px 28px; -webkit-mask-image: radial-gradient(ellipse at 50% 25%, #000 10%, transparent 75%); mask-image: radial-gradient(ellipse at 50% 25%, #000 10%, transparent 75%); }
        .e-orb { position: absolute; border-radius: 50%; filter: blur(80px); }
        .e-orb.a { width: 420px; height: 420px; right: -100px; top: 8%; background: rgba(255,122,0,.12); animation: haloPulse 10s ease-in-out infinite; }
        .e-orb.b { width: 380px; height: 380px; left: -80px; bottom: 4%; background: rgba(34,211,27,.1); animation: haloPulse 13s ease-in-out infinite reverse; }

        .e-title { font-family: var(--display); font-weight: 800; font-size: 2.1rem; letter-spacing: -0.02em; color: ${theme.text}; display: flex; align-items: center; gap: 12px; margin: 0; }
        .e-title-ico { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #FF7A00, #FF9A33); box-shadow: 0 8px 22px rgba(255,122,0,.4); animation: floaty 3.2s ease-in-out infinite; }
        .e-grad { background: linear-gradient(90deg, #FF7A00, #22D31B, #FF7A00); background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: gradMove 5s ease-in-out infinite alternate; }
        .e-eyebrow { font-family: var(--mono); font-size: .7rem; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: ${theme.mono}; display: inline-flex; align-items: center; gap: 8px; margin-bottom: 8px; }
        .e-eyebrow::before { content: ''; width: 20px; height: 1.5px; background: #FF7A00; }
        .e-live { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #22D31B; animation: pulseDot 1.6s infinite; }

        /* Carteira */
        .e-wallet { position: relative; overflow: hidden; isolation: isolate; border-radius: 28px; padding: 30px 30px 78px; color: #fff; margin-bottom: 20px; background: linear-gradient(135deg, #0F3D13, #1B5E20 40%, #22A81B 100%); box-shadow: 0 24px 60px rgba(34,211,27,.28); }
        .e-wallet::before { content: ''; position: absolute; inset: 0; z-index: -1; background: radial-gradient(circle at 88% 8%, rgba(255,214,120,.38), transparent 45%); animation: haloPulse 6s ease-in-out infinite; }
        .e-wallet-led { position: absolute; inset: 0; z-index: 3; border-radius: inherit; padding: 2px; pointer-events: none; background: conic-gradient(from var(--ang), rgba(255,214,120,.9), transparent 25%, rgba(255,255,255,.6) 50%, transparent 75%, rgba(255,214,120,.9)); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: ledSpin 6s linear infinite; }
        .e-shine { position: absolute; top: 0; bottom: 0; left: -50%; width: 28%; z-index: -1; background: linear-gradient(100deg, transparent, rgba(255,255,255,.22), transparent); transform: skewX(-20deg); animation: shine 5.5s ease-in-out infinite; }
        .e-leaf { position: absolute; bottom: 40px; z-index: -1; opacity: 0; font-style: normal; animation: leafRise linear infinite; }
        .coin3d { animation: coinFlip 5s ease-in-out infinite; filter: drop-shadow(0 3px 8px rgba(255,122,0,.6)); }
        .e-held { position: relative; display: inline-flex; align-items: center; gap: 12px; margin-top: 18px; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.3); border-radius: 16px; padding: 11px 16px; backdrop-filter: blur(6px); max-width: 360px; overflow: hidden; }
        .e-held::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 35%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent); transform: skewX(-20deg); animation: shine 4s ease-in-out infinite; }
        .e-lock { display: flex; animation: lockShake 4s ease-in-out infinite; transform-origin: 50% 80%; }
        .e-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 40px; z-index: 1; background: repeating-linear-gradient(90deg, rgba(8,24,10,.55) 0 18px, rgba(8,24,10,.4) 18px 36px); border-top: 2px solid rgba(255,255,255,.7); }
        .e-ground::before { content: ''; position: absolute; left: 0; right: 0; top: -2px; height: 2px; background: repeating-linear-gradient(90deg, #22D31B 0 20px, #FFE9A8 20px 28px, transparent 28px 48px); background-size: 48px 2px; animation: gradMove 1.2s linear infinite; filter: drop-shadow(0 0 6px #22D31B); }
        .walker { position: absolute; bottom: calc(100% - 2px); left: -90px; animation: march 24s linear infinite; }
        .walker.w2 { animation-duration: 34s; animation-delay: -12s; }
        .ant { overflow: visible; animation: bob .25s ease-in-out infinite; }
        .ant-leg.a { animation: legA .5s ease-in-out infinite; }
        .ant-leg.b { animation: legB .5s ease-in-out infinite; }

        /* Stats */
        .e-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 20px; }
        .e-stat { position: relative; overflow: hidden; background: ${theme.cardBg}; border: 1.5px solid ${theme.cardBorder}; border-radius: 20px; padding: 18px 16px; transition: transform .3s, box-shadow .3s, border-color .3s; }
        .e-stat:hover { transform: translateY(-6px) scale(1.02); border-color: var(--sc); box-shadow: 0 18px 40px rgba(0,0,0,.1), 0 0 26px color-mix(in srgb, var(--sc) 28%, transparent); }
        .e-stat::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px; background: var(--sc); box-shadow: 0 0 12px var(--sc); transform: scaleX(0); transform-origin: left; transition: transform .45s; }
        .e-stat:hover::before { transform: scaleX(1); }
        .e-stat-glow { position: absolute; width: 110px; height: 110px; right: -40px; top: -40px; border-radius: 50%; background: var(--sc); filter: blur(40px); opacity: .18; animation: haloPulse 5s ease-in-out infinite; }
        .e-stat-ico { position: relative; width: 42px; height: 42px; border-radius: 13px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; background: color-mix(in srgb, var(--sc) 14%, transparent); transition: transform .4s cubic-bezier(.3,1.7,.5,1); }
        .e-stat:hover .e-stat-ico { transform: rotate(-12deg) scale(1.18); }

        /* Gráfico */
        .e-card { position: relative; background: ${theme.cardBg}; border: 1.5px solid ${theme.cardBorder}; border-radius: 24px; padding: 24px; margin-bottom: 24px; overflow: hidden; box-shadow: 0 8px 28px rgba(0,0,0,.05); }
        .e-card::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none; background: conic-gradient(from var(--ang), #FF7A00, transparent 30%, #22D31B 55%, transparent 80%, #FF7A00); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; opacity: .35; animation: ledSpin 7s linear infinite; }
        .ea-section { display: grid; gap: 14px; margin-bottom: 24px; color: ${theme.text}; }
        .ea-section .e-card { margin: 0; padding: clamp(12px, 3vw, 24px); min-width: 0; }
        .ea-section .e-card::before { animation: none; opacity: .16; }
        .ea-section h2 { margin: 0; font-size: 1.02rem; letter-spacing: -.02em; }
        .ea-muted { color: ${theme.textMuted}; font-size: .76rem; margin: 5px 0 0; }
        .ea-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
        .ea-filters { display: flex; gap: 5px; flex-wrap: wrap; }
        .ea-filters button { border: 1px solid ${theme.cardBorder}; border-radius: 8px; min-height: 34px; padding: 4px 9px; color: ${theme.text}; background: ${theme.cardBg}; font: 650 .72rem var(--body); cursor: pointer; }
        .ea-filters button[aria-pressed="true"] { color: #582309; border-color: #ed9146; background: #ffdbb4; }
        .ea-filters button:focus-visible, .ea-details summary:focus-visible { outline: 2px solid #e68126; outline-offset: 2px; }
        .ea-plot { display: grid; grid-template-columns: 48px minmax(0, 1fr); margin-top: 12px; height: 184px; }
        .ea-plot svg { display: block; width: 100%; height: 184px; }
        .ea-axis { display: flex; flex-direction: column; justify-content: space-between; padding: 13px 0; }
        .ea-axis, .ea-months { color: ${theme.textMuted}; font: .65rem var(--mono); }
        .ea-gridline { stroke: ${theme.line}; stroke-dasharray: 4 5; vector-effect: non-scaling-stroke; }
        .ea-line { fill: none; stroke: #e46c15; stroke-width: 2.5; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
        .ea-point { stroke: #c55714; stroke-width: 6; stroke-linecap: round; vector-effect: non-scaling-stroke; }
        .ea-months { position: relative; height: 1em; margin-left: 48px; }
        .ea-months span { position: absolute; transform: translateX(-50%); }
        .ea-details { margin-top: 16px; font-size: .78rem; }
        .ea-details summary { width: fit-content; cursor: pointer; font-weight: 650; }
        .ea-details table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        .ea-details th, .ea-details td { padding: 7px 0; border-bottom: 1px solid ${theme.line}; text-align: left; }
        .ea-details td, .ea-details thead th:last-child { text-align: right; }
        .ea-secondary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
        .ea-summary { display: grid; gap: 12px; margin: 16px 0 0; }
        .ea-summary div { border-top: 1px solid ${theme.line}; padding-top: 9px; }
        .ea-summary dt { font-size: .74rem; color: ${theme.textMuted}; }
        .ea-summary dd { font: 700 1.24rem var(--mono); margin: 5px 0 0; overflow-wrap: anywhere; }
        .ea-status { margin: 16px 0 0; padding: 0; list-style: none; display: grid; gap: 12px; }
        .ea-status li > div:first-child { display: flex; justify-content: space-between; gap: 5px; font-size: .75rem; margin-bottom: 5px; }
        .ea-status strong { font: 650 .71rem var(--mono); }
        .ea-track { height: 6px; background: ${theme.line}; border-radius: 20px; overflow: hidden; }
        .ea-track span { height: 100%; display: block; transform-origin: left; border-radius: inherit; }
        @media (max-width: 620px) {
          .ea-secondary { grid-template-columns: 1fr; }
          .ea-month-alternate { visibility: hidden; }
        }

        /* Pedidos */
        .e-order { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: ${theme.cardBg}; border: 1.5px solid ${theme.cardBorder}; border-radius: 18px; padding: 14px 16px; overflow: hidden; transition: transform .3s, border-color .3s, box-shadow .3s; }
        .e-order::before { content: ''; position: absolute; left: 0; top: 18%; bottom: 18%; width: 4px; border-radius: 4px; background: linear-gradient(#22D31B, #FF7A00); box-shadow: 0 0 10px #22D31B; transform: scaleY(0); transition: transform .3s; }
        .e-order:hover { transform: translateX(6px); border-color: rgba(34,211,27,.5); box-shadow: 0 12px 30px rgba(34,211,27,.14); }
        .e-order:hover::before { transform: scaleY(1); }
        .e-order-ico { width: 38px; height: 38px; border-radius: 12px; background: rgba(34,211,27,.12); display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform .35s cubic-bezier(.3,1.7,.5,1); }
        .e-order:hover .e-order-ico { transform: rotate(-10deg) scale(1.15); background: rgba(34,211,27,.22); }
        .e-price { font-weight: 800; color: #22D31B; font-size: .95rem; text-shadow: 0 0 14px rgba(34,211,27,.35); }
        .e-empty { position: relative; background: ${theme.cardBg}; border: 1.5px dashed ${theme.line}; border-radius: 22px; padding: 44px 20px 50px; text-align: center; overflow: hidden; }
        .e-skel { height: 66px; border-radius: 18px; background: linear-gradient(90deg, ${theme.line}, rgba(255,122,0,.15), ${theme.line}); background-size: 200% 100%; animation: gradMove 1.4s linear infinite; opacity: .6; }

        @media (max-width: 700px) { .e-stats { grid-template-columns: repeat(2, 1fr); } .e-title { font-size: 1.6rem; } .e-wallet { padding: 24px 20px 74px; } }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } }
      `}</style>

      <div className="e-bg" aria-hidden="true">
        <span className="e-orb a" /><span className="e-orb b" />
        {!reduceMotion && leaves.map((l, i) => <FloatingLeaf key={i} {...l} />)}
      </div>

      <div style={{ position: 'relative', zIndex: 1, padding: '28px 20px 60px', maxWidth: 1000, margin: '0 auto', fontFamily: 'var(--body)' }}>

        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 26 }}>
          <div className="e-eyebrow"><span className="e-live" />painel financeiro</div>
          <h1 className="e-title">
            <span>Meus <span className="e-grad">Ganhos</span></span>
            <span className="e-title-ico"><Icon name="money" size={22} color="#fff" /></span>
          </h1>
          <p style={{ color: theme.textMuted, fontSize: '0.9rem', marginTop: 8 }}>Acompanhe sua receita e carteira em tempo real</p>
        </motion.div>

        {/* Carteira */}
        <motion.div className="e-wallet" initial={{ opacity: 0, scale: 0.97, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.08, type: 'spring', stiffness: 140, damping: 18 }}>
          <span className="e-wallet-led" aria-hidden="true" />
          <span className="e-shine" aria-hidden="true" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
            <i key={i} className="e-leaf" aria-hidden="true" style={{ left: `${5 + i * 12}%`, animationDelay: `${-i * 1.2}s`, animationDuration: `${7 + (i % 3) * 2}s`, fontSize: 12 + (i % 3) * 4 }}>🍃</i>
          ))}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
            <Coin size={52} />
            <div>
              <p style={{ fontSize: '0.82rem', opacity: 0.92, margin: 0, fontWeight: 600 }}>Saldo disponível na carteira</p>
              <p style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '3rem', lineHeight: 1.1, margin: '4px 0 0', textShadow: '0 4px 24px rgba(0,0,0,.3)' }}>
                <CountUp value={wallet.balance || 0} format={v => formatCurrency(v)} />
              </p>
            </div>
          </div>
          {wallet.held > 0 && (
            <motion.div className="e-held" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
              <span className="e-lock"><Icon name="lock" size={19} color="#fff" /></span>
              <div>
                <p style={{ fontSize: '0.84rem', fontWeight: 800, margin: 0 }}>{formatCurrency(wallet.held)} em custódia</p>
                <p style={{ fontSize: '0.7rem', opacity: 0.88, margin: '2px 0 0' }}>Será liberado após conclusão dos pedidos</p>
              </div>
            </motion.div>
          )}
          <div className="e-ground" aria-hidden="true">
            <div className="walker"><MiniAnt size={46} /></div>
            <div className="walker w2"><MiniAnt size={34} /></div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="e-stats">
          {stats.map((s, i) => (
            <motion.div key={s.label} className="e-stat" style={{ '--sc': s.color }} initial={{ opacity: 0, y: 16, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15 + i * 0.08, type: 'spring', stiffness: 160, damping: 17 }}>
              <span className="e-stat-glow" />
              <div className="e-stat-ico"><Icon name={s.icon} size={20} color={s.color} /></div>
              <p style={{ position: 'relative', fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.3rem', color: s.color, margin: 0, lineHeight: 1.1 }}>
                {s.value === null ? '—' : <CountUp value={s.value} format={s.format} duration={1.1} />}
              </p>
              <p style={{ position: 'relative', fontSize: '0.72rem', color: theme.textMuted, marginTop: 4, fontWeight: 600 }}>{s.label}</p>
            </motion.div>
          ))}
        </div>

        <EarningsAnalytics orders={orders} monthlyData={monthlyData} loading={loading} ordersFailed={ordersFailed} />

        {/* Pedidos concluídos */}
        <div>
          <p style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: '1.05rem', color: theme.text, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 30, height: 30, borderRadius: 10, background: 'rgba(34,211,27,.12)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="checkCircle" size={16} color="#22D31B" /></span>
            Pedidos concluídos
          </p>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{[0, 1, 2].map(i => <div key={i} className="e-skel" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
          ) : ordersFailed ? (
            <p className="e-empty" role="status" style={{ color: theme.textMuted }}>Não foi possível carregar os pedidos.</p>
          ) : completed.length === 0 ? (
            <div className="e-empty">
              <div style={{ display: 'inline-block', animation: 'floaty 3s ease-in-out infinite', marginBottom: 10 }}><MiniAnt size={72} /></div>
              <p style={{ fontSize: '0.9rem', fontWeight: 800, color: theme.text, margin: '0 0 4px' }}>Nenhum pedido concluído ainda</p>
              <p style={{ fontSize: '0.8rem', color: theme.textMuted, margin: 0 }}>Conclua seu primeiro serviço e acompanhe seus ganhos aqui 🍃</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {completed.slice(0, 8).map((o, i) => (
                <motion.div key={o.id} className="e-order" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.06, type: 'spring', stiffness: 200, damping: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div className="e-order-ico"><Icon name="check" size={18} color="#22D31B" strokeWidth={2.6} /></div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontWeight: 800, fontSize: '0.88rem', color: theme.text, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.service_title || `Pedido #${o.id}`}</p>
                      <p style={{ fontSize: '0.74rem', color: theme.textMuted, margin: '2px 0 0' }}>{o.client_name} · {formatDate(o.completed_at || o.created_at)}</p>
                    </div>
                  </div>
                  <p className="e-price" style={{ margin: 0, flexShrink: 0 }}>{formatCurrency(o.price)}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}