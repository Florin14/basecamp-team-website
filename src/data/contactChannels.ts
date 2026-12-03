import { club } from './club';

export type ContactChannel = {
  id: 'jucatori' | 'parteneri' | 'presa';
  title: string;
  /** Etichetă scurtă, pentru butoane și taburi. */
  short: string;
  body: string;
  person: string;
  email: string;
  phone: string;
  cta: string;
  /** Pagină dedicată, dacă subiectul are una. */
  page?: { to: string; label: string };
};

/** Cele trei motive pentru care cineva ne scrie. */
export const contactChannels: ContactChannel[] = [
  {
    id: 'jucatori',
    title: 'Vrei să joci la noi',
    short: 'Joacă la noi',
    body: 'Ne antrenăm și jucăm patru zile pe săptămână, la Liceul Eugen Pora. Scrie-ne dacă vrei să vii la un antrenament.',
    person: 'Bogdan Tiut · coordonator echipă',
    email: club.contact.email,
    phone: club.contact.phone,
    cta: 'Scrie-ne pentru selecție',
  },
  {
    id: 'parteneri',
    title: 'Vrei să ne susții',
    short: 'Susține-ne',
    body: 'Pachete de la 500 lei/lună, cu buget public și raportare. Îți trimitem propunerea completă de colaborare.',
    person: 'Zimbru Florin · coordonator sponsorizări',
    email: club.contact.sponsorEmail,
    phone: club.contact.sponsorPhone,
    cta: 'Cere propunerea de sponsorizare',
    page: { to: '/sponsorizare', label: 'Vezi propunerea completă' },
  },
  {
    id: 'presa',
    title: 'Scrii despre noi',
    short: 'Presă',
    body: 'Rezultate, declarații și date despre club, la cerere. Ne găsești și pe Facebook, unde postăm după fiecare etapă.',
    person: 'Bogdan Tiut · coordonator echipă',
    email: club.contact.email,
    phone: club.contact.phone,
    cta: 'Contact presă',
  },
];
