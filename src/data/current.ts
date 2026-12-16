import type { Locale } from '../i18n/config';

// Availability and offers shown on the About page.
// Review when the services offered change, in both languages.
export const current = {
  availability: 'Open to project conversations',
  appReview: 'I also polish AI-generated apps, test critical flows, and address security issues before launch.',
};

// Machine-drafted French awaiting review.
const currentFr: typeof current = {
  ...current,
  availability: 'Ouvert aux discussions de projet',
  appReview: 'Je peaufine aussi les applications générées par IA, je teste les parcours critiques et je corrige les failles de sécurité avant le lancement.',
};

export function getCurrent(locale: Locale): typeof current {
  return locale === 'fr' ? currentFr : current;
}
