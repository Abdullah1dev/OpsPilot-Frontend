import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Bot, LoaderCircle, Plus, Sparkles } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { queryAssistant } from '@/features/ai-assistant/api/aiAssistant.api'
import { AssistantMessage } from '@/features/ai-assistant/components/AssistantMessage'
import { ChatComposer } from '@/features/ai-assistant/components/ChatComposer'
import type { AssistantMessage as AssistantMessageType } from '@/features/ai-assistant/types/aiAssistant'
import { normalizeApiError } from '@/lib/api/errors'

const MAX_QUERY_LENGTH = 2000

const exampleQuestions = [
  'How can I check the available inventory for a product?',
  'What product details can I look up by SKU?',
  'Can you summarize a product’s movement history?',
]

function getRequestErrorMessage(error: unknown) {
  const apiError = normalizeApiError(error)

  if (apiError.status === 401) {
    return 'Your session has expired. Sign in again to continue.'
  }
  if (apiError.status === 403) {
    return apiError.message || 'You do not have permission to use the assistant.'
  }
  if (apiError.status === 422) {
    const details = apiError.validationErrors?.map(({ msg }) => msg)
    return details?.length ? details.join(' ') : apiError.message
  }
  if (
    axios.isAxiosError(error) &&
    (error.code === 'ERR_NETWORK' || !error.response)
  ) {
    return 'Unable to reach OpsPilot. Check the backend connection and try again.'
  }
  if (apiError.status !== undefined && apiError.status >= 500) {
    return `The assistant service returned an error. ${apiError.message}`
  }

  return apiError.message
}

export function AssistantPage() {
  const [messages, setMessages] = useState<AssistantMessageType[]>([])
  const [draft, setDraft] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitting = useRef(false)
  const nextMessageId = useRef(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSubmitting])

  async function sendQuestion() {
    const query = draft.trim()
    if (!query || submitting.current || query.length > MAX_QUERY_LENGTH) return

    submitting.current = true
    setIsSubmitting(true)
    setDraft('')
    setMessages((current) => [
      ...current,
      {
        id: ++nextMessageId.current,
        role: 'user',
        content: query,
      },
    ])

    try {
      const result = await queryAssistant({ query })
      setMessages((current) => [
        ...current,
        {
          id: ++nextMessageId.current,
          role: 'assistant',
          content: result.response,
          success: result.success,
        },
      ])
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: ++nextMessageId.current,
          role: 'assistant',
          content: getRequestErrorMessage(error),
          success: false,
        },
      ])
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  function startNewConversation() {
    if (submitting.current) return
    setMessages([])
    setDraft('')
  }

  return (
    <PageContainer>
      <PageHeader
        title="AI Assistant"
        description="Ask questions about products, current inventory, and movement history."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={startNewConversation}
            disabled={isSubmitting || messages.length === 0}
          >
            <Plus className="size-4" />
            New conversation
          </Button>
        }
      />

      <div
        role="note"
        className="mb-4 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
      >
        This conversation is kept only in this page. Each question is sent
        independently; earlier messages are not saved or sent as context.
      </div>

      <Card className="flex h-[min(72vh,48rem)] min-h-[28rem] flex-col overflow-hidden shadow-[var(--app-card-shadow)]">
        <div
          className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6"
          aria-label="Conversation"
          aria-live="polite"
          aria-relevant="additions text"
        >
          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center py-8 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="size-6" />
              </div>
              <h2 className="font-heading text-lg font-semibold">
                How can I help with operations?
              </h2>
              <p className="mt-2 max-w-lg text-sm text-muted-foreground">
                Ask about a product, current stock, or a product’s recorded
                movement history.
              </p>
              <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-3">
                {exampleQuestions.map((question) => (
                  <Button
                    key={question}
                    type="button"
                    variant="outline"
                    className="h-auto min-h-16 justify-start whitespace-normal px-3 py-3 text-left text-xs leading-relaxed"
                    onClick={() => setDraft(question)}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <AssistantMessage key={message.id} message={message} />
            ))
          )}

          {isSubmitting ? (
            <div
              role="status"
              className="flex items-center gap-3 text-sm text-muted-foreground"
              aria-live="polite"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot className="size-4" />
              </span>
              <span className="flex items-center gap-2">
                <LoaderCircle className="size-4 animate-spin" />
                Thinking…
              </span>
            </div>
          ) : null}
          <div ref={messagesEndRef} />
        </div>

        <ChatComposer
          value={draft}
          isSubmitting={isSubmitting}
          onChange={setDraft}
          onSubmit={() => void sendQuestion()}
        />
      </Card>
    </PageContainer>
  )
}
