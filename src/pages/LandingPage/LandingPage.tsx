import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import AccessChoiceModal from '../../components/LandingPage/AccessChoiceModal'
import { IconCheck } from '../../components/LandingPage/Icons'
import { IconChatBack, IconChatChevron, IconChatClose, IconChatRefresh, IconChatSend } from '../../chatbot/ChatbotIcons'

function LandingVisual({ label, accent }: { label: string; accent: 'blue' | 'gray' }) {
  const normalized = label.toLowerCase()
  const isHero = normalized.includes('visual principal')
  const isBooking = normalized.includes('reserva')
  const isAgenda = normalized.includes('agenda')
  const isAssistant = normalized.includes('asistente')
  const isNotification = normalized.includes('notificaciones')
  const isAutomation = normalized.includes('automatizaciones') || normalized.includes('ia')
  const dark = accent === 'blue'

  if (isHero || isBooking) {
    return (
      <div className="grid gap-4 lg:grid-cols-[0.82fr_1fr] lg:items-center">
        <div className={`rounded-[24px] border p-4 shadow-xl ${dark ? 'border-white/18 bg-white/14 text-white' : 'border-borde bg-white text-texto-principal'}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-black uppercase tracking-[0.16em] ${dark ? 'text-white/72' : 'text-texto-suave'}`}>Reserva</span>
            <span className="rounded-full bg-confirmacion px-3 py-1 text-[11px] font-black text-white">Confirmado</span>
          </div>
          <div className="mt-5 rounded-[20px] bg-white p-4 text-texto-principal">
            <p className="text-sm font-black">Corte + barba</p>
            <p className="mt-1 text-xs font-semibold text-texto-secundario">Hoy · 10:30</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {['10:00', '10:30', '11:00'].map((slot) => (
                <span key={slot} className={`rounded-lg px-2 py-2 text-center text-xs font-black ${slot === '10:30' ? 'bg-primario text-white' : 'bg-fondo text-texto-secundario'}`}>
                  {slot}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className={`rounded-[28px] border p-4 ${dark ? 'border-white/16 bg-white/10' : 'border-borde bg-white/80'}`}>
          <div className="grid grid-cols-7 gap-2">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
              <span key={`${day}-${index}`} className={`text-center text-[11px] font-black ${dark ? 'text-white/68' : 'text-texto-suave'}`}>{day}</span>
            ))}
            {Array.from({ length: 28 }).map((_, index) => {
              const active = [8, 13, 19].includes(index)
              return (
                <span key={index} className={`flex aspect-square items-center justify-center rounded-xl text-xs font-black ${active ? 'bg-acento text-white' : dark ? 'bg-white/10 text-white/72' : 'bg-fondo text-texto-secundario'}`}>
                  {index + 1}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  if (isAgenda) {
    return (
      <div className="grid gap-4">
        <div className={`rounded-[24px] border p-4 ${dark ? 'border-white/18 bg-white/12 text-white' : 'border-borde bg-white text-texto-principal'}`}>
          <div className="flex items-center justify-between">
            <p className="font-card-title text-lg font-black">Agenda semanal</p>
            <span className="rounded-full bg-primario px-3 py-1 text-xs font-black text-white">Activa</span>
          </div>
          <div className="mt-5 grid gap-3">
            {[
              ['09:00', 'Ana Garcia', 'Nutricion'],
              ['11:30', 'Carlos Lopez', 'Barberia'],
              ['17:00', 'Lucia Peralta', 'Manicura'],
            ].map(([time, name, service]) => (
              <div key={time} className="grid grid-cols-[4rem_1fr] gap-3 rounded-2xl bg-white p-3 text-texto-principal shadow-sm">
                <span className="rounded-xl bg-primario-claro px-3 py-2 text-center text-sm font-black text-primario">{time}</span>
                <div>
                  <p className="text-sm font-black">{name}</p>
                  <p className="text-xs font-semibold text-texto-secundario">{service}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isAssistant) {
    return (
      <div className="grid gap-4 sm:grid-cols-[0.9fr_1.1fr]">
        <div className={`rounded-[24px] border p-4 ${dark ? 'border-white/18 bg-white/12' : 'border-borde bg-white'}`}>
          <p className={`text-xs font-black uppercase tracking-[0.16em] ${dark ? 'text-white/72' : 'text-texto-suave'}`}>Equipo</p>
          <div className="mt-5 flex -space-x-3">
            {['MP', 'AR', 'LV'].map((initials, index) => (
              <span key={initials} className={`flex h-14 w-14 items-center justify-center rounded-full border-4 text-sm font-black ${index === 0 ? 'border-white bg-primario text-white' : 'border-white bg-acento text-white'}`}>
                {initials}
              </span>
            ))}
          </div>
          <p className={`mt-5 text-sm font-bold ${dark ? 'text-white' : 'text-texto-principal'}`}>Permisos definidos para cada rol.</p>
        </div>
        <div className={`rounded-[24px] border p-4 ${dark ? 'border-white/18 bg-white/12' : 'border-borde bg-white'}`}>
          {['Crear turnos', 'Modificar agenda', 'Enviar avisos'].map((item) => (
            <div key={item} className="mb-3 flex items-center gap-3 rounded-2xl bg-white p-3 text-texto-principal last:mb-0">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-confirmacion text-white">
                <IconCheck className="h-4 w-4" />
              </span>
              <span className="text-sm font-black">{item}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (isNotification) {
    return (
      <div className="grid gap-4">
        {[
          ['Email enviado', 'Confirmacion de turno', 'bg-primario'],
          ['Recordatorio', 'Falta 1 hora para tu reserva', 'bg-acento'],
          ['Cambio registrado', 'Agenda actualizada correctamente', 'bg-confirmacion'],
        ].map(([title, description, color]) => (
          <div key={title} className="flex items-center gap-4 rounded-[22px] border border-borde bg-white p-4 text-texto-principal shadow-sm">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color} text-white`}>
              <IconCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-black">{title}</p>
              <p className="mt-1 text-xs font-semibold text-texto-secundario">{description}</p>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (isAutomation) {
    const nodes = [
      ['Turno', 'bg-primario'],
      ['IA', 'bg-acento'],
      ['Email', 'bg-confirmacion'],
      ['Agenda', 'bg-primario'],
    ]

    return (
      <div className="relative min-h-[280px] overflow-hidden rounded-[26px] border border-borde bg-white p-5 text-texto-principal shadow-sm sm:min-h-[340px] sm:p-7">
        <div className="absolute right-6 top-6 rounded-full bg-primario-claro px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-primario">
          n8n
        </div>

        <div className="grid h-full items-center gap-5 sm:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="font-card-title text-2xl font-black leading-tight text-texto-principal">Flujos conectados</p>
            <p className="mt-3 max-w-[240px] text-sm font-semibold leading-6 text-texto-secundario">
              Cada accion puede activar tareas automaticas.
            </p>
          </div>

          <div className="relative grid gap-4">
            <div className="absolute left-6 right-6 top-1/2 h-0.5 -translate-y-1/2 bg-borde" />
            <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-4">
              {nodes.map(([label, color]) => (
                <div key={label} className="flex flex-col items-center gap-2 rounded-2xl border border-borde bg-fondo px-3 py-4 shadow-sm">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full ${color} text-sm font-black text-white`}>
                    {label.slice(0, 2)}
                  </span>
                  <span className="text-xs font-black text-texto-principal">{label}</span>
                </div>
              ))}
            </div>

            <div className="relative rounded-2xl border border-primario-suave-hover bg-primario-claro px-4 py-3">
              <p className="text-sm font-black text-primario-oscuro">Automatizacion activa</p>
              <p className="mt-1 text-xs font-semibold text-texto-secundario">Confirmacion, aviso y seguimiento listos.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-[24px] border border-borde bg-white p-5 text-texto-principal shadow-sm">
        <p className="font-card-title text-xl font-black">{label}</p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[1, 2, 3].map((item) => (
            <span key={item} className="h-20 rounded-2xl bg-primario-claro" />
          ))}
        </div>
      </div>
    </div>
  )
}

function ImagePlaceholder({
  label,
  accent = 'blue',
  imageSrc,
}: {
  label: string
  accent?: 'blue' | 'gray'
  imageSrc?: string
}) {
  const accentClasses =
    accent === 'blue'
      ? 'bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.24),transparent_34%),linear-gradient(160deg,#07403C,#0F766E)] border-white/20'
      : 'bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.75),transparent_34%),linear-gradient(160deg,#F6F3EE,#ECE7DE)] border-[#DDD6CA]'

  if (imageSrc) {
    return (
      <div className="relative flex min-h-[260px] items-center justify-center sm:min-h-[420px]">
        <div className="absolute inset-x-[10%] top-[8%] h-[78%] rounded-[36px] bg-primario/6 blur-3xl" />
        <img
          src={imageSrc}
          alt={label}
          className="relative z-[1] max-h-[540px] w-auto max-w-full object-contain drop-shadow-[0_34px_80px_rgba(20,33,61,0.16)]"
        />
      </div>
    )
  }

  return (
    <div className={`rounded-[26px] border p-3 shadow-[0_20px_48px_rgba(20,33,61,0.12)] sm:rounded-[34px] sm:p-5 sm:shadow-[0_28px_70px_rgba(20,33,61,0.14)] ${accentClasses}`}>
      <div className={`rounded-[22px] border p-4 sm:rounded-[28px] sm:p-7 ${accent === 'blue' ? 'border-white/18 bg-white/8' : 'border-white bg-white/70'}`}>
        <LandingVisual label={label} accent={accent} />
      </div>
    </div>
  )
}

function StaticChatbotShowcase() {
  const quickActions = [
    'Como crear una agenda',
    'Como agendar un turno',
    'Como buscar un profesional',
    'Como cancelar un turno',
    'Que puede hacer cada rol',
  ]

  return (
    <div className="relative flex min-h-[340px] items-center justify-center sm:min-h-[430px]">
      <div className="absolute inset-x-[12%] top-[10%] h-[72%] rounded-[36px] bg-primario/7 blur-3xl" />

      <div className="relative z-[1] w-full max-w-[360px] rounded-[26px] bg-white shadow-[0_22px_64px_rgba(20,33,61,0.14)] sm:rounded-[34px] sm:shadow-[0_28px_80px_rgba(20,33,61,0.16)]">
        <div className="flex items-center justify-between border-b border-borde px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center gap-3">
            <span className="text-texto-secundario">
              <IconChatBack />
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primario text-white">
              <img src="/favicon.svg" alt="Agendify" className="h-5 w-5 object-contain brightness-[10]" />
            </div>
            <strong className="font-card-title text-[1.12rem] font-black text-texto-principal">Agendify Chatbot</strong>
          </div>

          <div className="flex items-center gap-3 text-texto-secundario">
            <IconChatRefresh />
            <IconChatClose />
          </div>
        </div>

          <div className="px-4 py-4 sm:px-5 sm:py-5">
          <div className="max-w-[280px] rounded-[22px] rounded-bl-md bg-fondo px-4 py-3 shadow-sm">
            <p className="font-card-body text-sm leading-7 text-texto-principal sm:text-[15px] sm:leading-8">
              Hola, soy el chatbot de Agendify. En que puedo ayudarte?
            </p>
          </div>
          <p className="mt-2 px-1 font-card-body text-xs text-texto-secundario">
            Agendify Chatbot · Guia de ayuda · Ahora
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {quickActions.map((action) => (
              <span
                key={action}
                className="rounded-full border border-borde bg-white px-3 py-2 font-card-body text-xs font-medium text-texto-secundario shadow-sm"
              >
                {action}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-borde px-4 py-3 sm:px-5 sm:py-4">
          <div className="rounded-[22px] border-2 border-primario bg-white px-4 py-3 shadow-[0_8px_24px_rgba(15,118,110,0.12)]">
            <div className="flex items-center gap-3">
              <span className="font-card-body text-sm text-texto-secundario">Escribe un mensaje...</span>
              <span className="ml-auto flex h-10 w-10 items-center justify-center rounded-full bg-primario text-white">
                <IconChatSend className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>

        <div className="absolute -bottom-5 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-primario text-white shadow-[0_18px_42px_rgba(15,118,110,0.28)]">
          <IconChatChevron className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}

function FeatureSplit({
  id,
  title,
  description,
  imageSide,
  imageLabel,
  background = 'white',
}: {
  id: string
  title: string
  description: string
  imageSide: 'left' | 'right'
  imageLabel: string
  background?: 'white' | 'gray'
}) {
  const isGray = background === 'gray'
  const content = (
    <>
      <div>
        <h2 className="font-hero max-w-[760px] text-[1.95rem] font-extrabold leading-[1.08] text-texto-principal sm:text-[3rem] lg:text-[4rem]">
          {title}
        </h2>
        <p className="font-card-body mt-7 max-w-xl text-base leading-7 text-texto-secundario sm:mt-8 sm:text-[18px] sm:leading-8">
          {description}
        </p>
      </div>
    </>
  )

  return (
    <section id={id} className={`scroll-mt-28 ${isGray ? 'bg-fondo' : 'bg-white'}`}>
      <div className="mx-auto grid min-h-[calc(100svh-8rem)] w-full max-w-[1380px] items-center gap-8 px-5 py-10 sm:gap-10 sm:py-12 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[0.92fr_1.08fr] lg:px-8 lg:py-14">
        <div className={`${imageSide === 'left' ? 'lg:order-2' : 'lg:order-1'} order-1`}>{content}</div>
        <div className={`${imageSide === 'left' ? 'lg:order-1' : 'lg:order-2'} order-2`}>
          <ImagePlaceholder label={imageLabel} accent={isGray ? 'gray' : 'blue'} />
        </div>
      </div>
    </section>
  )
}

function ToolCard({
  id,
  title,
  description,
  imageSide,
  imageSrc,
  renderVisual,
}: {
  id: string
  title: string
  description: string
  imageSide: 'left' | 'right'
  imageSrc?: string
  renderVisual?: React.ReactNode
}) {
  const image = renderVisual ?? <ImagePlaceholder label={title} accent="gray" imageSrc={imageSrc} />
  const text = (
    <div>
      <h3 className="font-hero max-w-[760px] text-[1.95rem] font-extrabold leading-[1.08] text-texto-principal sm:text-[3rem] sm:leading-[1.05] lg:text-[4rem]">
        {title}
      </h3>
      <p className="font-card-body mt-7 max-w-xl text-base leading-7 text-texto-secundario sm:mt-8 sm:text-[17px] sm:leading-8">
        {description}
      </p>
    </div>
  )

  return (
    <div id={id} className="scroll-mt-28 grid min-h-[calc(100svh-8rem)] items-center gap-8 py-10 sm:gap-10 sm:py-12 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[0.95fr_1.05fr] lg:py-14">
      <div className={`${imageSide === 'left' ? 'lg:order-2' : 'lg:order-1'} order-1`}>{text}</div>
      <div className={`${imageSide === 'left' ? 'lg:order-1' : 'lg:order-2'} order-2`}>{image}</div>
    </div>
  )
}

function RoleCard({
  title,
  subtitle,
  cta,
  features,
}: {
  title: string
  subtitle: string
  cta: string
  features: string[]
}) {
  return (
    <article className="rounded-[26px] border border-borde bg-white p-6 shadow-sm sm:rounded-[30px] sm:p-7">
      <h3 className="font-card-title text-[1.7rem] font-black leading-tight text-texto-principal sm:text-[2rem]">{title}</h3>
      <p className="font-card-body mt-2 text-[15px] leading-7 text-texto-secundario">{subtitle}</p>

      <div className="mt-8">
        <p className="font-card-title text-[1.75rem] font-black leading-tight text-texto-principal sm:text-[2.1rem]">{cta}</p>
      </div>

      <Link to="/landing?modal=registro" className="mt-8 inline-flex w-full items-center justify-center rounded-[16px] bg-primario px-5 py-4 text-base font-black text-white transition-colors hover:bg-primario-hover">
        Comenzar
      </Link>

      <div className="mt-8">
        <p className="font-card-body text-sm font-bold text-texto-secundario">Ventajas destacadas:</p>
        <div className="mt-4 grid gap-4">
          {features.map((feature) => (
            <div key={feature} className="flex items-start gap-3">
              <span className="mt-1 text-primario">✓</span>
              <p className="font-card-body text-[15px] leading-7 text-texto-principal">{feature}</p>
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}

export default function LandingPage() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [modalRegistroAbierto, setModalRegistroAbierto] = useState(searchParams.get('modal') === 'registro')

  useEffect(() => {
    setModalRegistroAbierto(searchParams.get('modal') === 'registro')
  }, [searchParams])

  useEffect(() => {
    if (!location.hash) return

    const targetId = location.hash.replace('#', '')
    const timeoutId = window.setTimeout(() => {
      const section = document.getElementById(targetId)
      section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)

    return () => window.clearTimeout(timeoutId)
  }, [location.hash])

  const cerrarModal = () => {
    setModalRegistroAbierto(false)
    if (searchParams.get('modal')) {
      const next = new URLSearchParams(searchParams)
      next.delete('modal')
      setSearchParams(next, { replace: true })
    }
  }

  const abrirModal = () => {
    setModalRegistroAbierto(true)
    const next = new URLSearchParams(searchParams)
    next.set('modal', 'registro')
    setSearchParams(next, { replace: true })
  }

  return (
    <main className="bg-white text-texto-principal">
      <section className="flex min-h-[calc(100svh-8rem)] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.18),transparent_26%),linear-gradient(135deg,#17201C_0%,#0F766E_66%,#C47A3B_100%)] text-white lg:min-h-[calc(100svh-6rem)]">
        <div className="mx-auto grid w-full max-w-[1380px] items-center gap-8 px-5 py-8 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-10">
          <div className="flex flex-col justify-center">
            <h1 className="font-hero max-w-[720px] text-[clamp(2.1rem,5vw,4.05rem)] font-extrabold leading-[1.04] !text-white lg:text-[clamp(3rem,4.6vw,4.35rem)]">
              Gestioná y reservá de manera más simple.
            </h1>
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-7">
              <button onClick={abrirModal} className="rounded-full bg-white px-6 py-3 text-sm font-black text-primario-oscuro transition-colors hover:bg-primario-claro">
                Comenzar gratis
              </button>
              <a href="#reservas-turnos" className="rounded-full border border-white/20 px-6 py-3 text-sm font-black text-white transition-colors hover:bg-white/10">
                Ver como funciona
              </a>
            </div>
          </div>

          <ImagePlaceholder label="Visual principal de Agendify" accent="blue" />
        </div>
      </section>

      <FeatureSplit
        id="reservas-turnos"
        title="Reserva tu proximo turno"
        description="Desde Agendify los clientes pueden encontrar rapidamente a sus profesionales, revisar horarios disponibles y resolver su reserva en pocos pasos."
        imageSide="right"
        imageLabel="Reserva de turnos"
        background="white"
      />

      <FeatureSplit
        id="gestion-agenda"
        title="Atiende a tu proximo cliente"
        description="La agenda del profesional se vuelve mas clara y controlable. Puedes organizar turnos, visualizar tu disponibilidad y tener una operacion diaria mucho mas prolija."
        imageSide="left"
        imageLabel="Gestion de agenda"
        background="gray"
      />

      <FeatureSplit
        id="asociacion-asistente"
        title="Delega la gestion de turnos a un asistente"
        description="Si necesitas ayuda operativa, Agendify te permite asociar a un asistente para que gestione turnos y acompañe el trabajo diario sin perder control."
        imageSide="right"
        imageLabel="Asociacion de asistente"
        background="white"
      />

      <section className="bg-fondo">
        <div className="mx-auto w-full max-w-[1380px] px-5 lg:px-8">
          <div className="grid">
            <ToolCard
              id="notificaciones"
              title="Notificaciones"
              description="Recordatorios y confirmaciones para reducir ausencias y mantener a cada cliente informado."
              imageSide="right"
            />

            <ToolCard
              id="chatbot-agendify"
              title="Chatbot Agendify"
              description="Ayuda rapida para resolver dudas y orientar a cada usuario dentro de la plataforma."
              imageSide="left"
              renderVisual={<StaticChatbotShowcase />}
            />

            <ToolCard
              id="automatizaciones-ia"
              title="Automatizaciones con IA"
              description="Automatizá flujos de trabajo para potenciar tu negocio."
              imageSide="right"
            />
          </div>
        </div>
      </section>

      <section id="soluciones" className="scroll-mt-28 bg-white">
        <div className="mx-auto flex min-h-[calc(100svh-8rem)] w-full max-w-[1380px] flex-col justify-center px-5 py-10 sm:py-12 lg:min-h-[calc(100svh-6rem)] lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <h2 className="font-hero max-w-[920px] text-[1.95rem] font-extrabold leading-[1.08] text-texto-principal sm:text-[3rem] sm:leading-[1.05] lg:text-[4rem]">
              Elige el rol que mejor se adapta a tu forma de usar Agendify.
            </h2>
            <p className="font-card-body mt-7 max-w-2xl text-base leading-7 text-texto-secundario sm:mt-8 sm:text-[18px] sm:leading-8">
              Cada perfil tiene ventajas distintas. La idea es que la landing lo muestre de forma simple, comparativa y clara.
            </p>
          </div>

          <div className="mt-12 grid gap-6 xl:grid-cols-3">
            <div id="solucion-cliente" className="scroll-mt-28">
              <RoleCard
                title="Cliente"
                subtitle="Para personas que buscan profesionales y quieren reservar de forma simple."
                cta="Reserva facil"
                features={[
                  'Encuentra profesionales desde un solo lugar.',
                  'Consulta horarios y disponibilidad en pocos pasos.',
                  'Gestiona tus proximos turnos desde tu cuenta.',
                ]}
              />
            </div>

            <div id="solucion-profesional" className="scroll-mt-28">
              <RoleCard
                title="Profesional"
                subtitle="Para quienes necesitan organizar su agenda y centralizar la atencion."
                cta="Agenda clara"
                features={[
                  'Crea y administra una agenda propia.',
                  'Organiza reservas, estados y disponibilidad.',
                  'Visualiza clientes y cobros desde el mismo entorno.',
                ]}
              />
            </div>

            <div id="solucion-asistente" className="scroll-mt-28">
              <RoleCard
                title="Asistente"
                subtitle="Para colaborar en la operacion y la gestion diaria de turnos."
                cta="Soporte real"
                features={[
                  'Ayuda a mover turnos y administrar cambios.',
                  'Trabaja junto al profesional dentro del sistema.',
                  'Acompana la operacion diaria con permisos definidos.',
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      {modalRegistroAbierto ? (
        <AccessChoiceModal mode="registro" onClose={cerrarModal} />
      ) : null}
    </main>
  )
}
