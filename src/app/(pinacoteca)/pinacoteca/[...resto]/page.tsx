import { notFound } from 'next/navigation'

/** Ogni indirizzo che non esiste nella Pinacoteca dà la sua 404, non quella dell’Accademia. */
export default function NonTrovata() {
  notFound()
}
