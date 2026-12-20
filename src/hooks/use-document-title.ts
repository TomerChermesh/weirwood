import { useEffect } from 'react'

export const useDocumentTitle = (title: string): void => {
  useEffect(() => {
    document.title = title ? `${title} · Weirwood` : 'Weirwood - A Chronicle of Ice and Fire'
  }, [title])
}
