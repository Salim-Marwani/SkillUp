// src/pages/Revisions.jsx : plan de révisions, c'est-à-dire la liste des tâches (route "/revisions").
// Les tâches viennent du parent ; les modifications passent par les fonctions reçues en props.
import { useState } from 'react';
import TaskForm from '../components/TaskForm.jsx';
import TaskItem from '../components/TaskItem.jsx';

// Props : taches (liste), onAjouter(tache), onBasculer(id), onSupprimer(id).
function Revisions({ taches, onAjouter, onBasculer, onSupprimer }) {
  // Filtre d'affichage : 'toutes', 'encours' ou 'terminees'. C'est un état local à la page.
  const [filtre, setFiltre] = useState('toutes');

  const terminees = taches.filter((tache) => tache.estTerminee).length;
  const enCours = taches.length - terminees;
  const pourcentage = taches.length > 0 ? Math.round((terminees / taches.length) * 100) : 0;

  // Tâches affichées selon le filtre : filter renvoie un nouveau tableau, taches n'est pas modifié.
  const visibles = taches.filter((tache) => {
    if (filtre === 'encours') {
      return !tache.estTerminee;
    }
    if (filtre === 'terminees') {
      return tache.estTerminee;
    }
    return true;
  });

  // Les boutons de filtre sont générés à partir d'une liste (map), avec le nombre de tâches dans chaque libellé.
  const filtresDisponibles = [
    { valeur: 'toutes', libelle: `Toutes (${taches.length})` },
    { valeur: 'encours', libelle: `En cours (${enCours})` },
    { valeur: 'terminees', libelle: `Terminées (${terminees})` },
  ];

  // Message affiché à la place de la liste quand il n'y a rien à montrer.
  let messageVide = '';
  if (taches.length === 0) {
    messageVide = 'Aucune tâche pour le moment. Ajoutez votre première session de révision.';
  } else if (visibles.length === 0) {
    messageVide = 'Aucune tâche ne correspond à ce filtre.';
  }

  return (
    <section>
      <h1>
        Plan de <span className="couleur-sauge">révisions</span>
      </h1>
      <p className="page-titre-intro">
        Organisez vos sessions d'apprentissage et suivez votre avancement. Les tâches sont enregistrées dans ce navigateur.
      </p>

      <div className="bento" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, minWidth: 0 }}>
          <section className="carte jaune">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <h2>Progression</h2>
              <strong className="grand-chiffre" style={{ fontSize: 44 }}>
                {pourcentage} %
              </strong>
            </div>
            <div className="barre">
              <i style={{ width: `${pourcentage}%` }} />
            </div>
            <span className="sousTitre">
              {terminees} tâche(s) terminée(s) sur {taches.length}
            </span>
          </section>

          <section className="carte">
            <div className="filtre-taches">
              {filtresDisponibles.map((option) => (
                <button
                  key={option.valeur}
                  type="button"
                  className={filtre === option.valeur ? 'puce active' : 'puce'}
                  aria-pressed={filtre === option.valeur}
                  onClick={() => setFiltre(option.valeur)}
                >
                  {option.libelle}
                </button>
              ))}
            </div>

            {messageVide ? (
              <p className="sousTitre">{messageVide}</p>
            ) : (
              visibles.map((tache) => (
                // key : l'identifiant de la tâche est unique et ne change pas
                <TaskItem key={tache.id} tache={tache} onBasculer={onBasculer} onSupprimer={onSupprimer} />
              ))
            )}
          </section>
        </div>

        <TaskForm onAjouter={onAjouter} />
      </div>
    </section>
  );
}

export default Revisions;
