import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoadingState } from '@/components/ui/states'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RouteErrorPage } from './RouteErrorPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <LoadingState />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/pages/HomePage')).HomePage }) },
      { path: '/timeline', lazy: async () => ({ Component: (await import('@/pages/TimelinePage')).TimelinePage }) },
      { path: '/houses', lazy: async () => ({ Component: (await import('@/pages/HousesPage')).HousesPage }) },
      { path: '/houses/:slug', lazy: async () => ({ Component: (await import('@/pages/HousePage')).HousePage }) },
      { path: '/characters', lazy: async () => ({ Component: (await import('@/pages/CharactersPage')).CharactersPage }) },
      { path: '/characters/:slug', lazy: async () => ({ Component: (await import('@/pages/CharacterPage')).CharacterPage }) },
      { path: '/dragons', lazy: async () => ({ Component: (await import('@/pages/DragonsPage')).DragonsPage }) },
      { path: '/dragons/:slug', lazy: async () => ({ Component: (await import('@/pages/DragonPage')).DragonPage }) },
      { path: '/swords', lazy: async () => ({ Component: (await import('@/pages/SwordsPage')).SwordsPage }) },
      { path: '/swords/:slug', lazy: async () => ({ Component: (await import('@/pages/SwordPage')).SwordPage }) },
      { path: '/about', lazy: async () => ({ Component: (await import('@/pages/AboutPage')).AboutPage }) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
