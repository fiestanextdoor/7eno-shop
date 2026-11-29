import type { Metadata } from 'next'
import Link from 'next/link'
import styles from '@/components/ui/TextPage/TextPage.module.css'

export const metadata: Metadata = {
  title: 'Retourneren',
  description: 'Zo retourneer je bij 7ENO: je bestelling terugsturen binnen 14 dagen.',
}

const STEPS = [
  {
    title: 'Mail ons binnen 14 dagen',
    body: (
      <>
        Stuur een bericht naar{' '}
        <a href="mailto:info@7eno.shop" className={styles.link}>info@7eno.shop</a>{' '}
        binnen 14 dagen nadat je je bestelling hebt ontvangen. Vermeld je bestelnummer en welke artikelen je wilt terugsturen.
      </>
    ),
  },
  {
    title: 'Je krijgt de retourinstructies',
    body: <>We antwoorden met het retouradres en de instructies.</>,
  },
  {
    title: 'Stuur het terug en krijg je geld terug',
    body: <>Stuur het artikel ongebruikt en in de oorspronkelijke staat terug. Nadat we het hebben ontvangen en gecontroleerd, betalen we het volledige aankoopbedrag binnen 14 dagen terug via je oorspronkelijke betaalmethode.</>,
  },
]

export default function ReturnsPage() {
  return (
    <>
      <main className={styles.page} lang="nl">
        <div className={styles.inner}>
          <h1 className={styles.title}>Retourneren</h1>
          <p className={styles.meta}>Laatst bijgewerkt: juni 2026</p>

          <p className={styles.intro}>
            Als consument mag je je bestelling binnen 14 dagen na levering retourneren, zonder opgaaf
            van reden.
          </p>

          <section className={styles.section} data-reveal="up">
            <h2 className={styles.heading}>Retourneren in 3 stappen</h2>
            <ol className={styles.steps}>
              {STEPS.map((step, i) => (
                <li key={step.title} className={styles.step}>
                  <span className={styles.stepNum} aria-hidden="true">{i + 1}</span>
                  <div className={styles.stepText}>
                    <span className={styles.stepTitle}>{step.title}</span>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.section} data-reveal="up">
            <h2 className={styles.heading}>Wat kan ik retourneren?</h2>
            <p>
              Standaard print-on-demand-artikelen zonder personalisatie kun je binnen de termijn van 14
              dagen retourneren, zolang ze ongebruikt, ongewassen en in de oorspronkelijke staat zijn.
            </p>
            <p>
              Op maat gemaakte of gepersonaliseerde producten kun je niet retourneren, omdat ze speciaal
              voor jou zijn gemaakt.
            </p>
          </section>

          <section className={styles.section} data-reveal="up">
            <h2 className={styles.heading}>Defecte of verkeerde artikelen</h2>
            <p>
              Is je artikel beschadigd, defect of anders dan je hebt besteld? Mail binnen 30 dagen naar{' '}
              <a href="mailto:info@7eno.shop" className={styles.link}>info@7eno.shop</a>{' '}
              met een foto van het probleem. We regelen een vervangend artikel of betalen het volledige bedrag terug, zonder extra kosten voor jou.
            </p>
          </section>

          <section className={styles.section} data-reveal="up">
            <h2 className={styles.heading}>Kosten van terugsturen</h2>
            <p>
              De kosten van het terugsturen zijn voor jou, behalve als het product defect is of als wij
              het verkeerde artikel hebben gestuurd. Dan betalen wij de kosten.
            </p>
          </section>

          <section className={styles.section} data-reveal="up">
            <h2 className={styles.heading}>Terugbetaling</h2>
            <p>
              We betalen terug via je oorspronkelijke betaalmethode, binnen 14 dagen nadat we je retour
              hebben ontvangen en gecontroleerd. Dat is inclusief de oorspronkelijke verzendkosten van
              de heenzending.
            </p>
          </section>

          <p className={styles.legal}>
            De volledige juridische tekst staat in onze{' '}
            <Link href="/terms" className={styles.link}>algemene voorwaarden</Link>.
          </p>
        </div>
      </main>
    </>
  )
}
