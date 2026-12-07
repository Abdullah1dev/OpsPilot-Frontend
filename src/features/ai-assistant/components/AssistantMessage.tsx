import { Bot, CircleAlert, UserRound } from 'lucide-react'
import type { AssistantMessage as AssistantMessageType } from '@/features/ai-assistant/types/aiAssistant'

type AssistantMessageProps = {
  message: AssistantMessageType
}

export function AssistantMessage({ message }: AssistantMessageProps) {
  const isUser = message.role === 'user'
  const hasFailed = !isUser && message.success === false

  return (
    <article
      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
      role={hasFailed ? 'alert' : undefined}
    >
      {!isUser ? (
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
            hasFailed
              ? 'bg-destructive/10 text-destructive'
              : 'bg-primary/10 text-primary'
          }`}
          aria-hidden="true"
        >
          {hasFailed ? (
            <CircleAlert className="size-4" />
          ) : (
            <Bot className="size-4" />
          )}
        </span>
      ) : null}
      <div
        className={`max-w-[min(90%,42rem)] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-primary text-primary-foreground'
            : hasFailed
              ? 'border border-destructive/20 bg-destructive/5 text-foreground'
              : 'border border-border bg-card text-card-foreground'
        }`}
      >
        <div className="mb-1 flex items-center gap-2 text-xs font-medium opacity-75">
          {isUser ? <UserRound className="size-3.5" /> : null}
          <span>{isUser ? 'You' : hasFailed ? 'Response unavailable' : 'Assistant'}</span>
        </div>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          {message.content}
        </p>
      </div>
    </article>
  )
}
