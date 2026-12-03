// src/components/TaskItem.jsx : une ligne de la liste des tâches.
import { formaterDate } from '../services/utils.js';

// Props : tache (objet), onBasculer(id) et onSupprimer(id), fonctions fournies par le parent.
// Le composant ne modifie jamais la tâche : il demande au parent de le faire.
function TaskItem({ tache, onBasculer, onSupprimer }) {
  return (
    <div className="tache">
      <div className="tache-corps">
        <strong className={tache.estTerminee ? 'barre-texte' : ''}>{tache.titre}</strong>
        {/* Rendu conditionnel avec && : la description et la date n'apparaissent que si elles existent */}
        {tache.description && <div className="sousTitre">{tache.description}</div>}
        {tache.echeance && <div className="sousTitre">Échéance : {formaterDate(tache.echeance)}</div>}
      </div>

      <button
        type="button"
        className={tache.estTerminee ? 'badge fait' : 'badge'}
        aria-pressed={tache.estTerminee}
        onClick={() => onBasculer(tache.id)}
      >
        {tache.estTerminee ? 'Terminée' : 'En cours'}
      </button>

      <button type="button" className="bouton-supprimer" onClick={() => onSupprimer(tache.id)}>
        Supprimer
      </button>
    </div>
  );
}

export default TaskItem;
