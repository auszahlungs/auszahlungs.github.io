// Die vier Etappen einer Auszahlung als Statusverlauf (wie bei einer Sendungsverfolgung).
// Wird auf der Startseite und über <div data-daten="ablauf"></div> in Artikeln genutzt.
export const ETAPPEN = [
  { title: 'Auszahlung beantragt', time: 'sofort', text: 'Betrag und Methode im Kassenbereich wählen.' },
  { title: 'Prüfung durch das Casino', time: 'Minuten bis mehrere Tage', text: 'Pending-Zeit, Verifizierung, Bonus- und Limitprüfung.' },
  { title: 'Versand über den Zahlungsdienst', time: 'sofort nach der Freigabe', text: 'Das Casino übergibt den Betrag an Bank, Wallet oder Blockchain.' },
  { title: 'Gutschrift bei dir', time: 'Sekunden bis 5 Bankarbeitstage', text: 'Krypto und E-Wallets meist in Minuten, Standard-SEPA spätestens am nächsten Bankarbeitstag, Karten bis zu 5&nbsp;Bankarbeitstage.' },
];

export function trackerHtml(titel = 'So läuft eine Auszahlung ab'): string {
  const items = ETAPPEN.map(
    (s) =>
      `<li class="tracker__step"><span class="tracker__dot" aria-hidden="true"></span><div><p class="tracker__head"><strong>${s.title}</strong> <span>${s.time}</span></p><p class="tracker__text">${s.text}</p></div></li>`,
  ).join('');
  return `<figure class="tracker"><figcaption class="tracker__title">${titel}</figcaption><ol class="tracker__list">${items}</ol></figure>`;
}
