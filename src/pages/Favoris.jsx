// src/pages/Favoris.jsx : liste des favoris enregistrés (route "/favoris").
import { Link } from 'react-router-dom';
import { COULEURS_CARTES, initiales } from '../services/utils.js';

// Props : favoris (liste du parent) et onRetirer(cle) (fonction du parent qui supprime un favori).
function Favoris({ favoris, onRetirer }) {
  return (
    <section>
      <h1>
        Mes <span className="couleur-jaune">favoris</span>
      </h1>

      {/* Rendu conditionnel : état vide ou liste */}
      {favoris.length === 0 ? (
        <div className="vide">
          <h2>Votre liste est vide</h2>
          <p>Ajoutez une ressource depuis la page Ressources.</p>
          <Link className="bouton" to="/ressources">
            Chercher des ressources
          </Link>
        </div>
      ) : (
        favoris.map((livre, index) => (
          <article key={livre.key} className={`ligne-favori ${COULEURS_CARTES[index % COULEURS_CARTES.length]}`}>
            <div className="miniature" aria-hidden="true">
              {initiales(livre.titre)}
            </div>
            <div className="infos">
              <h2 style={{ fontSize: 20 }}>{livre.titre}</h2>
              <div className="sousTitre">
                {livre.auteur}
                {livre.annee ? ` · ${livre.annee}` : ''}
              </div>
            </div>
            <span className="etiquette">{livre.sujet}</span>
            <Link className="plus" to={`/ressources/${livre.key}`}>
              Voir le détail
            </Link>
            <button className="bouton-retirer" type="button" onClick={() => onRetirer(livre.key)}>
              Retirer
            </button>
          </article>
        ))
      )}
    </section>
  );
}

export default Favoris;
