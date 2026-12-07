import { Card, CardContent } from '@/components/ui/card'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import { FileText } from 'lucide-react'

type FeaturePlaceholderProps = {
  title: string
}

export function FeaturePlaceholder({ title }: FeaturePlaceholderProps) {
  return (
    <PageContainer>
      <PageHeader
        title={title}
        description="This destination is prepared for the next implementation phase."
      />
      <Card className="min-h-72 justify-center shadow-[var(--app-card-shadow)]">
        <CardContent>
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText className="size-5" />
            </div>
            <h2 className="font-heading text-base font-semibold">
              {title} workspace
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              The application shell is ready. Feature content will be connected
              after the backend contract is verified.
            </p>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
