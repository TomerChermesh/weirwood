import type * as React from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { ErrorState } from '@/components/ui/states'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { Link } from '@/components/ui/link'

export const RouteErrorPage: React.FC = () => {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <ErrorState
        title="A shadow fell over the page"
        message="Something went wrong while loading this page. Try reloading — if it keeps happening, the ravens may be lost."
        onRetry={() => window.location.reload()}
        action={<Link to="/" className="text-primary underline">Return home</Link>}
      />
    </div>
  )
}
