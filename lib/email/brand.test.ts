import { WORDMARK, BEELDMERK } from '../brand'
import {
  ACCENT, ACCENT_INK, BODY, BONE, DISPLAY, EMAIL_MARK, EMAIL_WORDMARK, INK, MONO, MUTED, RULE, SURFACE, escapeHtml,
} from './brand'

describe('email brand', () => {
  it('uses the official palette, with a darker accent for text', () => {
    expect({ INK, BONE, SURFACE, ACCENT, ACCENT_INK, MUTED, RULE }).toEqual({
      INK: '#1F3550', BONE: '#F2F0EA', SURFACE: '#FFFFFF', ACCENT: '#9DB7D5',
      ACCENT_INK: '#6E1A1F', MUTED: '#55606E', RULE: '#D5D1C6',
    })
  })

  it('uses web-safe faces from spec section 8', () => {
    expect(DISPLAY).toBe("'Arial Black', Arial, sans-serif")
    expect(BODY).toBe('Arial, Helvetica, sans-serif')
    expect(MONO).toBe("'Courier New', Courier, monospace")
  })

  it('sizes the logos for a 600px mail column, keeping their ratio', () => {
    expect(EMAIL_WORDMARK).toEqual({
      src: WORDMARK.varsity.src, width: 120, height: Math.round((120 * WORDMARK.varsity.height) / WORDMARK.varsity.width),
    })
    expect(EMAIL_MARK.src).toBe(BEELDMERK.varsity.src)
    expect(EMAIL_MARK.width).toBe(28)
  })

  it('escapes each special character once', () => {
    expect(escapeHtml('Tee & Towel "Set" <b>')).toBe('Tee &amp; Towel &quot;Set&quot; &lt;b&gt;')
  })
})
