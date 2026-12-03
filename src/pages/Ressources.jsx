// src/pages/Ressources.jsx : recherche dans Open Library (route "/ressources").
// Gère les filtres, la pagination et les états : chargement, erreur réseau, aucun résultat.
import { useState, useEffect } from 'react';
import FilterPanel from '../components/FilterPanel.jsx';
import ResourceCard from '../components/ResourceCard.jsx';
import { rechercherLivres, rechercheRenseignee, TAILLE_PAGE } from '../services/openLibrary.js';

// Réglages de départ : même point de départ que la maquette (recherche "javascript" en informatique).
const FILTRES_PAR_DEFAUT = {
  motCle: 'javascript',
  sujet: 'computer_science',
  acces: '',
  annee: '',
  langue: '',
  tri: '',
  page: 1,
};

// Props : favoris (liste du parent) et onBasculerFavori (fonction du parent).
function Ressources({ favoris, onBasculerFavori }) {
  // Texte tapé dans la barre de recherche : il n'est appliqué qu'à l'envoi du formulaire.
  const [saisie, setSaisie] = useState(FILTRES_PAR_DEFAUT.motCle);
  // Filtres appliqués : chaque changement relance la recherche (voir l'effet ci-dessous).
  const [filtres, setFiltres] = useState(FILTRES_PAR_DEFAUT);
  const [livres, setLivres] = useState([]);
  const [total, setTotal] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  // Compteur d'essais : incrémenté par le bouton "Réessayer" pour relancer l'effet.
  const [tentative, setTentative] = useState(0);

  // Effet secondaire : appel réseau à chaque changement de filtres ou de tentative.
  // Tableau de dépendances : [filtres, tentative].
  useEffect(() => {
    // actif passe à false si l'effet est nettoyé avant la fin de la requête (une réponse périmée est ignorée).
    let actif = true;

    async function chercher() {
      setErreur('');
      // Aucun critère (barre vide et "Tous" sans autre filtre) : pas d'appel réseau, on attend une saisie.
      if (!rechercheRenseignee(filtres)) {
        setLivres([]);
        setTotal(0);
        setChargement(false);
        return;
      }
      setChargement(true);
      try {
        const donnees = await rechercherLivres(filtres);
        if (actif) {
          setLivres(donnees.docs);
          setTotal(donnees.numFound);
        }
      } catch (erreurRequete) {
        console.error(erreurRequete);
        if (actif) {
          setErreur('Impossible de contacter Open Library. Vérifiez votre connexion puis réessayez.');
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chercher();

    // Fonction de nettoyage : exécutée avant le prochain lancement de l'effet.
    return () => {
      actif = false;
    };
  }, [filtres, tentative]);

  // Changement d'un filtre : on crée un NOUVEL objet avec le spread, puis on revient à la page 1.
  // [nom] est une clé calculée : elle prend la valeur contenue dans la variable nom.
  function changerFiltre(nom, valeur) {
    setFiltres({ ...filtres, [nom]: valeur, page: 1 });
  }

  // Envoi de la barre de recherche : on empêche le rechargement de la page.
  function soumettreRecherche(evenement) {
    evenement.preventDefault();
    setFiltres({ ...filtres, motCle: saisie.trim(), page: 1 });
  }

  function reinitialiserFiltres() {
    setFiltres({ ...FILTRES_PAR_DEFAUT, motCle: filtres.motCle });
  }

  function changerPage(nouvellePage) {
    setFiltres({ ...filtres, page: nouvellePage });
  }

  // Nombre de filtres différents de leur valeur vide (affiché dans le compteur).
  const nbFiltres = [filtres.sujet, filtres.acces, filtres.annee, filtres.langue, filtres.tri].filter(
    (valeur) => valeur !== ''
  ).length;
  const nbPages = Math.max(1, Math.ceil(total / TAILLE_PAGE));
  // Vrai quand aucun critère n'est saisi : on affiche une consigne au lieu de "Aucun résultat".
  const pasDeCritere = !rechercheRenseignee(filtres);

  return (
    <section>
      <h1>
        Ressources <span className="couleur-jaune">pédagogiques</span>
      </h1>
      <p className="page-titre-intro">
        Recherchez des livres et supports d'étude dans le catalogue Open Library.
      </p>

      <form className="barre-recherche" onSubmit={soumettreRecherche}>
        <input
          className="champ-recherche"
          type="search"
          value={saisie}
          onChange={(evenement) => setSaisie(evenement.target.value)}
          aria-label="Rechercher"
          placeholder="Rechercher un titre, un auteur ou un sujet"
        />
        <button className="bouton" type="submit">
          Rechercher
        </button>
      </form>

      <div className="mise-en-page-ressources">
        <FilterPanel filtres={filtres} onChanger={changerFiltre} onReinitialiser={reinitialiserFiltres} />

        <div className="resultats">
          <p className="compteur">
            {chargement
              ? 'Recherche en cours…'
              : pasDeCritere
                ? 'Aucune recherche en cours'
                : `${total.toLocaleString('fr-FR')} résultats · ${nbFiltres} filtre(s) appliqué(s)`}
          </p>

          {/* Erreur réseau : bandeau avec un bouton pour relancer la recherche */}
          {erreur && (
            <div className="bandeau-erreur" role="alert">
              <span>{erreur}</span>
              <button className="bouton-petit" type="button" onClick={() => setTentative((n) => n + 1)}>
                Réessayer
              </button>
            </div>
          )}

          {/* Chargement : six blocs gris à la place des cartes */}
          {chargement && (
            <div className="grille">
              {Array.from({ length: 6 }, (_, position) => (
                <div key={position} className="squelette" aria-hidden="true" />
              ))}
            </div>
          )}

          {/* Aucun résultat (et pas d'erreur) */}
          {/* Pas de critère : consigne pour démarrer une recherche */}
          {!chargement && !erreur && pasDeCritere && (
            <div className="vide">
              <h2>Saisissez un mot-clé</h2>
              <p>Tapez un titre, un auteur ou un sujet, ou choisissez un sujet dans les filtres.</p>
            </div>
          )}

          {/* Aucun résultat (critères saisis, pas d'erreur) */}
          {!chargement && !erreur && !pasDeCritere && livres.length === 0 && (
            <div className="vide">
              <h2>Aucun résultat</h2>
              <p>Essayez un autre mot-clé ou retirez quelques filtres.</p>
              <button className="bouton" type="button" onClick={reinitialiserFiltres}>
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {/* Résultats : une carte par livre, clé stable = identifiant Open Library */}
          {!chargement && livres.length > 0 && (
            <div className="grille">
              {livres.map((livre, index) => (
                <ResourceCard
                  key={livre.key}
                  livre={livre}
                  index={index}
                  estFavori={favoris.some((favori) => favori.key === livre.key)}
                  onBasculerFavori={onBasculerFavori}
                />
              ))}
            </div>
          )}

          {!chargement && !erreur && livres.length > 0 && (
            <nav className="pagination" aria-label="Pagination des résultats">
              <button
                className="bouton-petit"
                type="button"
                disabled={filtres.page <= 1}
                onClick={() => changerPage(filtres.page - 1)}
              >
                ← Précédent
              </button>
              <span>
                Page {filtres.page} sur {nbPages}
              </span>
              <button
                className="bouton-petit"
                type="button"
                disabled={filtres.page >= nbPages}
                onClick={() => changerPage(filtres.page + 1)}
              >
                Suivant →
              </button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}

export default Ressources;
