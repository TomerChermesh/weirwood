import { sourceName } from './sources'

describe('sourceName', () => {
  it('expands codes and chapter numbers', () => {
    expect(sourceName('ASOS 29')).toBe('A Storm of Swords, ch. 29')
    expect(sourceName('FAB')).toBe('Fire & Blood')
    expect(sourceName('FAB Heirs of the Dragon')).toBe('Fire & Blood, Heirs of the Dragon')
    expect(sourceName('XYZ')).toBe('XYZ')
  })
})
