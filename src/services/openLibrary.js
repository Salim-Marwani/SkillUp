// src/services/openLibrary.js : recherche de livres avec l'API publique d'Open Library, via fetch().
// Documentation : https://openlibrary.org/dev/docs/api/search

const BASE = 'https://openlibrary.org';

// Nombre de résultats par page (paramètre limit).
export const TAILLE_PAGE = 12;

// Sujets : libellé affiché -> clé de sujet Open Library (paramètre subject_key, en minuscules avec _).
export const SUJETS = [
  { libelle: 'Tous', cle: '' },
  { libelle: 'Informatique', cle: 'computer_science' },
  { libelle: 'Mathématiques', cle: 'mathematics' },
  { libelle: 'Physique', cle: 'physics' },
  { libelle: 'Psychologie', cle: 'psychology' },
];

// Accès en ligne : valeurs acceptées par le paramètre ebook_access.
export const ACCES = [
  { libelle: 'Tous', valeur: '' },
  { libelle: 'Lecture gratuite en ligne', valeur: 'public' },
  { libelle: 'Empruntable', valeur: 'borrowable' },
  { libelle: 'Papier uniquement', valeur: 'no_ebook' },
  { libelle: 'Réservé aux lecteurs en situation de handicap', valeur: 'printdisabled' },
];

// Années : la valeur est une plage ajoutée à la requête texte (first_publish_year:[debut TO fin]).
export const ANNEES = [
  { libelle: 'Toutes les années', valeur: '' },
  { libelle: '2011 et après', valeur: '[2011 TO 2100]' },
  { libelle: '2000 à 2010', valeur: '[2000 TO 2010]' },
  { libelle: 'Avant 2000', valeur: '[1000 TO 1999]' },
];

// Langues : codes sur 3 lettres attendus par le paramètre language.
export const LANGUES = [
  { libelle: 'Français', code: 'fre' },
  { libelle: 'Anglais', code: 'eng' },
  { libelle: 'Espagnol', code: 'spa' },
];

// Tris : valeurs du paramètre sort (vide = pertinence par défaut).
export const TRIS = [
  { libelle: 'Pertinence', valeur: '' },
  { libelle: 'Plus récent', valeur: 'new' },
  { libelle: 'Plus ancien', valeur: 'old' },
];

// Recherche de livres selon les filtres. Renvoie { numFound, docs } où docs est une liste d'objets simples.
// Vrai si au moins un critère est renseigné (mot-clé, sujet, accès, langue ou année).
// Sans critère, Open Library ne renvoie aucun résultat : on évite donc l'appel réseau.
export function rechercheRenseignee(filtres) {
  return Boolean(filtres.motCle || filtres.sujet || filtres.acces || filtres.langue || filtres.annee);
}

// La fonction est async : elle attend la réponse du réseau avec await.
export async function rechercherLivres(filtres) {
  // Garde-fou : sans critère, on renvoie une liste vide sans interroger l'API.
  if (!rechercheRenseignee(filtres)) {
    return { numFound: 0, docs: [] };
  }

  // Open Library ignore les paramètres subject_key, ebook_access et language dans l'URL.
  // Ces filtres doivent donc être écrits dans le texte de recherche q, sous la forme champ:valeur.
  // Tous les morceaux sont reliés par AND.
  const morceaux = [];
  if (filtres.motCle) {
    morceaux.push(filtres.motCle);
  }
  if (filtres.sujet) {
    morceaux.push(`subject_key:${filtres.sujet}`); // ex. subject_key:computer_science
  }
  if (filtres.acces) {
    morceaux.push(`ebook_access:${filtres.acces}`); // ex. ebook_access:public
  }
  if (filtres.langue) {
    morceaux.push(`language:${filtres.langue}`); // ex. language:fre
  }
  if (filtres.annee) {
    morceaux.push(`first_publish_year:${filtres.annee}`); // ex. first_publish_year:[2011 TO 2100]
  }

  // URLSearchParams construit proprement la chaîne ?cle=valeur&... (encodage des espaces et caractères spéciaux).
  const parametres = new URLSearchParams();
  if (morceaux.length > 0) {
    parametres.set('q', morceaux.join(' AND '));
  }
  // Le tri reste un paramètre d'URL : il fonctionne bien ainsi.
  if (filtres.tri) {
    parametres.set('sort', filtres.tri);
  }
  parametres.set('page', String(filtres.page));
  parametres.set('limit', String(TAILLE_PAGE));
  // On ne demande que les champs utiles, pour alléger la réponse.
  parametres.set('fields', 'key,title,author_name,first_publish_year,cover_i,subject');

  const reponse = await fetch(`${BASE}/search.json?${parametres.toString()}`);
  if (!reponse.ok) {
    // Erreur HTTP (500, 503...) : on lève une exception que le composant attrapera avec catch.
    throw new Error(`Erreur HTTP ${reponse.status}`);
  }
  const donnees = await reponse.json();
  return {
    numFound: donnees.numFound,
    docs: donnees.docs.map(versLivre), // map crée une nouvelle liste, sans modifier l'original
  };
}

// Transforme un résultat brut de l'API en objet simple, avec les mêmes noms partout dans l'application.
function versLivre(doc) {
  return {
    key: doc.key.replace('/works/', ''), // "/works/OL45883W" -> "OL45883W"
    titre: doc.title || 'Titre inconnu',
    auteur: doc.author_name && doc.author_name.length > 0 ? doc.author_name[0] : 'Auteur inconnu',
    annee: doc.first_publish_year || null,
    couverture: doc.cover_i || null, // identifiant d'image, utilisé pour construire l'URL de la couverture
    sujet: doc.subject && doc.subject.length > 0 ? doc.subject[0] : 'Ressource',
  };
}

// Charge la fiche détaillée d'une œuvre. Renvoie null si elle n'existe pas (HTTP 404).
export async function chargerOeuvre(id) {
  const reponse = await fetch(`${BASE}/works/${id}.json`);
  if (reponse.status === 404) {
    return null;
  }
  if (!reponse.ok) {
    throw new Error(`Erreur HTTP ${reponse.status}`);
  }
  const donnees = await reponse.json();

  // La description est soit une chaîne, soit un objet { type, value } selon les fiches.
  let description = '';
  if (typeof donnees.description === 'string') {
    description = donnees.description;
  } else if (donnees.description && donnees.description.value) {
    description = donnees.description.value;
  }

  // Le nom de l'auteur n'est pas dans la fiche de l'œuvre : on fait une seconde requête vers la fiche auteur.
  let auteur = 'Auteur inconnu';
  if (donnees.authors && donnees.authors.length > 0) {
    const referenceAuteur = donnees.authors[0].author;
    if (referenceAuteur && referenceAuteur.key) {
      try {
        const reponseAuteur = await fetch(`${BASE}${referenceAuteur.key}.json`); // ex. /authors/OL26320A
        if (reponseAuteur.ok) {
          const donneesAuteur = await reponseAuteur.json();
          auteur = donneesAuteur.name || auteur;
        }
      } catch (erreur) {
        // Si le nom de l'auteur ne peut pas être chargé, la fiche reste affichable.
        console.warn("Impossible de charger l'auteur", erreur);
      }
    }
  }

  return {
    key: id,
    titre: donnees.title || 'Titre inconnu',
    auteur,
    annee: donnees.first_publish_date || null,
    couverture: donnees.covers && donnees.covers.length > 0 ? donnees.covers[0] : null,
    description,
    sujets: donnees.subjects ? donnees.subjects.slice(0, 10) : [], // slice ne modifie pas le tableau d'origine
  };
}
