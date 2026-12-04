import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

const BotanicalScene = lazy(() => import('./components/BotanicalScene'))

gsap.registerPlugin(ScrollTrigger)

const LINKEDIN_URL = 'https://www.linkedin.com/in/ana-carolina-f-marinho/'
const ITI_VERIFY_URL = 'https://validar.iti.gov.br/'
const SANTA_CANNABIS_URL = 'https://santacannabis.com.br/'
const ANVISA_URL = 'https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/cannabis'
// Add the country code, area code and number using digits only when available.
const WHATSAPP_NUMBER = ''

function whatsappUrl(message: string) {
  const recipient = WHATSAPP_NUMBER.replace(/\D/g, '')
  return `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`
}

const sectionLinks = [
  ['01', 'Apresentação', '#inicio'],
  ['02', 'Atuação técnica', '#atuacao'],
  ['03', 'Cannabis medicinal', '#beneficios'],
  ['04', 'Metodologia', '#metodologia'],
  ['05', 'Contato', '#contato'],
]

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <svg aria-hidden="true" viewBox="0 0 18 18" fill="none"><path d="M4 14 14 4M5 4h9v9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 18 18" fill="none"><path d="M2.5 9h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
  )
}

function BotanicalMark() {
  return <svg aria-hidden="true" className="brand-mark" viewBox="0 0 36 42" fill="none"><path d="M18 38V16m0 10c-7-1-11-6-12-13 7 0 11 4 12 10m0-3c1-8 5-13 12-14 0 8-4 13-12 14m0 0c-1-9 1-15 5-19 4 5 5 11 1 17" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 38h12" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/></svg>
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="site-header">
      <a href="#inicio" className="brand" aria-label="Ana Carolina Marinho, início">
        <BotanicalMark />
        <span className="brand__type"><strong>ACFM</strong><small>AGRONOMIA MEDICINAL</small></span>
      </a>
      <button className={`menu-toggle${menuOpen ? ' is-open' : ''}`} aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
        <span /><span />
      </button>
      <nav className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} aria-label="Navegação principal">
        {sectionLinks.map(([number, label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}><span>{number}</span>{label}</a>)}
      </nav>
      <a className="header-cta" href="#contato">Vamos conversar <ArrowIcon /></a>
    </header>
  )
}

function PhotoFrame() {
  const [photoAvailable, setPhotoAvailable] = useState(true)
  return (
    <div className="portrait-frame" data-hero-portrait>
      {photoAvailable ? (
        <img className="portrait-frame__image" src="/assets/images/self.jpeg" alt="Retrato profissional de Ana Carolina Ferreira Marinho" onError={() => setPhotoAvailable(false)} />
      ) : (
        <div className="portrait-placeholder" role="img" aria-label="Espaço reservado para o retrato profissional de Ana Carolina">
          <div className="portrait-placeholder__halo" />
          <BotanicalMark />
          <span className="portrait-placeholder__initials">AC</span>
          <span className="portrait-placeholder__caption">RETRATO PROFISSIONAL<br />ANA CAROLINA</span>
          <span className="portrait-placeholder__note">retrato profissional<br />indisponível no momento</span>
        </div>
      )}
      <span className="portrait-frame__index">FIG. 01 — A PROFISSIONAL</span>
      <div className="portrait-frame__stamp"><span>UnB</span><small>ENGENHARIA<br />AGRONÔMICA</small></div>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="hero__grain" />
      <div className="hero__main">
        <div className="hero__copy">
          <div className="eyebrow eyebrow--light"><span className="eyebrow__line" /> ENGENHARIA AGRONÔMICA · UNB</div>
          <p className="hero__overline">TÉCNICA, CUIDADO E CIÊNCIA</p>
          <h1>Ana Carolina<br /><em>Ferreira Marinho</em></h1>
          <p className="hero__role">Engenheira Agrônoma <span>·</span> Cultivo medicinal individual</p>
          <p className="hero__intro">Laudos agronômicos construídos com rigor técnico e sensibilidade para acompanhar jornadas de cuidado.</p>
          <div className="hero__credentials">
            <span><b>15h</b> Laudos agronômicos<br />Mercado Verde</span>
            <i />
            <span><b>14h</b> Cultivo & extração<br />Santa Cannabis</span>
          </div>
          <div className="hero__actions">
            <a className="button button--gold" href="#contato">Solicitar Laudo Agronômico <ArrowIcon /></a>
            <a className="text-link text-link--light" href="#atuacao">Conhecer o projeto <span><ArrowIcon /></span></a>
          </div>
        </div>
        <div className="hero__portrait-wrap"><PhotoFrame /></div>
        <div className="hero__note"><span>01 / 05</span><span>BRASÍLIA · BRASIL</span></div>
        <a className="scroll-cue" href="#atuacao" aria-label="Rolar para conhecer a atuação"><span>ROLE PARA EXPLORAR</span><i><b /></i></a>
      </div>
      <div className="hero__bottomline"><span>AGRONOMIA COM PROPÓSITO</span><span>MEDICINA · CULTIVO · CIÊNCIA</span><span>15°47' S — 47°52' O</span></div>
    </section>
  )
}

function SectionHeading({ number, eyebrow, title, accent, description, light = false }: { number: string; eyebrow: string; title: string; accent?: string; description?: string; light?: boolean }) {
  return <div className={`section-heading${light ? ' section-heading--light' : ''}`}>
    <div className="section-heading__meta"><span>{number}</span><span className="eyebrow__line" />{eyebrow}</div>
    <h2>{title} {accent && <em>{accent}</em>}</h2>
    {description && <p>{description}</p>}
  </div>
}

function DeferredBotanicalScene() {
  const sceneHost = useRef<HTMLDivElement>(null)
  const [isNearViewport, setIsNearViewport] = useState(false)

  useEffect(() => {
    const host = sceneHost.current
    if (!host) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsNearViewport(true)
        observer.disconnect()
      }
    }, { rootMargin: '180px 0px' })
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  return <div className="botanical-scene-loader" ref={sceneHost}>{isNearViewport && <Suspense fallback={null}><BotanicalScene /></Suspense>}</div>
}

function Objective() {
  return (
    <section className="objective section section--cream" id="atuacao">
      <div className="objective__scene"><DeferredBotanicalScene /><span className="objective__scene-label">CANNABIS SATIVA · ESTUDO BOTÂNICO 01</span><span className="objective__scene-ring" /></div>
      <div className="objective__content">
        <SectionHeading number="02" eyebrow="OBJETIVO & ATUAÇÃO TÉCNICA" title="Cuidado que começa" accent="com clareza." description="O laudo transforma a realidade de cada paciente em um plano agronômico individual, detalhado e tecnicamente fundamentado." />
        <div className="objective__triad-label">UMA JORNADA, TRÊS FRENTES DE CUIDADO</div>
        <div className="triad">
          <article className="triad__item"><span className="triad__number">01</span><div><h3>Prescrição médica</h3><p>Indicação clínica e acompanhamento conduzidos por profissional de saúde habilitado.</p></div><span className="triad__symbol">+</span></article>
          <article className="triad__item"><span className="triad__number">02</span><div><h3>Orientação jurídica</h3><p>Análise do caso e da estratégia processual feita pelo advogado do paciente.</p></div><span className="triad__symbol">+</span></article>
          <article className="triad__item"><span className="triad__number">03</span><div><h3>Laudo agronômico</h3><p>Caracterização técnica do cultivo, da demanda estimada e da estrutura necessária.</p></div><span className="triad__symbol">✳</span></article>
        </div>
        <p className="objective__legal-note">O laudo é um documento técnico de apoio. Não substitui prescrição ou orientação jurídica, nem garante decisão judicial. <a href={ANVISA_URL} target="_blank" rel="noreferrer">Consulte as normas sanitárias vigentes <ArrowIcon diagonal /></a></p>
      </div>
      <div className="deliverables">
        <div className="deliverables__intro"><span>ESCOPO DO TRABALHO</span><p>Informação precisa para decisões mais conscientes.</p></div>
        <article><span>01</span><h3>Planejamento de demanda</h3><p>Estimativa de plantas por ciclo e de produção compatível com a dosagem prescrita (mg/mL).</p><i>01 / 03</i></article>
        <article><span>02</span><h3>Dimensionamento do cultivo</h3><p>Orientação para indoor, outdoor ou estufa; iluminação PPFD e controle de VPD.</p><i>02 / 03</i></article>
        <article><span>03</span><h3>Processo e segurança</h3><p>Boas práticas de manejo e orientação para extração terapêutica segura.</p><i>03 / 03</i></article>
      </div>
    </section>
  )
}

const benefitCards = [
  {
    index: 'I', tag: 'FISIOLOGIA', title: 'Sistema\nEndocanabinoide', icon: '◉',
    summary: 'Uma rede de sinalização que participa do equilíbrio de diversas funções do organismo.',
    detail: 'Receptores CB1 e CB2 estão distribuídos em diferentes tecidos. Sua atividade é estudada em relação à modulação da dor, ao sono e ao controle motor. A resposta clínica varia de pessoa para pessoa.',
    note: 'CB1 · CB2 · HOMEOSTASE',
  },
  {
    index: 'II', tag: 'COMPLEXIDADE BOTÂNICA', title: 'Efeito\nEntourage', icon: '✳',
    summary: 'Canabinoides e compostos aromáticos da planta podem atuar em conjunto.',
    detail: 'CBD, THC, CBG, terpenos e flavonoides compõem perfis diferentes de fitocompostos. O chamado efeito entourage é uma hipótese de interação em estudo; sua relevância depende da composição e da evidência disponível.',
    note: 'CBD · THC · CBG · TERPENOS',
  },
  {
    index: 'III', tag: 'BOAS PRÁTICAS', title: 'Segurança\n& pureza', icon: '⌁',
    summary: 'Rastreabilidade e cuidado com o cultivo ajudam a reduzir riscos evitáveis.',
    detail: 'Manejo responsável, higiene e controle de insumos ajudam a prevenir contaminantes. A identificação de metais pesados, resíduos e microrganismos requer análise laboratorial apropriada.',
    note: 'MANEJO · RASTREABILIDADE · ANÁLISE',
  },
]

function Benefits() {
  const [activeCard, setActiveCard] = useState<number | null>(null)
  return (
    <section className="benefits section section--forest" id="beneficios">
      <div className="benefits__top"><SectionHeading number="03" eyebrow="BENEFÍCIOS DA CANNABIS MEDICINAL" title="A planta é complexa." accent="O cuidado também." description="Ciência para entender possibilidades, limites e a importância de uma abordagem individualizada." light /></div>
      <div className="benefit-grid">
        {benefitCards.map((card, index) => {
          const active = activeCard === index
          return <button key={card.index} className={`benefit-card${active ? ' benefit-card--active' : ''}`} aria-expanded={active} onClick={() => setActiveCard(active ? null : index)}>
            <span className="benefit-card__top"><span>{card.index} / 03</span><span>{card.tag}</span></span>
            <span className="benefit-card__icon">{card.icon}</span>
            <span className="benefit-card__title">{card.title.split('\n').map((line) => <span key={line}>{line}</span>)}</span>
            <span className="benefit-card__summary">{active ? card.detail : card.summary}</span>
            <span className="benefit-card__bottom"><span>{active ? 'RECOLHER' : card.note}</span><span className="benefit-card__plus">{active ? '−' : '+'}</span></span>
          </button>
        })}
      </div>
      <div className="benefits__footnote"><span>*</span> Conteúdo informativo. A indicação terapêutica, dose e acompanhamento são responsabilidade do profissional de saúde prescritor.</div>
      <div className="benefits__orb" aria-hidden="true" />
    </section>
  )
}

function Methodology() {
  return (
    <section className="methodology section section--cream" id="metodologia">
      <div className="methodology__intro"><SectionHeading number="04" eyebrow="METODOLOGIA & CERTIFICAÇÕES" title="Cada etapa" accent="com propósito." description="Escuta, observação e precisão técnica orientam um processo transparente do primeiro contato à entrega." /></div>
      <div className="methodology__steps">
        <div className="methodology__rail"><span /><span /><span /></div>
        <article className="method-step"><span className="method-step__number">01</span><div><span className="method-step__tag">ESCUTA & CONTEXTO</span><h3>Acolhimento</h3><p>Conversa inicial para conhecer a jornada, a prescrição e as condições do espaço de cultivo.</p></div><span className="method-step__symbol">↗</span></article>
        <article className="method-step"><span className="method-step__number">02</span><div><span className="method-step__tag">ANÁLISE & DIMENSIONAMENTO</span><h3>Vistoria e cálculo</h3><p>Levantamento das condições de cultivo, estimativa de demanda e requisitos técnicos do projeto.</p></div><span className="method-step__symbol">⌖</span></article>
        <article className="method-step"><span className="method-step__number">03</span><div><span className="method-step__tag">DOCUMENTAÇÃO TÉCNICA</span><h3>Emissão do laudo</h3><p>Entrega de documento técnico com metodologia, premissas, dimensionamento e orientações.</p></div><span className="method-step__symbol">✳</span></article>
      </div>
      <div className="credentials">
        <div className="credentials__lead"><span className="eyebrow__line" /><span>FORMAÇÃO CONTINUADA</span><p>Conhecimento aplicado com responsabilidade e transparência.</p></div>
        <a className="credential" href={SANTA_CANNABIS_URL} target="_blank" rel="noreferrer"><span className="credential__seal">SC<span>✳</span></span><span><small>FORMAÇÃO COMPLEMENTAR · 14H</small><strong>Cultivo & Extração<br />de Cannabis Medicinal</strong><em>Associação Santa Cannabis <ArrowIcon diagonal /></em></span><span className="credential__external"><ArrowIcon diagonal /></span></a>
        <a className="credential" href={ITI_VERIFY_URL} target="_blank" rel="noreferrer"><span className="credential__seal credential__seal--iti">ITI<span>✓</span></span><span><small>SERVIÇO OFICIAL DE VALIDAÇÃO</small><strong>Assinaturas digitais<br />Gov.br / ICP-Brasil</strong><em>Conheça o serviço do ITI <ArrowIcon diagonal /></em></span><span className="credential__external"><ArrowIcon diagonal /></span></a>
      </div>
      <p className="credentials__disclaimer">A validação pelo ITI confirma a integridade e autoria de um documento assinado digitalmente; ela não representa certificação profissional. <a href={ITI_VERIFY_URL} target="_blank" rel="noreferrer">Saiba como funciona <ArrowIcon diagonal /></a></p>
    </section>
  )
}

function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = `Olá, Ana Carolina!\n\nMeu nome: ${name}\nMeu e-mail: ${email}\n\n${message}`
    window.open(whatsappUrl(text), '_blank', 'noopener,noreferrer')
    setSubmitted(true)
  }

  return (
    <section className="contact section section--forest" id="contato">
      <div className="contact__background"><span>05</span><span>AGRONOMIA<br />COM PROPÓSITO</span><BotanicalMark /></div>
      <div className="contact__main">
        <div className="contact__copy"><div className="section-heading section-heading--light"><div className="section-heading__meta"><span>05</span><span className="eyebrow__line" />CONCLUSÃO & CONTATO</div><h2>Vamos cultivar<br /><em>um caminho possível.</em></h2><p>Para pacientes, advogados e profissionais de saúde que buscam uma parceria técnica cuidadosa e individualizada.</p></div>
          <a className="contact__whatsapp" href={whatsappUrl('Olá, Ana Carolina! Gostaria de conversar sobre um laudo agronômico.')} target="_blank" rel="noreferrer"><span className="contact__whatsapp-icon">↗</span><span><small>CONVERSA DIRETA</small><strong>Falar pelo WhatsApp</strong></span><ArrowIcon /></a>
          <a className="contact__linkedin" href={LINKEDIN_URL} target="_blank" rel="noreferrer">LinkedIn <ArrowIcon diagonal /></a>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="contact-form__heading"><span>OU ESCREVA UMA MENSAGEM</span><p>Conte um pouco sobre o que você precisa.</p></div>
          <label>Seu nome<input required name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Como podemos chamar você?" /></label>
          <label>Seu e-mail<input required type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@email.com" /></label>
          <label>Como posso ajudar?<textarea required name="message" rows={3} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Escreva sua mensagem..." /></label>
          <button className="button button--gold" type="submit">{submitted ? 'Abrir nova mensagem' : 'Enviar pelo WhatsApp'} <ArrowIcon /></button>
          <p className="contact-form__privacy">Ao enviar, a mensagem será preparada no WhatsApp para você revisar e encaminhar.</p>
        </form>
      </div>
      <footer className="site-footer"><a href="#inicio" className="brand brand--footer"><BotanicalMark /><span className="brand__type"><strong>ACFM</strong><small>AGRONOMIA MEDICINAL</small></span></a><span className="site-footer__legal">Atuação estritamente técnico-agronômica e medicinal. Não substitui acompanhamento médico ou orientação jurídica.</span><span className="site-footer__copyright">© {new Date().getFullYear()} ANA CAROLINA MARINHO</span></footer>
    </section>
  )
}

function ScrollProgress() {
  const progress = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (progress.current) progress.current.style.transform = `scaleX(${self.progress})`
      },
    })
    return () => trigger.kill()
  }, [])
  return <div className="scroll-progress" ref={progress} />
}

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true })
    const onLenisScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onLenisScroll)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const context = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reducedMotion) {
        const heroPhoto = document.querySelector<HTMLElement>('[data-hero-portrait]')
        const scene = document.querySelector<HTMLElement>('.objective__scene')
        if (heroPhoto) gsap.to(heroPhoto, {
          opacity: 0,
          scale: 0.9,
          y: -36,
          ease: 'none',
          scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true },
        })
        if (scene) gsap.fromTo(scene, { opacity: 0, scale: 0.88, y: 30 }, {
          opacity: 1,
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: { trigger: '#atuacao', start: 'top bottom', end: 'top top', scrub: true },
        })

        gsap.utils.toArray<HTMLElement>('.section-heading, .objective__triad-label, .triad__item, .deliverables article, .method-step, .credential, .benefit-card').forEach((element) => {
          gsap.from(element, {
            y: 28,
            opacity: 0,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          })
        })
        gsap.to('.benefits__orb', {
          yPercent: 16,
          ease: 'none',
          scrollTrigger: { trigger: '.benefits', start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }
    })

    return () => {
      context.revert()
      gsap.ticker.remove(tick)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
    }
  }, [])

  return <><ScrollProgress /><Header /><main><Hero /><Objective /><Benefits /><Methodology /><Contact /></main><a className="floating-whatsapp" href={whatsappUrl('Olá, Ana Carolina! Gostaria de conversar sobre um laudo agronômico.')} target="_blank" rel="noreferrer" aria-label="Falar com Ana Carolina pelo WhatsApp"><span className="floating-whatsapp__icon"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.7a8 8 0 0 1-11.8 7l-4.2 1.1 1.1-4.1A8 8 0 1 1 20 11.7Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M9 8.5c.2-.4.4-.4.7-.4h.4c.1 0 .3 0 .4.3l.6 1.4c.1.2.1.3 0 .5l-.4.5c-.1.1-.2.2-.1.4.2.4.6.8 1 1.1.5.4.9.6 1.3.7.2 0 .3 0 .4-.2l.6-.7c.1-.2.3-.2.5-.1l1.3.6c.2.1.3.2.3.3 0 .2-.1.8-.5 1.1-.4.4-1 .5-1.5.4-.5-.1-1.2-.4-2-.8-1.2-.7-2.1-1.8-2.4-2.2-.3-.5-.8-1.3-.8-1.9 0-.5.2-.9.4-1.1Z" fill="currentColor"/></svg></span><span>WhatsApp</span><ArrowIcon /></a></>
}
