import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoadingState } from '@/components/ui/states'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { loaders } from './loaders'
import { RouteErrorPage } from './RouteErrorPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <LoadingState />,
    children: [
      { index: true, loader: loaders.home, lazy: async () => ({ Component: (await import('@/pages/HomePage')).HomePage }) },
      { path: '/timeline', loader: loaders.timeline, lazy: async () => ({ Component: (await import('@/pages/TimelinePage')).TimelinePage }) },
      { path: '/houses', loader: loaders.houses, lazy: async () => ({ Component: (await import('@/pages/HousesPage')).HousesPage }) },
      { path: '/houses/:slug', loader: loaders.house, lazy: async () => ({ Component: (await import('@/pages/HousePage')).HousePage }) },
      { path: '/characters', loader: loaders.characters, lazy: async () => ({ Component: (await import('@/pages/CharactersPage')).CharactersPage }) },
      { path: '/characters/:slug', loader: loaders.character, lazy: async () => ({ Component: (await import('@/pages/CharacterPage')).CharacterPage }) },
      { path: '/dragons', loader: loaders.dragons, lazy: async () => ({ Component: (await import('@/pages/DragonsPage')).DragonsPage }) },
      { path: '/dragons/:slug', loader: loaders.dragon, lazy: async () => ({ Component: (await import('@/pages/DragonPage')).DragonPage }) },
      { path: '/swords', loader: loaders.swords, lazy: async () => ({ Component: (await import('@/pages/SwordsPage')).SwordsPage }) },
      { path: '/swords/:slug', loader: loaders.sword, lazy: async () => ({ Component: (await import('@/pages/SwordPage')).SwordPage }) },
      { path: '/map', loader: loaders.map, lazy: async () => ({ Component: (await import('@/pages/MapPage')).MapPage }) },
      { path: '/about', loader: loaders.about, lazy: async () => ({ Component: (await import('@/pages/AboutPage')).AboutPage }) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
