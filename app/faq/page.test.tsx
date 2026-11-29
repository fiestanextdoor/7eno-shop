import { render, screen } from '@testing-library/react'
import FaqPage from './page'

describe('FAQ', () => {
  it('answers in accordions, one details element per question', () => {
    render(<FaqPage />)
    const question = screen.getByText('Hoe kan ik betalen?')
    expect(question.closest('summary')).not.toBeNull()
    expect(question.closest('details')).not.toBeNull()
  })

  it('keeps every structured-data answer visible on the page', () => {
    const { container } = render(<FaqPage />)
    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')]
    const faq = scripts.map((s) => JSON.parse(s.textContent ?? '{}')).find((d) => d['@type'] === 'FAQPage')
    expect(faq.mainEntity.length).toBeGreaterThan(5)
    for (const entry of faq.mainEntity) {
      expect(screen.getByText(entry.name)).toBeInTheDocument()
      expect(screen.getByText(entry.acceptedAnswer.text)).toBeInTheDocument()
    }
  })

  it('is Dutch, no longer mentions Olympian or the archive, and never mentions OG', () => {
    const { container } = render(<FaqPage />)
    expect(container.querySelector('main')).toHaveAttribute('lang', 'nl')
    expect(container.textContent).not.toMatch(/Olympian/)
    expect(container.querySelector('a[href="/archive"]')).toBeNull()
    expect(container.textContent).not.toMatch(/\bOG\b/)
    expect(container.textContent).not.toMatch(/[\u{2013}\u{2014}]/u)
  })
})
