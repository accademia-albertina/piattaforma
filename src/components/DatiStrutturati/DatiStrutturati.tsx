/** Dati strutturati schema.org (JSON-LD) per i motori di ricerca: non si vedono nella pagina. */
export function DatiStrutturati({ dati }: { dati: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Il "<" codificato impedisce a un testo del pannello di chiudere il tag script
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', ...dati }).replace(
          /</g,
          '\\u003c',
        ),
      }}
    />
  )
}
