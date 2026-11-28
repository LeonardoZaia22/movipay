/**
 * shortsDb.js
 * ───────────
 * "Banco" local (localStorage + IndexedDB para mídia) de Shorts, comentários,
 * curtidas, seguidores e assinaturas de plano. Segue o mesmo padrão do
 * mockDb.js: tudo persiste no navegador e é compartilhado entre as contas
 * (o que o trabalhador publica aparece para o cliente).
 *
 * Quando o site passar a usar a API real, as rotas de api.js apontam para os
 * endpoints equivalentes (/shorts, /plans, /workers/:id/follow) e este arquivo
 * deixa de ser usado.
 */
import { mockDb } from './mockDb';
import { mediaStore } from './mediaStore';
import { getPlans, getPlan, planRank } from './plansData';

const K = {
  shorts: 'movipay_shorts_v1',
  comments: 'movipay_short_comments_v1',
  likes: 'movipay_short_likes_v1',
  follows: 'movipay_follows_v1',
  subs: 'movipay_subscriptions_v1',
  payments: 'movipay_plan_payments_v1',
  views: 'movipay_short_views_v1',
};

const CATEGORY_NAMES = {
  eletrica: 'Elétrica', hidraulica: 'Hidráulica', encanamento: 'Encanamento', limpeza: 'Limpeza',
  pintura: 'Pintura', jardinagem: 'Jardinagem', informatica: 'Informática', mudanca: 'Mudança',
  reforma: 'Reforma', 'cuidado-pessoal': 'Cuidado pessoal', aulas: 'Aulas',
};

const hoursAgo = (h) => new Date(Date.now() - h * 3600000).toISOString();

/* ─── Dados iniciais (demonstração) ─────────────────────────────── */
const SEED_SHORTS = [
  { id: 1, worker_id: 2, media_type: 'video', media: [{ type: 'video', src: '/shorts/eletrica-demo.mp4' }], caption: 'Troca de disjuntor concluída hoje ⚡ Segurança em primeiro lugar!', created_at: hoursAgo(3), views: 184 },
  { id: 2, worker_id: 4, media_type: 'image', media: [{ type: 'image', src: '/img/faxineira.jpg' }], caption: 'Limpeza pós-obra finalizada. Do pó de cimento ao brilho total ✨', created_at: hoursAgo(9), views: 240 },
  { id: 3, worker_id: 3, media_type: 'carousel', media: [{ type: 'image', src: '/img/pedreiro.jpg' }, { type: 'image', src: '/img/mudanca.jpg' }], caption: 'Reparo e acabamento: antes e depois (deslize para ver) 🔧', created_at: hoursAgo(20), views: 97 },
  { id: 4, worker_id: 4, media_type: 'video', media: [{ type: 'video', src: '/shorts/pintura-demo.mp4' }], caption: 'Parede renovada depois da limpeza fina 🎨', created_at: hoursAgo(31), views: 311 },
  { id: 5, worker_id: 2, media_type: 'image', media: [{ type: 'image', src: '/img/eletricista.jpg' }], caption: 'Quadro de energia novinho, tudo identificado e com garantia.', created_at: hoursAgo(48), views: 128 },
  { id: 6, worker_id: 3, media_type: 'image', media: [{ type: 'image', src: '/img/jardineiro.jpg' }], caption: 'Dica de quem atende em Mauá: revise os registros antes do inverno 💧', created_at: hoursAgo(70), views: 64 },
];

const SEED_COMMENTS = [
  { id: 1, short_id: 1, user_id: 1, user_name: 'Ana Cliente', content: 'Ficou impecável! Contratei o Bruno semana passada e recomendo.', created_at: hoursAgo(2) },
  { id: 2, short_id: 1, user_id: 9001, user_name: 'Paulo R.', content: 'Qual a região que você atende?', created_at: hoursAgo(1.5) },
  { id: 3, short_id: 2, user_id: 9002, user_name: 'Juliana M.', content: 'Que trabalho lindo, Maria! 😍', created_at: hoursAgo(6) },
  { id: 4, short_id: 4, user_id: 9003, user_name: 'Marcos T.', content: 'Dá pra fazer orçamento pra um apartamento de 70m²?', created_at: hoursAgo(20) },
];

const SEED_LIKES = { 1: [9001, 9002, 9003, 9004, 9005, 9006], 2: [9001, 9002, 9007, 9008, 9009], 3: [9004], 4: [9001, 9002, 9003, 9005, 9006, 9007, 9008], 5: [9003, 9009], 6: [] };
const SEED_FOLLOWS = { 9001: [2, 4], 9002: [4], 9003: [2, 3], 9004: [2] }; // seguidores fictícios (só contam número)
const SEED_SUBS = { 2: 'operaria', 4: 'rainha' };

/* ─── Helpers de storage ────────────────────────────────────────── */
function read(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch { /* ignora */ }
  try { localStorage.setItem(key, JSON.stringify(fallback)); } catch { /* ignora */ }
  return fallback;
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}
const nextId = (list) => list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
const me = () => mockDb.getCurrentUser();

function httpError(status, message) {
  const err = new Error(message);
  err.response = { status, data: { message } };
  throw err;
}

/* ─── Assinaturas ───────────────────────────────────────────────── */
function getSubs() { return read(K.subs, {}); }

export function planSlugOf(userId) {
  const subs = getSubs();
  const entry = subs[userId];
  if (entry) {
    if (entry.status === 'active' && new Date(entry.period_end) > new Date()) return entry.plan_slug;
    if (entry.status === 'cancelled' && new Date(entry.period_end) > new Date()) return entry.plan_slug; // vale até o fim do período
    return 'formiga';
  }
  return SEED_SUBS[userId] || 'formiga';
}

/* ─── Shorts ────────────────────────────────────────────────────── */
const getShorts = () => read(K.shorts, SEED_SHORTS);
const getComments = () => read(K.comments, SEED_COMMENTS);
const getLikes = () => read(K.likes, SEED_LIKES);
const getFollows = () => read(K.follows, SEED_FOLLOWS);

function workerInfo(w) {
  const seed = mockDb.getWorkers().find((u) => String(u.id) === String(w));
  return seed || null;
}

function decorate(s, viewerId) {
  const comments = getComments().filter((c) => c.short_id === s.id);
  const likes = getLikes()[s.id] || [];
  const follows = getFollows();
  const seedWorker = workerInfo(s.worker_id);
  const w = seedWorker || s.worker || {};
  const followers = Object.values(follows).filter((arr) => arr.includes(s.worker_id)).length;
  const plan = planSlugOf(s.worker_id);
  return {
    id: s.id,
    worker_id: s.worker_id,
    media_type: s.media_type,
    media: s.media,
    caption: s.caption,
    created_at: s.created_at,
    updated_at: s.updated_at || null,
    views: s.views || 0,
    worker_name: w.name || 'Profissional',
    worker_avatar_url: w.avatar_url || '',
    worker_avg_rating: w.avg_rating || null,
    worker_is_available: w.is_available !== false,
    worker_city: w.city || '',
    worker_phone: w.phone || '',
    worker_verified: !!w.is_verified,
    category: w.category || '',
    category_name: CATEGORY_NAMES[w.category] || (w.category ? w.category : 'Serviços'),
    worker_plan: plan,
    worker_plan_badge: plan === 'formiga' ? null : getPlan('worker', plan).badge_label,
    worker_followers: followers,
    comments_count: comments.length,
    likes_count: likes.length,
    liked_by_me: viewerId != null && likes.includes(viewerId),
    following: viewerId != null && (follows[viewerId] || []).includes(s.worker_id),
    is_mine: viewerId != null && String(s.worker_id) === String(viewerId),
  };
}

/** Relevância: nota do profissional + recência, multiplicada pelo peso do plano (mesma ideia do app). */
function feedScore(d, following) {
  const rating = (parseFloat(d.worker_avg_rating) || 4) / 5;
  const ageH = (Date.now() - new Date(d.created_at).getTime()) / 3600000;
  const recency = Math.max(0, 1 - ageH / 168);
  const base = rating * 0.45 + recency * 0.4 + (following ? 0.15 : 0);
  return base * getPlan('worker', d.worker_plan).exposure_weight;
}

export const shortsDb = {
  feed() {
    const viewer = me()?.id;
    const follows = (getFollows()[viewer] || []);
    return getShorts()
      .map((s) => decorate(s, viewer))
      .sort((a, b) => feedScore(b, follows.includes(b.worker_id)) - feedScore(a, follows.includes(a.worker_id)));
  },

  mine() {
    const viewer = me()?.id;
    const list = getShorts().filter((s) => String(s.worker_id) === String(viewer)).map((s) => decorate(s, viewer))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const planSlug = planSlugOf(viewer);
    const plan = getPlan('worker', planSlug);
    const totals = {
      views: list.reduce((n, s) => n + s.views, 0),
      likes: list.reduce((n, s) => n + s.likes_count, 0),
      comments: list.reduce((n, s) => n + s.comments_count, 0),
    };
    return {
      shorts: list,
      plan_slug: planSlug,
      stats: plan.has_stats ? { ...totals, advanced: plan.has_advanced_stats, followers: list[0]?.worker_followers ?? this.followersOf(viewer) } : null,
    };
  },

  byWorker(workerId) {
    const viewer = me()?.id;
    return getShorts().filter((s) => String(s.worker_id) === String(workerId)).map((s) => decorate(s, viewer))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  followersOf(workerId) {
    return Object.values(getFollows()).filter((arr) => arr.includes(Number(workerId))).length;
  },

  create({ media, caption }) {
    const user = me();
    if (!user || user.mode !== 'worker') httpError(403, 'Apenas trabalhadores podem publicar.');
    if (!Array.isArray(media) || media.length === 0) httpError(400, 'Adicione ao menos uma foto ou vídeo.');
    const hasVideo = media.some((m) => m.type === 'video');
    if (hasVideo && media.length > 1) httpError(400, 'Vídeo deve ser publicado sozinho (um por publicação).');
    if (media.length > 5) httpError(400, 'No máximo 5 fotos por publicação.');
    const all = getShorts();
    const short = {
      id: nextId(all),
      worker_id: user.id,
      media_type: hasVideo ? 'video' : media.length > 1 ? 'carousel' : 'image',
      media,
      caption: (caption || '').trim().slice(0, 500),
      created_at: new Date().toISOString(),
      views: 0,
      // Snapshot do autor: contas novas não existem na lista fixa de trabalhadores.
      worker: { name: user.name, avatar_url: user.avatar_url || '', avg_rating: user.avg_rating || null, is_available: user.is_available !== false, city: user.city || '', phone: user.phone || '', category: user.category || '', is_verified: !!user.is_verified },
    };
    write(K.shorts, [short, ...all]);
    return decorate(short, user.id);
  },

  async update(id, { media, caption }) {
    const user = me();
    const all = getShorts();
    const idx = all.findIndex((s) => String(s.id) === String(id));
    if (idx < 0) httpError(404, 'Publicação não encontrada.');
    if (String(all[idx].worker_id) !== String(user?.id)) httpError(403, 'Você só pode editar as suas publicações.');
    const current = all[idx];
    const next = { ...current, updated_at: new Date().toISOString() };
    if (caption !== undefined) next.caption = String(caption).trim().slice(0, 500);
    if (media !== undefined) {
      if (!media.length) httpError(400, 'A publicação precisa ter ao menos uma mídia.');
      const hasVideo = media.some((m) => m.type === 'video');
      if (hasVideo && media.length > 1) httpError(400, 'Vídeo deve ser publicado sozinho.');
      if (media.length > 5) httpError(400, 'No máximo 5 fotos por publicação.');
      const keep = new Set(media.map((m) => m.src));
      await Promise.all(current.media.filter((m) => !keep.has(m.src)).map((m) => mediaStore.remove(m.src)));
      next.media = media;
      next.media_type = hasVideo ? 'video' : media.length > 1 ? 'carousel' : 'image';
    }
    all[idx] = next;
    write(K.shorts, all);
    return decorate(next, user.id);
  },

  async remove(id) {
    const user = me();
    const all = getShorts();
    const target = all.find((s) => String(s.id) === String(id));
    if (!target) httpError(404, 'Publicação não encontrada.');
    if (String(target.worker_id) !== String(user?.id)) httpError(403, 'Você só pode remover as suas publicações.');
    await Promise.all(target.media.map((m) => mediaStore.remove(m.src)));
    write(K.shorts, all.filter((s) => s.id !== target.id));
    write(K.comments, getComments().filter((c) => c.short_id !== target.id));
    const likes = getLikes();
    delete likes[target.id];
    write(K.likes, likes);
    return { success: true };
  },

  comments(shortId) {
    const viewer = me()?.id;
    const short = getShorts().find((s) => String(s.id) === String(shortId));
    return getComments()
      .filter((c) => String(c.short_id) === String(shortId))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((c) => ({ ...c, is_mine: String(c.user_id) === String(viewer), is_author: short && String(c.user_id) === String(short.worker_id) }));
  },

  addComment(shortId, content) {
    const user = me();
    const text = (content || '').trim();
    if (!text) httpError(400, 'Escreva um comentário.');
    const all = getComments();
    const c = { id: nextId(all), short_id: Number(shortId), user_id: user.id, user_name: user.name, content: text.slice(0, 300), created_at: new Date().toISOString() };
    write(K.comments, [c, ...all]);
    return { ...c, is_mine: true };
  },

  removeComment(shortId, commentId) {
    const user = me();
    const all = getComments();
    const c = all.find((x) => String(x.id) === String(commentId));
    const short = getShorts().find((s) => String(s.id) === String(shortId));
    const canDelete = c && (String(c.user_id) === String(user?.id) || String(short?.worker_id) === String(user?.id));
    if (!canDelete) httpError(403, 'Sem permissão para remover este comentário.');
    write(K.comments, all.filter((x) => x.id !== c.id));
    return { success: true };
  },

  like(shortId, on = true) {
    const user = me();
    const likes = getLikes();
    const set = new Set(likes[shortId] || []);
    on ? set.add(user.id) : set.delete(user.id);
    likes[shortId] = [...set];
    write(K.likes, likes);
    return { liked: on, likes_count: set.size };
  },

  registerView(shortId) {
    // Uma visualização por pessoa por sessão do navegador.
    const key = `${K.views}:${me()?.id}:${shortId}`;
    try {
      if (sessionStorage.getItem(key)) return { counted: false };
      sessionStorage.setItem(key, '1');
    } catch { /* sem sessionStorage: conta mesmo assim */ }
    const all = getShorts();
    const s = all.find((x) => String(x.id) === String(shortId));
    if (!s || String(s.worker_id) === String(me()?.id)) return { counted: false };
    s.views = (s.views || 0) + 1;
    write(K.shorts, all);
    return { counted: true, views: s.views };
  },

  /* seguir */
  follow(workerId, on = true) {
    const user = me();
    const wid = Number(workerId);
    if (wid === Number(user.id)) httpError(400, 'Você não pode seguir a si mesmo.');
    const follows = getFollows();
    const set = new Set(follows[user.id] || []);
    on ? set.add(wid) : set.delete(wid);
    follows[user.id] = [...set];
    write(K.follows, follows);
    return { following: on, followers: this.followersOf(wid) };
  },
};

/* ─── Planos ────────────────────────────────────────────────────── */
function audienceOf(user) { return user?.mode === 'worker' ? 'worker' : 'client'; }

function makePixCode(amount) {
  const rnd = Math.random().toString(36).slice(2, 12).toUpperCase();
  return `00020126580014BR.GOV.BCB.PIX0136movipay-demo-${rnd}5204000053039865406${amount.toFixed(2).replace('.', '')}5802BR5908MOVIPAY6009SAOPAULO62070503***6304DEMO`;
}

export const plansDb = {
  list() {
    const user = me();
    const audience = audienceOf(user);
    return { audience, plans: getPlans(audience), current: planSlugOf(user?.id) };
  },

  mine() {
    const user = me();
    const audience = audienceOf(user);
    const entry = getSubs()[user?.id] || null;
    const slug = planSlugOf(user?.id);
    const plan = getPlan(audience, slug);
    const payments = read(K.payments, []).filter((p) => String(p.user_id) === String(user?.id)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return {
      audience,
      plan_slug: slug,
      plan,
      subscription: entry && slug !== 'formiga' ? { ...entry, plan_name: plan.nome } : (SEED_SUBS[user?.id] && !entry ? { plan_slug: slug, status: 'active', period_end: new Date(Date.now() + 20 * 864e5).toISOString(), plan_name: plan.nome } : null),
      payments,
    };
  },

  /** Inicia a assinatura. Plano grátis troca na hora; pago cria uma cobrança Pix pendente. */
  subscribe(slug) {
    const user = me();
    const audience = audienceOf(user);
    const plan = getPlans(audience).find((p) => p.slug === slug);
    if (!plan) httpError(404, 'Plano não encontrado.');
    if (slug === planSlugOf(user.id)) httpError(400, 'Este já é o seu plano atual.');

    if (plan.price === 0) {
      const subs = getSubs();
      const current = subs[user.id] || (SEED_SUBS[user.id] ? { plan_slug: SEED_SUBS[user.id], status: 'active', period_end: new Date(Date.now() + 20 * 864e5).toISOString() } : null);
      // Mantém os benefícios até o fim do período já pago.
      subs[user.id] = current && new Date(current.period_end) > new Date()
        ? { ...current, status: 'cancelled' }
        : { plan_slug: 'formiga', status: 'active', started_at: new Date().toISOString(), period_end: new Date(Date.now() + 365 * 864e5).toISOString() };
      write(K.subs, subs);
      return { switched: true, immediate: !(current && new Date(current.period_end) > new Date()) };
    }

    const payments = read(K.payments, []);
    const payment = {
      id: nextId(payments), user_id: user.id, plan_slug: slug, plan_name: plan.nome, amount: plan.price,
      status: 'pending', method: 'pix', pix_code: makePixCode(plan.price), created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30 * 60000).toISOString(),
    };
    write(K.payments, [payment, ...payments]);
    return { switched: false, payment };
  },

  /** Confirma o pagamento e ativa o plano (no backend real, quem confirma é o gateway). */
  confirmPayment(paymentId) {
    const user = me();
    const payments = read(K.payments, []);
    const p = payments.find((x) => String(x.id) === String(paymentId) && String(x.user_id) === String(user?.id));
    if (!p) httpError(404, 'Pagamento não encontrado.');
    if (p.status !== 'pending') httpError(400, 'Este pagamento já foi processado.');
    if (new Date(p.expires_at) < new Date()) { p.status = 'expired'; write(K.payments, payments); httpError(400, 'Cobrança expirada. Gere uma nova.'); }
    p.status = 'approved';
    p.paid_at = new Date().toISOString();
    write(K.payments, payments);
    const subs = getSubs();
    subs[user.id] = { plan_slug: p.plan_slug, status: 'active', started_at: p.paid_at, period_end: new Date(Date.now() + 30 * 864e5).toISOString() };
    write(K.subs, subs);
    return { payment: p, plan_slug: p.plan_slug };
  },

  cancelPayment(paymentId) {
    const payments = read(K.payments, []);
    const p = payments.find((x) => String(x.id) === String(paymentId));
    if (p && p.status === 'pending') { p.status = 'cancelled'; write(K.payments, payments); }
    return { success: true };
  },

  cancel() {
    const user = me();
    const subs = getSubs();
    let entry = subs[user.id];
    if (!entry && SEED_SUBS[user.id]) entry = { plan_slug: SEED_SUBS[user.id], status: 'active', started_at: hoursAgo(240), period_end: new Date(Date.now() + 20 * 864e5).toISOString() };
    if (!entry || entry.plan_slug === 'formiga') httpError(400, 'Você não tem uma assinatura paga ativa.');
    subs[user.id] = { ...entry, status: 'cancelled' };
    write(K.subs, subs);
    return { message: `Assinatura cancelada. Você mantém os benefícios até ${new Date(entry.period_end).toLocaleDateString('pt-BR')}.` };
  },
};

export { planRank };
