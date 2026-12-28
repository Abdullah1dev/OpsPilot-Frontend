import type { PropsWithChildren } from 'react'
import { cn } from '@/lib/utils'

type PageContainerProps = PropsWithChildren<{
  className?: string
}>

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <main
      className={cn(
        'mx-auto w-full max-w-[var(--app-page-max-width)] px-4 py-5 sm:px-6 lg:px-8 lg:py-7',
        className,
      )}
    >
      {children}
    </main>
  )
}
