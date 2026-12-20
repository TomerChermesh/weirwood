import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type * as React from 'react'
import { RouterProvider } from 'react-router-dom'
import { isSupabaseConfigured } from '@/api/supabase'
import { ConfigErrorPage } from '@/pages/ConfigErrorPage'
import { router } from './router'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 2, refetchOnWindowFocus: false } },
})

export const App: React.FC = () => {
  if (!isSupabaseConfigured()) return <ConfigErrorPage />
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
