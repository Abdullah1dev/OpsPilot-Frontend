import { apiClient } from '@/lib/api/axios'
import type {
  AIQueryRequest,
  AIQueryResponse,
} from '@/features/ai-assistant/types/aiAssistant'

export async function queryAssistant(
  request: AIQueryRequest,
): Promise<AIQueryResponse> {
  const response = await apiClient.post<AIQueryResponse>(
    '/ai/query',
    request,
  )

  return response.data
}
