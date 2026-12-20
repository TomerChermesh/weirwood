import type * as React from 'react'
import { PageContainer } from '@/components/lore/chips'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Lost')
  return (
    <PageContainer className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-decorative text-7xl text-primary">404</p>
      <h1 className="mt-4 text-3xl">Here be no dragons</h1>
      <p className="mt-3 max-w-md text-lg text-muted-foreground italic">
        This page is not on any map the maesters have drawn. Perhaps it lies beyond the Wall.
      </p>
      <Button asChild className="mt-8">
        <Link to="/">Return to the heart tree</Link>
      </Button>
    </PageContainer>
  )
}
