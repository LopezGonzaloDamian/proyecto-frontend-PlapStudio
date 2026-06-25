import { API_URL } from '../config/api'
import { getAuthToken } from '../lib/storage/session'
import {
  ChatMessage,
  ChatbotActionRequest,
  ChatbotHistoryMessage,
  ChatbotRequest,
  ChatbotResponse,
} from './chatbotTypes'

function toHistoryMessages(messages: ChatMessage[]): ChatbotHistoryMessage[] {
  return messages.map(({ role, content }) => ({ role, content }))
}

export async function sendChatbotMessage(
  messages: ChatMessage[],
  authenticated: boolean,
  userRole: string | null,
  action?: ChatbotActionRequest | null
): Promise<ChatbotResponse> {
  const token = getAuthToken()
  const requestBody: ChatbotRequest = {
    authenticated,
    userRole,
    messages: toHistoryMessages(messages),
    action: action ?? null,
  }

  const response = await fetch(`${API_URL}/chatbot/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(requestBody),
  })

  if (!response.ok) {
    throw new Error('No pude conectarme con el asistente de Agendify.')
  }

  return (await response.json()) as ChatbotResponse
}
