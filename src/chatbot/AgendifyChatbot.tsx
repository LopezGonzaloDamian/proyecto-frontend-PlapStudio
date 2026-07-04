import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react'
import { CHATBOT_STORAGE_KEY, INITIAL_MESSAGES } from './chatbotCopy'
import {
  IconChatBack,
  IconChatChevron,
  IconChatClose,
  IconChatMessage,
  IconChatRefresh,
  IconChatSend,
} from './ChatbotIcons'
import { sendChatbotMessage } from './chatbotService'
import { ChatMessage, ChatbotActionRequest, ChatbotOption, ChatbotResponse } from './chatbotTypes'
import { useSesion } from '../customHooks/useSesion'

const CHAT_EXPIRATION_HOURS = 12
const CHAT_EXPIRATION_MS = CHAT_EXPIRATION_HOURS * 60 * 60 * 1000

interface StoredChatState {
  messages: ChatMessage[]
  lastInteractionAt?: number
}

interface InitialChatState {
  messages: ChatMessage[]
  bootstrapped: boolean
}

function normalizeResponseToMessage(response: ChatbotResponse): ChatMessage {
  return {
    role: 'assistant',
    content: response.message,
    options: response.options ?? [],
    suggestedActions: response.suggestedActions ?? [],
    currentNodeId: response.currentNodeId ?? null,
    previousNodeId: response.previousNodeId ?? null,
    source: response.source,
  }
}

function isNavigationOption(option: ChatbotOption): boolean {
  return option.type === 'BACK' || option.type === 'MAIN_MENU'
}

function clearStoredChat(): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(CHATBOT_STORAGE_KEY)
}

function isChatExpired(lastInteractionAt?: number): boolean {
  if (!lastInteractionAt) {
    return true
  }

  return Date.now() - lastInteractionAt > CHAT_EXPIRATION_MS
}

function getInitialChatState(): InitialChatState {
  if (typeof window === 'undefined') {
    return {
      messages: INITIAL_MESSAGES,
      bootstrapped: false,
    }
  }

  const rawHistory = window.localStorage.getItem(CHATBOT_STORAGE_KEY)

  if (!rawHistory) {
    return {
      messages: INITIAL_MESSAGES,
      bootstrapped: false,
    }
  }

  try {
    const parsed = JSON.parse(rawHistory) as StoredChatState | ChatMessage[]

    if (Array.isArray(parsed)) {
      clearStoredChat()

      return {
        messages: INITIAL_MESSAGES,
        bootstrapped: false,
      }
    }

    if (isChatExpired(parsed.lastInteractionAt)) {
      clearStoredChat()

      return {
        messages: INITIAL_MESSAGES,
        bootstrapped: false,
      }
    }

    const messages = parsed.messages?.length ? parsed.messages : INITIAL_MESSAGES

    return {
      messages,
      bootstrapped: messages.length > 0,
    }
  } catch {
    clearStoredChat()

    return {
      messages: INITIAL_MESSAGES,
      bootstrapped: false,
    }
  }
}

export default function AgendifyChatbot() {
  const initialChatStateRef = useRef<InitialChatState>(getInitialChatState())
  const { usuario, rolActivo } = useSesion()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(() => initialChatStateRef.current.messages)
  const [draft, setDraft] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bootstrapped, setBootstrapped] = useState(() => initialChatStateRef.current.bootstrapped)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const userRole = rolActivo ?? null
  const authenticated = usuario != null

  useEffect(() => {
    if (messages.length === 0) {
      clearStoredChat()
      return
    }

    window.localStorage.setItem(
      CHATBOT_STORAGE_KEY,
      JSON.stringify({
        messages,
        lastInteractionAt: Date.now(),
      } satisfies StoredChatState),
    )
  }, [messages])

  useEffect(() => {
    if (!open) {
      return
    }

    const timeoutId = window.setTimeout(() => inputRef.current?.focus(), 120)
    return () => window.clearTimeout(timeoutId)
  }, [open])

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages, open, isLoading])

  useEffect(() => {
    if (!open || bootstrapped || isLoading) {
      return
    }

    void bootstrapMainMenu()
  }, [open, bootstrapped, isLoading])

  const bootstrapMainMenu = async () => {
    setError(null)
    setIsLoading(true)

    try {
      const response = await sendChatbotMessage([], authenticated, userRole, {
        type: 'MAIN_MENU',
        targetNodeId: 'main_menu',
      })

      setMessages([normalizeResponseToMessage(response)])
      setBootstrapped(true)
    } catch (caughtError) {
      const fallbackMessage =
        caughtError instanceof Error
          ? caughtError.message
          : 'No pude responder en este momento.'

      setError(fallbackMessage)
      setMessages([
        {
          role: 'assistant',
          content:
            'Ahora mismo no pude cargar el menu del asistente de Agendify. Si quieres, vuelve a intentarlo en unos segundos.',
        },
      ])
      setBootstrapped(true)
    } finally {
      setIsLoading(false)
    }
  }

  const appendAssistantResponse = (response: ChatbotResponse, replaceHistory = false) => {
    const assistantMessage = normalizeResponseToMessage(response)

    if (replaceHistory) {
      setMessages([assistantMessage])
      return
    }

    setMessages((currentMessages) => [...currentMessages, assistantMessage])
  }

  const sendTextMessage = async (content: string) => {
    const trimmed = content.trim()

    if (!trimmed || isLoading) {
      return
    }

    const nextMessages: ChatMessage[] = [
      ...messages,
      {
        role: 'user',
        content: trimmed,
      },
    ]

    setMessages(nextMessages)
    setDraft('')
    setError(null)
    setIsLoading(true)

    try {
      const response = await sendChatbotMessage(nextMessages, authenticated, userRole)
      appendAssistantResponse(response)
    } catch (caughtError) {
      const fallbackMessage =
        caughtError instanceof Error
          ? caughtError.message
          : 'No pude responder en este momento.'

      setError(fallbackMessage)
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: 'assistant',
          content:
            'Ahora mismo no pude responder desde el backend de Agendify. Si quieres, vuelve a intentarlo en unos segundos.',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const sendMenuAction = async (option: ChatbotOption) => {
    if (isLoading) {
      return
    }

    const nextMessages: ChatMessage[] = [
      ...messages,
      {
        role: 'user',
        content: option.label,
      },
    ]

    const action: ChatbotActionRequest = {
      type: option.type,
      targetNodeId: option.targetNodeId ?? null,
      payload: option.payload ?? option.label,
    }

    setMessages(nextMessages)
    setError(null)
    setIsLoading(true)

    try {
      const response = await sendChatbotMessage(nextMessages, authenticated, userRole, action)
      appendAssistantResponse(response)
    } catch (caughtError) {
      const fallbackMessage =
        caughtError instanceof Error
          ? caughtError.message
          : 'No pude responder en este momento.'

      setError(fallbackMessage)
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: 'assistant',
          content:
            'No pude abrir esa opcion en este momento. Si quieres, vuelve al menu inicial e intentalo otra vez.',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await sendTextMessage(draft)
  }

  const handleKeyDown = async (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) {
      return
    }

    event.preventDefault()
    await sendTextMessage(draft)
  }

  const resetChat = () => {
    setMessages([])
    setDraft('')
    setError(null)
    setBootstrapped(false)
    clearStoredChat()
  }

  return (
    <>
      {open ? (
        <section className="chatbot-shell fixed bottom-16 right-3 z-[70] flex h-[min(660px,78vh)] w-[min(392px,calc(100vw-24px))] flex-col overflow-hidden rounded-[24px] border border-borde bg-white shadow-[0_24px_70px_rgba(21,34,66,0.18)] sm:bottom-22 sm:right-6 sm:h-[min(730px,84vh)] sm:rounded-[30px] sm:shadow-[0_30px_90px_rgba(21,34,66,0.18)]">
          <header className="flex min-h-[76px] items-center justify-between border-b border-borde-suave px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-texto-secundario transition-colors hover:bg-fondo-violeta hover:text-texto-principal"
                aria-label="Minimizar chatbot"
              >
                <IconChatBack />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-9 items-center justify-center">
                  <img
                    src="/favicon.svg"
                    alt="Agendify"
                    className="h-8 w-8 object-contain"
                  />
                </div>

                <div className="flex min-h-10 items-center">
                  <strong className="block text-[18px] font-semibold leading-none text-texto-principal">Agendify Chatbot</strong>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 text-texto-secundario">
              <button
                type="button"
                onClick={resetChat}
                className="rounded-full p-2 transition-colors hover:bg-fondo-violeta hover:text-texto-principal"
                aria-label="Reiniciar chat"
              >
                <IconChatRefresh />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 transition-colors hover:bg-fondo-violeta hover:text-texto-principal"
                aria-label="Cerrar chatbot"
              >
                <IconChatClose />
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="chatbot-scroll flex-1 overflow-y-auto bg-white px-4 py-5">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className="mb-4 flex flex-col">
                <div className={message.role === 'assistant' ? 'self-start w-full' : 'self-end'}>
                  <article
                    className={`max-w-[315px] rounded-[22px] px-4 py-3 text-[15px] leading-8 shadow-sm ${
                      message.role === 'assistant'
                        ? 'chatbot-assistant-bubble rounded-bl-md bg-fondo text-texto-principal'
                        : 'rounded-br-md bg-primario text-white'
                    }`}
                  >
                    {message.content}
                  </article>

                  {message.role === 'assistant' ? (
                    <>
                      <p className="mt-2 px-1 text-xs text-texto-secundario">
                        Agendify Chatbot · Guía de ayuda · Ahora
                      </p>

                      {message.options && message.options.length > 0 ? (
                        <>
                          {message.options.some(isNavigationOption) ? (
                            <div className="mt-3 flex gap-2">
                              {message.options.filter(isNavigationOption).map((option) => (
                                <button
                                  key={`${message.currentNodeId ?? 'root'}-${option.id}`}
                                  type="button"
                                  disabled={isLoading}
                                  onClick={() => void sendMenuAction(option)}
                                  className="flex-1 rounded-2xl border border-primario-suave-hover bg-primario-claro px-4 py-3 text-center text-sm font-semibold text-primario shadow-[0_6px_18px_rgba(15,118,110,0.12)] transition-all hover:border-primario hover:bg-primario-suave disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          ) : null}

                          {message.options.some((option) => !isNavigationOption(option)) ? (
                            <div className="mt-3 flex flex-col gap-2">
                              {message.options
                                .filter((option) => !isNavigationOption(option))
                                .map((option) => (
                                  <button
                                    key={`${message.currentNodeId ?? 'root'}-${option.id}`}
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => void sendMenuAction(option)}
                                    className="rounded-2xl border border-borde bg-white px-4 py-3 text-left text-sm font-medium text-texto-principal shadow-[0_6px_18px_rgba(23,32,28,0.06)] transition-all hover:border-primario-suave-hover hover:bg-primario-claro disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    {option.label}
                                  </button>
                                ))}
                            </div>
                          ) : null}
                        </>
                      ) : null}

                      {message.suggestedActions && message.suggestedActions.length > 0 ? (
                        <div className="mt-3">
                          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-texto-suave">
                            Tambien te puede servir
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {message.suggestedActions.map((option) => (
                              <button
                                key={`${message.currentNodeId ?? 'root'}-suggested-${option.id}`}
                                type="button"
                                disabled={isLoading}
                                onClick={() => void sendMenuAction(option)}
                                className="chatbot-chip rounded-full border border-borde bg-white px-3 py-2 text-xs font-medium text-texto-secundario transition-colors hover:border-primario hover:text-primario disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </div>
              </div>
            ))}

            {isLoading ? (
              <div className="mb-3 flex justify-start">
                <div className="chatbot-assistant-bubble flex items-center gap-2 rounded-[22px] rounded-bl-md bg-fondo px-4 py-3 shadow-sm">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primario [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primario [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primario" />
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="mt-4 rounded-2xl border border-peligro-suave bg-peligro-suave/70 px-4 py-3 text-xs leading-6 text-red-700">
                {error}
              </div>
            ) : null}
          </div>

          <div className="border-t border-borde-suave bg-white px-4 py-4">
            <form
              onSubmit={handleSubmit}
              className="chatbot-input-shell rounded-[22px] border-2 border-primario bg-white px-4 py-4 shadow-[0_8px_24px_rgba(15,118,110,0.12)]"
            >
              <div className="flex items-center gap-3">
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => void handleKeyDown(event)}
                  placeholder="Escribí un mensaje..."
                  className="w-full border-0 bg-transparent text-sm text-texto-principal outline-none placeholder:text-texto-suave"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || isLoading}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-borde text-white transition-all enabled:bg-primario enabled:hover:scale-[1.02] enabled:hover:bg-primario-hover disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label="Enviar mensaje"
                >
                  <IconChatSend className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((currentOpen) => !currentOpen)}
        className="chatbot-trigger fixed bottom-4 right-4 z-[69] flex h-12 w-12 items-center justify-center rounded-full bg-primario text-white shadow-[0_14px_34px_rgba(15,118,110,0.28)] transition-transform hover:scale-105 sm:bottom-5 sm:right-6 sm:h-14 sm:w-14 sm:shadow-[0_18px_42px_rgba(15,118,110,0.32)]"
        aria-label="Abrir chatbot de Agendify"
      >
        {open ? <IconChatChevron className="h-5 w-5" /> : <IconChatMessage className="h-6 w-6" />}
      </button>
    </>
  )
}
