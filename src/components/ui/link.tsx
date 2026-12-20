import type * as React from 'react'
import {
  type LinkProps,
  type NavLinkProps,
  Link as RouterLink,
  NavLink as RouterNavLink,
  useLocation,
  useResolvedPath,
} from 'react-router-dom'
import { type NavDirection, navDirection } from '@/lib/navigation'
import { announceNavigation } from '@/utils/navigation'

interface DirectionProps {
  /** Override the slide direction (defaults to depth-based: list → detail is forward). */
  direction?: NavDirection
}

const useAnnounce = (to: LinkProps['to'], direction?: NavDirection) => {
  const location = useLocation()
  const target = useResolvedPath(to)
  return () => announceNavigation(direction ?? navDirection(location.pathname, target.pathname))
}

/** Router link that animates the change of screen with the View Transitions API. */
export const Link: React.FC<LinkProps & DirectionProps> = ({ direction, onClick, viewTransition = true, ...props }) => {
  const announce = useAnnounce(props.to, direction)
  return (
    <RouterLink
      viewTransition={viewTransition}
      onClick={(e) => {
        announce()
        onClick?.(e)
      }}
      {...props}
    />
  )
}

export const NavLink: React.FC<NavLinkProps & DirectionProps> = ({ direction, onClick, viewTransition = true, ...props }) => {
  const announce = useAnnounce(props.to, direction)
  return (
    <RouterNavLink
      viewTransition={viewTransition}
      onClick={(e) => {
        announce()
        onClick?.(e)
      }}
      {...props}
    />
  )
}
