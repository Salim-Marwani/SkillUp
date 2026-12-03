// src/components/ResourceCard.jsx : carte d'un livre dans la liste des résultats.
import { Link } from 'react-router-dom';
import { COULEURS_CARTES, initiales } from '../services/utils.js';

// Props : livre (objet simple issu de openLibrary.js), index (pour la couleur), estFavori (booléen),
// onBasculerFavori (fonction fournie par le parent).
function ResourceCard({ livre, index, estFavori, onBasculerFavori }) {
  // Couleur en alternance : 4 couleurs qui se répètent.
  const couleur = COULEURS_CARTES[index % COULEURS_CARTES.length];

  return (
    <article className={`carte ${couleur}`}>
      <div className="couverture" aria-hidden="true">
        {/* Rendu conditionnel avec un opérateur ternaire : image si elle existe, sinon initiales */}
        {livre.couverture ? (
          <img src={`https://covers.openlibrary.org/b/id/${livre.couverture}-M.jpg`} alt="" />
        ) : (
          <span>{initiales(livre.titre)}</span>
        )}
      </div>
      <span className="etiquette">{livre.sujet}</span>
      <h2>{livre.titre}</h2>
      <span className="sousTitre">
        {livre.auteur}
        {livre.annee ? ` · ${livre.annee}` : ''}
      </span>
      <div className="ligne" style={{ marginTop: 'auto' }}>
        {/* Le gestionnaire reçoit une fonction (pas un appel) : la fonction s'exécute au clic */}
        <button
          className="bouton-favori"
          type="button"
          aria-pressed={estFavori}
          onClick={() => onBasculerFavori(livre)}
        >
          {estFavori ? '★ Dans les favoris' : '♡ Favoris'}
        </button>
        <Link className="plus" to={`/ressources/${livre.key}`}>
          Voir le détail
        </Link>
      </div>
    </article>
  );
}

export default ResourceCard;
