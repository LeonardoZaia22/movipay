'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export function WorkshopSection() {
  return <>
    <div className="landing-neon-line" aria-hidden="true" />
    <section className="landing-workshop">
      <div className="landing-workshop-inner">
        <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
          <span className="landing-kicker">UMA REDE FEITA DE GENTE</span>
          <h2>Quando dois caminhos se encontram, a cidade ganha vida.</h2>
          <p>De um lado, alguém com uma ideia ou um problema. Do outro, quem sabe transformar isso em solução. A MoviPay acende essa conexão, bairro por bairro.</p>
          <Link href="/register" className="btn-primary">Entrar nessa equipe ↗</Link>
        </motion.div>
        <div className="landing-workshop-visual" aria-label="Duas mãos aproximam uma peça luminosa, representando cliente e profissional">
          <div className="landing-tool-orbit" />
          <svg viewBox="0 0 500 380" role="img" aria-hidden="true">
            <defs><linearGradient id="handGradient"><stop stopColor="#ffb56d"/><stop offset="1" stopColor="#ea7736"/></linearGradient><radialGradient id="workGlow"><stop stopColor="#e8ff9b"/><stop offset="1" stopColor="#77d75a" stopOpacity="0"/></radialGradient></defs>
            <circle cx="250" cy="190" r="110" fill="url(#workGlow)" />
            <g className="landing-hand"><path d="M-12 235 Q65 180 125 190 L182 161 Q197 154 202 170 Q205 180 190 190 L160 210 L222 195 Q240 190 243 203 Q245 217 226 223 L166 246 Q125 278 65 270 L-12 302Z" fill="url(#handGradient)" stroke="#7b3f2d" strokeWidth="5"/></g>
            <g className="landing-hand right"><path d="M512 235 Q435 180 375 190 L318 161 Q303 154 298 170 Q295 180 310 190 L340 210 L278 195 Q260 190 257 203 Q255 217 274 223 L334 246 Q375 278 435 270 L512 302Z" fill="#91cb80" stroke="#315c36" strokeWidth="5"/></g>
            <circle cx="250" cy="190" r="37" fill="#fff9b3" stroke="#ffad52" strokeWidth="6"/><path d="M250 165 L256 182 L274 185 L260 197 L263 215 L250 206 L237 215 L240 197 L226 185 L244 182Z" fill="#f27f35"/>
            <path d="M250 115v-27M315 140l22-19M185 140l-22-19M250 266v28M321 241l20 19M179 241l-20 19" stroke="#f8cd67" strokeWidth="5" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
    </section>
    <div className="landing-neon-line" aria-hidden="true" />
  </>;
}

export function ServicesSection({ categories }) {
  return <section id="categorias" className="landing-services"><div className="landing-services-inner">
    <span className="landing-kicker">CADA TALENTO TEM SEU LUGAR</span><h2>Encontre quem faz acontecer.</h2>
    <div className="landing-service-list">{categories.map((category, index) => <Link href="/register" className="landing-service-link" key={category.name}>
      <em>{String(index + 1).padStart(2, '0')} / SERVIÇO</em>
      {category.img ? <img src={category.img} alt="" /> : <span style={{ fontSize: 42, color: '#e27932' }}>✳</span>}
      <strong>{category.name} <span aria-hidden="true">↗</span></strong>
    </Link>)}</div>
  </div></section>;
}

const steps = [
  { number: '01', icon: '⌕', title: 'Encontre', text: 'Procure o talento certo para o que precisa, perto de você.' },
  { number: '02', icon: '✳', title: 'Combine', text: 'Converse, alinhe os detalhes e escolha com confiança.' },
  { number: '03', icon: '★', title: 'Celebre', text: 'Serviço pronto. Avalie e fortaleça essa rede local.' },
];

export function JourneySection() {
  return <section id="como-funciona" className="landing-journey"><div className="landing-journey-inner">
    <span className="landing-kicker">O CAMINHO DA BOA IDEIA</span><h2>Da primeira faísca ao trabalho feito.</h2>
    <div className="landing-journey-track">{steps.map(step => <div className="landing-stop" key={step.number}>
      <div className="landing-stop-icon" aria-hidden="true" style={{ fontSize: 54 }}>{step.icon}</div>
      <span className="landing-stop-number">ETAPA {step.number}</span><h3>{step.title}</h3><p>{step.text}</p>
    </div>)}</div>
    <Link href="/register" className="btn-primary" style={{ marginTop: 40 }}>Começar agora ↗</Link>
  </div></section>;
}

export function VoicesSection({ testimonials }) {
  return <section id="depoimentos" className="landing-voices"><div className="landing-voices-inner">
    <span className="landing-kicker">VOZES DA COMUNIDADE</span><h2>Histórias que movimentam a cidade.</h2>
    <div className="landing-voices-board">{testimonials.map(person => <article className="landing-quote" key={person.name}>
      <div className="landing-quote-stars" aria-label="5 estrelas">★★★★★</div>
      <blockquote>“{person.text}”</blockquote><cite>{person.name}</cite><small>{person.role}</small>
    </article>)}</div>
  </div></section>;
}
