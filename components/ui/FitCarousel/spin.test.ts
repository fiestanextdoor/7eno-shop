import { FRAME_COUNT, frameAt, frameSrc } from './spin'

describe('frameAt', () => {
  it('rounds an angle to the nearest of the 36 pictures', () => {
    expect(frameAt(0)).toBe(0)
    expect(frameAt(4)).toBe(0)
    expect(frameAt(6)).toBe(1)
    expect(frameAt(180)).toBe(18)
    expect(frameAt(354)).toBe(35)
  })

  it('wraps past a full turn in both directions', () => {
    expect(frameAt(360)).toBe(0)
    expect(frameAt(370)).toBe(1)
    expect(frameAt(-10)).toBe(35)
    expect(frameAt(-4)).toBe(0)
    expect(frameAt(-730)).toBe(35)
  })
})

describe('frameSrc', () => {
  it('names each picture after its angle in three digits', () => {
    expect(frameSrc('sporttas', 0)).toBe('/products/sporttas/spin/000.webp')
    expect(frameSrc('fallen-angels-tee', 18)).toBe('/products/fallen-angels-tee/spin/180.webp')
    expect(frameSrc('sporttas', FRAME_COUNT - 1)).toBe('/products/sporttas/spin/350.webp')
  })
})
