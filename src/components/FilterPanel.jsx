// src/components/FilterPanel.jsx : panneau des filtres de la page Ressources.
// Il ne contient pas de données : il affiche les filtres reçus et signale chaque changement au parent.
import { SUJETS, ACCES, ANNEES, LANGUES, TRIS } from '../services/openLibrary.js';

// Props : filtres (objet d'état du parent), onChanger(nom, valeur) et onReinitialiser (callbacks).
function FilterPanel({ filtres, onChanger, onReinitialiser }) {
  // Cliquer sur la langue déjà choisie la désactive : on renvoie alors une valeur vide.
  function basculerLangue(code) {
    onChanger('langue', filtres.langue === code ? '' : code);
  }

  return (
    <aside className="carte filtres" aria-label="Filtres de recherche">
      <h2>Filtres</h2>

      <div>
        <span className="libelle">Sujet</span>
        <div className="filtres-groupe">
          {SUJETS.map((sujet) => (
            <button
              key={sujet.libelle}
              type="button"
              className={filtres.sujet === sujet.cle ? 'puce active' : 'puce'}
              aria-pressed={filtres.sujet === sujet.cle}
              onClick={() => onChanger('sujet', sujet.cle)}
            >
              {sujet.libelle}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="libelle">Accès en ligne</span>
        {/* Boutons radio : un seul choix possible, la propriété checked suit l'état */}
        {ACCES.map((acces) => (
          <label key={acces.libelle} className="libelle-ligne">
            <input
              type="radio"
              name="acces"
              value={acces.valeur}
              checked={filtres.acces === acces.valeur}
              onChange={(evenement) => onChanger('acces', evenement.target.value)}
            />
            {acces.libelle}
          </label>
        ))}
      </div>

      <div>
        <label className="libelle" htmlFor="filtre-annee">
          Année de publication
        </label>
        {/* Liste déroulante contrôlée : value vient de l'état, onChange met à jour l'état du parent */}
        <select
          id="filtre-annee"
          className="champ"
          value={filtres.annee}
          onChange={(evenement) => onChanger('annee', evenement.target.value)}
        >
          {ANNEES.map((annee) => (
            <option key={annee.libelle} value={annee.valeur}>
              {annee.libelle}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="libelle">Langue</span>
        <div className="filtres-groupe">
          {LANGUES.map((langue) => (
            <button
              key={langue.libelle}
              type="button"
              className={filtres.langue === langue.code ? 'puce active' : 'puce'}
              aria-pressed={filtres.langue === langue.code}
              onClick={() => basculerLangue(langue.code)}
            >
              {langue.libelle}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="libelle" htmlFor="filtre-tri">
          Trier par
        </label>
        <select
          id="filtre-tri"
          className="champ"
          value={filtres.tri}
          onChange={(evenement) => onChanger('tri', evenement.target.value)}
        >
          {TRIS.map((tri) => (
            <option key={tri.libelle} value={tri.valeur}>
              {tri.libelle}
            </option>
          ))}
        </select>
      </div>

      <button className="bouton-petit" type="button" onClick={onReinitialiser}>
        Réinitialiser les filtres
      </button>
    </aside>
  );
}

export default FilterPanel;
