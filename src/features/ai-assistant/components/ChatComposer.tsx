import type { FormEvent, KeyboardEvent } from 'react'
import { LoaderCircle, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'

const MAX_QUERY_LENGTH = 2000

type ChatComposerProps = {
  value: string
  isSubmitting: boolean
  onChange: (value: string) => void
  onSubmit: () => void
}

export function ChatComposer({
  value,
  isSubmitting,
  onChange,
  onSubmit,
}: ChatComposerProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isSubmitting && value.trim()) onSubmit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!isSubmitting && value.trim()) onSubmit()
    }
  }

  return (
    <form
      className="border-t bg-background p-3 sm:p-4"
      onSubmit={handleSubmit}
    >
      <label htmlFor="assistant-query" className="sr-only">
        Ask OpsPilot a question
      </label>
      <div className="rounded-xl border border-input bg-card p-2 shadow-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
        <textarea
          id="assistant-query"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about products, inventory, or movement history..."
          rows={3}
          maxLength={MAX_QUERY_LENGTH}
          disabled={isSubmitting}
          aria-describedby="assistant-query-hint"
          className="max-h-40 min-h-20 w-full resize-y bg-transparent px-2 py-1 text-sm leading-relaxed outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
        />
        <div className="flex items-center justify-between gap-3 px-1 pt-1">
          <p
            id="assistant-query-hint"
            className="text-xs text-muted-foreground"
          >
            Enter to send · Shift+Enter for a new line · {value.length}/
            {MAX_QUERY_LENGTH}
          </p>
          <Button
            type="submit"
            disabled={isSubmitting || !value.trim()}
            aria-label={isSubmitting ? 'Assistant is thinking' : 'Send question'}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Thinking
              </>
            ) : (
              <>
                <Send className="size-4" />
                Send
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
