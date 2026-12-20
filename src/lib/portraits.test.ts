import { portraitSources } from './portraits'

describe('portraitSources', () => {
  it('expands our own portraits into sized crops and the full painting', () => {
    const p = portraitSources('/portraits/arya-stark-384.webp')
    expect(p.src).toBe('/portraits/arya-stark-192.webp')
    expect(p.srcSet).toContain('/portraits/arya-stark-96.webp 96w')
    expect(p.full?.srcSet).toBe('/portraits/arya-stark-full-480.webp 480w, /portraits/arya-stark-full-960.webp 960w')
  })

  it('passes any other image through untouched', () => {
    expect(portraitSources('/elsewhere/face.png')).toEqual({ src: '/elsewhere/face.png' })
  })
})
