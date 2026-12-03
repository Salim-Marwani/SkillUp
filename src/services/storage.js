// src/services/storage.js : lecture et écriture dans localStorage.
// localStorage ne stocke que du texte : on convertit les données avec JSON.stringify et JSON.parse.

// Clés utilisées dans le navigateur pour retrouver les données après un rafraîchissement.
export const CLE_FAVORIS = 'skillup.favoris';
export const CLE_TACHES = 'skillup.taches';
// Liste des jours (AAAA-MM-JJ) où au moins une tâche a été terminée : sert au calcul de la série.
export const CLE_JOURS = 'skillup.jours';

// Lit une valeur enregistrée. Renvoie valeurDefaut si rien n'est enregistré ou si la donnée est illisible.
export function lireStockage(cle, valeurDefaut) {
  try {
    const texte = localStorage.getItem(cle); // null si la clé n'existe pas
    if (texte === null) {
      return valeurDefaut;
    }
    return JSON.parse(texte); // texte JSON -> objet ou tableau JavaScript
  } catch (erreur) {
    // Donnée corrompue : on signale l'erreur dans la console et on repart de la valeur par défaut.
    console.warn('Lecture impossible pour la clé', cle, erreur);
    return valeurDefaut;
  }
}

// Enregistre une valeur (objet ou tableau) sous forme de texte JSON.
export function ecrireStockage(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (erreur) {
    // Par exemple si le stockage du navigateur est plein ou désactivé.
    console.warn('Écriture impossible pour la clé', cle, erreur);
  }
}
