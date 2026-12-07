export type SpecialistType =
  | 'inventory'
  | 'product'
  | 'movement'
  | 'unsupported'

export type AIQueryRequest = {
  query: string
}

export type AIQueryResponse = {
  response: string
  specialist: SpecialistType
  success: boolean
}

export type AssistantMessage = {
  id: number
  role: 'user' | 'assistant'
  content: string
  success?: boolean
}
