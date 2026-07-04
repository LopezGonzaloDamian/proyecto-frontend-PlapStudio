export type ChatRole = 'user' | 'assistant'

export type ChatbotOptionType = 'OPEN_NODE' | 'BACK' | 'MAIN_MENU' | 'TEXT_INTENT'

export interface ChatbotOption {
  id: string
  label: string
  type: ChatbotOptionType
  targetNodeId?: string | null
  payload?: string | null
}

export interface ChatMessage {
  role: ChatRole
  content: string
  options?: ChatbotOption[]
  suggestedActions?: ChatbotOption[]
  currentNodeId?: string | null
  previousNodeId?: string | null
  source?: string
}

export interface ChatbotHistoryMessage {
  role: ChatRole
  content: string
}

export interface ChatbotActionRequest {
  type: ChatbotOptionType
  targetNodeId?: string | null
  payload?: string | null
}

export interface ChatbotRequest {
  authenticated: boolean
  userRole: string | null
  messages: ChatbotHistoryMessage[]
  action?: ChatbotActionRequest | null
}

export interface ChatbotResponse {
  message: string
  source: string
  options: ChatbotOption[]
  currentNodeId?: string | null
  previousNodeId?: string | null
  suggestedActions?: ChatbotOption[]
}
