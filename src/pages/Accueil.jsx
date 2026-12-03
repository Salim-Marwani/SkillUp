// src/pages/Accueil.jsx : page d'accueil (route "/"). Elle affiche des indicateurs calculés à partir des props.
import { Link } from 'react-router-dom';
import { formaterDate, calculerSerie, dateDuJour } from '../services/utils.js';

// Exemples de sujets à réviser (liste fixe, affichée sous forme d'étiquettes).
const SUJETS_REVISION = ['Props', 'State', 'useEffect', 'localStorage', 'Hooks', 'React Router', 'Formulaires', 'fetch()'];

// Props : favoris et taches (données du parent), joursTermines (jours où une tâche a été terminée),
// onOuvrirChat (fonction pour ouvrir l'assistant).
function Accueil({ favoris, taches, joursTermines, onOuvrirChat }) {
  // Valeurs dérivées : elles se recalculent à chaque rendu à partir des props, pas besoin de state.
  // Série de jours consécutifs, calculée à partir de la date du jour.
  const serie = calculerSerie(joursTermines, dateDuJour());
  const terminees = taches.filter((tache) => tache.estTerminee).length;
  const enCours = taches.length - terminees;
  const pourcentage = taches.length > 0 ? Math.round((terminees / taches.length) * 100) : 0;

  // Prochaine échéance : filter crée déjà un nouveau tableau, donc le tri ne modifie pas taches.
  const prochaine = taches
    .filter((tache) => !tache.estTerminee && tache.echeance !== '')
    .sort((a, b) => a.echeance.localeCompare(b.echeance))[0];

  // Les trois dernières ressources ajoutées, de la plus récente à la plus ancienne (slice crée une copie).
  const dernieresRessources = favoris.slice(-3).reverse();

  // Vrai tant que l'utilisateur n'a encore rien enregistré.
  const nouvelUtilisateur = favoris.length === 0 && taches.length === 0;

  return (
    <section>
      <div className="hero">
        <h1>
          Apprenez <span className="pastille violet">React</span>{' '}
          <span className="pastille sauge">
            <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2 C13 9 15 11 22 12 C15 13 13 15 12 22 C11 15 9 13 2 12 C9 11 11 9 12 2Z" fill="#30292F" />
            </svg>
          </span>
          <br />
          à votre <span className="pastille jaune">rythme</span>
        </h1>
        <p className="page-titre-intro" style={{ maxWidth: 620 }}>
          Ressources pédagogiques, favoris et plan de révisions au même endroit. Posez vos questions à l'assistant quand
          un concept résiste.
        </p>
        <div className="ligne" style={{ marginTop: 28 }}>
          <Link className="bouton" to="/ressources">
            Explorer les ressources
          </Link>
          {/* Le bouton ouvre la fenêtre de chat : la fonction vient du parent (App.jsx) */}
          <button className="bouton fantome" type="button" onClick={onOuvrirChat}>
            Poser une question
          </button>
        </div>

        {/* Série de jours : une tâche terminée par jour, sans interruption. La flamme est décorative. */}
        <p className="serie">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.8 1 2.8 2 3.3C11 8 11 5 12 2z"
              fill="currentColor"
            />
          </svg>
          {serie > 0
            ? `Série : ${serie} jour${serie > 1 ? 's' : ''} de suite`
            : "Termine une tâche aujourd'hui pour lancer ta série."}
        </p>
      </div>

      {/* Rendu conditionnel : message d'accueil seulement pour un nouvel utilisateur */}
      {nouvelUtilisateur && (
        <div className="carte contour" style={{ marginTop: 40 }}>
          <h2>Bienvenue sur SkillUp</h2>
          <p>
            Pour commencer : cherchez une ressource dans le catalogue, puis ajoutez-la à vos favoris ou créez une tâche de
            révision.
          </p>
          <div className="ligne">
            <Link className="bouton" to="/ressources">
              Chercher une ressource
            </Link>
            <Link className="bouton fantome" to="/revisions">
              Créer une tâche
            </Link>
          </div>
        </div>
      )}

      <div className="grille-4" style={{ marginTop: 48 }}>
        <div className="carte sauge">
          <span className="sousTitre">Favoris</span>
          <span className="grand-chiffre">{favoris.length}</span>
        </div>
        <div className="carte violet">
          <span className="sousTitre">Tâches en cours</span>
          <span className="grand-chiffre">{enCours}</span>
        </div>
        <div className="carte">
          <span className="sousTitre">Tâches terminées</span>
          <span className="grand-chiffre">
            {terminees} / {taches.length}
          </span>
          <div className="barre">
            <i style={{ width: `${pourcentage}%` }} />
          </div>
        </div>
        <div className="carte jaune">
          <span className="sousTitre">Prochaine échéance</span>
          {prochaine ? (
            <>
              <h2 style={{ fontSize: 20 }}>{prochaine.titre}</h2>
              <span className="sousTitre">{formaterDate(prochaine.echeance)}</span>
            </>
          ) : (
            <h2 style={{ fontSize: 20 }}>Aucune</h2>
          )}
        </div>
      </div>

      <div className="bento">
        <section className="carte contour">
          <h2>Sujets à réviser</h2>
          <div className="ligne" style={{ marginTop: 6 }}>
            {SUJETS_REVISION.map((sujet) => (
              <span key={sujet} className="etiquette">
                {sujet}
              </span>
            ))}
          </div>
        </section>

        <section className="carte">
          <h2>Dernières ressources</h2>
          {dernieresRessources.length === 0 ? (
            <p className="sousTitre">Aucun favori pour l'instant.</p>
          ) : (
            <div className="liste-simple">
              {dernieresRessources.map((livre) => (
                <div key={livre.key}>
                  <strong>{livre.titre}</strong>
                  <div className="sousTitre">{livre.auteur}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

export default Accueil;
