// src/services/utils.js : petites fonctions d'affichage réutilisées dans plusieurs pages.

// Couleurs de fond des cartes, appliquées en alternance (voir la classe CSS correspondante).
export const COULEURS_CARTES = ['', 'sauge', 'violet', 'jaune'];

// Transforme une date "AAAA-MM-JJ" (format d'un champ <input type="date">) en date lisible en français.
export function formaterDate(dateTexte) {
  if (!dateTexte) {
    return '';
  }
  const [annee, mois, jour] = dateTexte.split('-').map(Number);
  // On construit la date avec des nombres : new Date("AAAA-MM-JJ") peut décaler la date selon le fuseau horaire.
  const date = new Date(annee, mois - 1, jour);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Initiales des deux premiers mots d'un titre, utilisées quand il n'y a pas de couverture.
// Exemple : "Clean Code" -> "CC".
export function initiales(titre) {
  return titre
    .split(' ')
    .filter((mot) => mot !== '')
    .slice(0, 2)
    .map((mot) => mot[0].toUpperCase())
    .join('');
}

// Convertit un objet Date en texte "AAAA-MM-JJ" (date locale, même forme qu'un champ type="date").
// Cette forme se compare correctement avec < et > (comparaison de texte).
export function versTexteDate(date) {
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, '0'); // getMonth commence à 0
  const jour = String(date.getDate()).padStart(2, '0');
  return `${annee}-${mois}-${jour}`;
}

// Date du jour au format "AAAA-MM-JJ".
export function dateDuJour() {
  return versTexteDate(new Date());
}

// Ajoute un nombre de jours (négatif pour revenir en arrière) à une date "AAAA-MM-JJ".
// new Date(annee, mois, jour + nombre) corrige seul les fins de mois et d'année.
export function ajouterJours(dateTexte, nombre) {
  const [annee, mois, jour] = dateTexte.split('-').map(Number);
  return versTexteDate(new Date(annee, mois - 1, jour + nombre));
}

// Calcule la série : le nombre de jours consécutifs, avec au moins une tâche terminée, qui se termine aujourd'hui.
// Si rien n'est encore terminé aujourd'hui, la série compte à partir d'hier : elle n'est pas perdue tant que la journée n'est pas finie.
export function calculerSerie(jours, aujourdhui) {
  const joursTermines = new Set(jours); // Set : recherche rapide de chaque jour
  let jour = aujourdhui;
  if (!joursTermines.has(jour)) {
    jour = ajouterJours(aujourdhui, -1);
  }
  let serie = 0;
  // On remonte jour après jour tant que le jour est dans la liste.
  while (joursTermines.has(jour)) {
    serie += 1;
    jour = ajouterJours(jour, -1);
  }
  return serie;
}
