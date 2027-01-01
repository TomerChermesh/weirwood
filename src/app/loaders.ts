import type { LoaderFunctionArgs } from 'react-router-dom'
import { mapQueries } from '@/api/map'
import { loreQueries } from '@/api/queries'
import { queryClient } from './query-client'

type Options = ReturnType<(typeof loreQueries)[keyof typeof loreQueries]> | ReturnType<typeof mapQueries.layers>

/**
 * Route loaders fill the query cache before the screen changes, so the view transition captures the finished page
 * (and shared elements such as sigils can morph into place). Failures are swallowed here: the page renders its own
 * error or not-found state from the same query.
 */
const preload = async (...options: Options[]): Promise<null> => {
  await Promise.allSettled(options.map((o) => queryClient.ensureQueryData(o as Parameters<typeof queryClient.ensureQueryData>[0])))
  return null
}

const slugOf = ({ params }: LoaderFunctionArgs): string => params.slug ?? ''

export const loaders = {
  home: () => preload(loreQueries.houses(), loreQueries.eras()),
  timeline: () => preload(loreQueries.eras(), loreQueries.events(), loreQueries.houses()),
  houses: () => preload(loreQueries.houses(), loreQueries.regions()),
  house: (args: LoaderFunctionArgs) => preload(loreQueries.house(slugOf(args)), loreQueries.houses()),
  characters: () => preload(loreQueries.characters(), loreQueries.houses()),
  character: (args: LoaderFunctionArgs) => preload(loreQueries.character(slugOf(args)), loreQueries.houses()),
  dragons: () => preload(loreQueries.dragons()),
  dragon: (args: LoaderFunctionArgs) => preload(loreQueries.dragon(slugOf(args))),
  swords: () => preload(loreQueries.swords()),
  sword: (args: LoaderFunctionArgs) => preload(loreQueries.sword(slugOf(args))),
  map: () => preload(mapQueries.layers(), loreQueries.journeys(), loreQueries.houses()),
  about: () => preload(loreQueries.sources()),
}
