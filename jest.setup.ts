import '@testing-library/jest-dom'

// jsdom has no matchMedia, and GSAP's ScrollTrigger asks for it as soon as it
// is registered. No query matches here: nothing animates in a test.
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })
}
