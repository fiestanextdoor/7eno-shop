import { CARE_INSTRUCTIONS, categoryLabel, fitFromName, productInfoSections } from './product-copy'

describe('productInfoSections', () => {
  it('builds Details, Fit and Shipping and returns', () => {
    const sections = productInfoSections({
      productName: 'OLYMPN Sport Oversized Hoodie Dune',
      materials: ['100% cotton'],
      modelNote: 'Model is 1,85 m and wears L',
      dropTitle: 'OLYMPN Sport',
      editionLabel: 'Editie 02',
    })
    expect(sections.map((s) => s.title)).toEqual(['Details', 'Pasvorm', 'Verzending en retourneren'])
    expect(sections[0].lines).toEqual([
      'OLYMPN Sport, Editie 02. Op bestelling gemaakt door 7ENO, Abra Entertainment.',
      '100% cotton',
      ...CARE_INSTRUCTIONS,
    ])
    expect(sections[1].lines).toEqual([
      'Oversized: ruim in het lijf en de mouwen.',
      'Model is 1,85 m and wears L',
      'Lichaamsmaten per maat staan in de maattabel.',
    ])
    expect(sections[2].lines).toEqual([
      'Verzending kost €4,95, gratis vanaf €75.',
      'Op bestelling gemaakt: levering in 5 tot 10 werkdagen.',
      'Retourneren kan binnen 14 dagen, zie het retourbeleid.',
    ])
  })

  it('makes no fit claim the name does not make', () => {
    const [, fit] = productInfoSections({
      productName: 'Olympian Tee Sand Unisex',
      materials: [],
      dropTitle: 'Olympian',
      editionLabel: 'Editie 01',
    })
    expect(fit.lines).toEqual(['Lichaamsmaten per maat staan in de maattabel.'])
    expect(fitFromName('OLYMPN Sport Relaxed Hoodie Dune')).toBe('Relaxed: iets losser gesneden.')
  })
})

describe('categoryLabel', () => {
  it('names the shop category, with a neutral fallback', () => {
    expect(categoryLabel('OLYMPN Sport Oversized Hoodie Dune')).toBe('Hoodies')
    expect(categoryLabel('Olympian Knitted Tee Sand')).toBe('Gebreid')
    expect(categoryLabel('Olympian Tee Ocean Unisex')).toBe('T-shirts')
    expect(categoryLabel('Olympian Backpack Ocean')).toBe('Tassen')
    expect(categoryLabel('Olympian Cap')).toBe('Product')
  })
})
