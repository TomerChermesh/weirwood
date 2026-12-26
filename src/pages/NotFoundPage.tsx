import type * as React from 'react'
import { PageContainer } from '@/components/lore/chips'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Page not found')
  return (
    <PageContainer className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-decorative text-7xl text-primary">404</p>
      <h1 className="mt-4 text-3xl">Page not found</h1>
      <p className="mt-3 max-w-md text-lg text-muted-foreground">
        This address doesn&rsquo;t match any page. It may have been mistyped, or the page has moved.
      </p>
      <Button asChild className="mt-8">
        <Link to="/">Go to the home page</Link>
      </Button>
    </PageContainer>
  )
}
