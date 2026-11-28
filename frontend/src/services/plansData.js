/**
 * plansData.js
 * ────────────
 * Catálogo dos planos do MoviPay.
 *
 * Trabalhador: textos, preços e pesos idênticos ao do app (seed 10_subscription_plans.sql).
 * Cliente: mesma escada Formiga → Operária → Rainha, com benefícios pensados
 * para quem contrata (o app mobile ainda não tem planos para cliente).
 *
 * `features` está em ordem de "revelação": a tela mostra os benefícios em sequência.
 */

export const WORKER_PLANS = [
  {
    slug: 'formiga',
    nome: 'Formiga',
    emoji: '🐜',
    tagline: 'Tudo o que você precisa para começar a receber clientes.',
    price: 0,
    exposure_weight: 1.0,
    badge_label: null,
    has_stats: false,
    has_advanced_stats: false,
    features: [
      'Perfil profissional completo',
      'Publicação de Shorts (fotos e vídeos)',
      'Aparecer nas buscas normais',
      'Receber contatos de clientes',
      'Chat com clientes',
      'Recursos básicos da plataforma',
    ],
  },
  {
    slug: 'operaria',
    nome: 'Operária',
    emoji: '🛠️',
    tagline: 'Mais visibilidade e números para crescer.',
    price: 19.9,
    exposure_weight: 1.35,
    badge_label: 'Operária',
    has_stats: true,
    has_advanced_stats: false,
    features: [
      'Tudo do plano Formiga',
      'Maior exposição nas buscas',
      'Perfil com destaque visual',
      'Prioridade na exibição de profissionais',
      'Estatísticas básicas de perfil e publicações',
      'Destaque dentro da sua categoria',
      'Mais ferramentas de divulgação',
    ],
  },
  {
    slug: 'rainha',
    nome: 'Rainha',
    emoji: '👑',
    tagline: 'Exposição máxima e estatísticas avançadas.',
    price: 39.9,
    exposure_weight: 1.7,
    badge_label: 'Rainha',
    has_stats: true,
    has_advanced_stats: true,
    features: [
      'Tudo do plano Operária',
      'Exposição máxima permitida pela plataforma',
      'Maior destaque nas buscas',
      'Perfil destacado e selo de plano premium',
      'Destaque nas categorias',
      'Estatísticas avançadas de perfil',
      'Estatísticas completas dos Shorts (views, curtidas, comentários)',
      'Recursos avançados de divulgação',
      'Prioridade de exibição nas áreas adequadas da plataforma',
    ],
  },
];

export const CLIENT_PLANS = [
  {
    slug: 'formiga',
    nome: 'Formiga',
    emoji: '🐜',
    tagline: 'O essencial para encontrar e contratar bons profissionais.',
    price: 0,
    exposure_weight: 1.0,
    folhas_multiplier: 1.0,
    badge_label: null,
    features: [
      'Buscar profissionais e ver os Shorts',
      'Pedir orçamentos e agendar serviços',
      'Chat com os profissionais',
      'Seguir e favoritar trabalhadores',
      'Acumular Folhas a cada serviço concluído',
    ],
  },
  {
    slug: 'operaria',
    nome: 'Operária',
    emoji: '🛠️',
    tagline: 'Ganhe mais Folhas e seja atendido primeiro.',
    price: 9.9,
    exposure_weight: 1.35,
    folhas_multiplier: 1.5,
    badge_label: 'Operária',
    features: [
      'Tudo do plano Formiga',
      'Folhas ×1,5 em serviços, avaliações e bônus diário',
      'Seus pedidos de orçamento aparecem com destaque para os profissionais',
      'Selo Operária no seu perfil',
      'Salvar Shorts e profissionais em coleções',
      'Suporte com prioridade',
    ],
  },
  {
    slug: 'rainha',
    nome: 'Rainha',
    emoji: '👑',
    tagline: 'O máximo de vantagens para quem contrata sempre.',
    price: 19.9,
    exposure_weight: 1.7,
    folhas_multiplier: 2.0,
    badge_label: 'Rainha',
    features: [
      'Tudo do plano Operária',
      'Folhas ×2 em serviços, avaliações e bônus diário',
      'Prioridade máxima nos orçamentos: propostas chegam primeiro até você',
      'Selo Rainha e perfil destacado',
      'Acesso antecipado a recompensas e novidades',
      'Resgates de Folhas com condições especiais',
      'Suporte prioritário no atendimento',
    ],
  },
];

export const PLAN_ORDER = ['formiga', 'operaria', 'rainha'];

export function getPlans(audience) {
  return audience === 'worker' ? WORKER_PLANS : CLIENT_PLANS;
}

export function getPlan(audience, slug) {
  return getPlans(audience).find((p) => p.slug === slug) || getPlans(audience)[0];
}

export function planRank(slug) {
  const i = PLAN_ORDER.indexOf(slug);
  return i < 0 ? 0 : i;
}
