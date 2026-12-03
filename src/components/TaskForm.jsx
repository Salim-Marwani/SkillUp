// src/components/TaskForm.jsx : formulaire contrôlé d'ajout d'une tâche de révision, avec validation.
import { useState } from 'react';
import { dateDuJour } from '../services/utils.js'; // date du jour, partagée avec le calcul de la série

// Longueur maximale du titre, en caractères.
const TITRE_MAX = 100;

// Prop : onAjouter(tache), fonction fournie par le parent (Revisions.jsx -> App.jsx).
function TaskForm({ onAjouter }) {
  // Chaque champ est relié à son état : value={...} et onChange mettent les deux à jour (composant contrôlé).
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [echeance, setEcheance] = useState('');
  // Objet des messages d'erreur, par nom de champ. Un objet vide signifie : aucune erreur.
  const [erreurs, setErreurs] = useState({});

  // Vérifie les règles métier et renvoie un objet d'erreurs.
  function valider() {
    const nouvellesErreurs = {};
    const titreNettoye = titre.trim();
    if (titreNettoye === '') {
      nouvellesErreurs.titre = 'Le titre est obligatoire.';
    } else if (titreNettoye.length < 3) {
      nouvellesErreurs.titre = 'Le titre doit contenir au moins 3 caractères.';
    } else if (titreNettoye.length > TITRE_MAX) {
      nouvellesErreurs.titre = `Le titre ne doit pas dépasser ${TITRE_MAX} caractères.`;
    }
    // La date limite est facultative. Si elle est renseignée, elle ne doit pas être antérieure à aujourd'hui.
    if (echeance !== '' && echeance < dateDuJour()) {
      nouvellesErreurs.echeance = 'La date limite ne peut pas être dans le passé.';
    }
    return nouvellesErreurs;
  }

  // Soumission : on empêche le rechargement de la page, on valide, puis on transmet les données au parent.
  function handleSubmit(evenement) {
    evenement.preventDefault();
    const trouvees = valider();
    setErreurs(trouvees);
    if (Object.keys(trouvees).length > 0) {
      return; // au moins une erreur : on ne transmet rien
    }
    onAjouter({ titre: titre.trim(), description: description.trim(), echeance });
    // Réinitialisation du formulaire après un ajout réussi.
    setTitre('');
    setDescription('');
    setEcheance('');
    setErreurs({});
  }

  // Bouton de réinitialisation : type="button" pour ne pas soumettre le formulaire.
  function reinitialiser() {
    setTitre('');
    setDescription('');
    setEcheance('');
    setErreurs({});
  }

  return (
    // noValidate : on désactive la validation native du navigateur pour afficher nos propres messages
    <form className="carte" onSubmit={handleSubmit} noValidate>
      <h2>Ajouter une tâche</h2>

      <label className="libelle" htmlFor="tache-titre">
        Titre *
      </label>
      <input
        id="tache-titre"
        className={erreurs.titre ? 'champ erreur' : 'champ'}
        type="text"
        value={titre}
        onChange={(evenement) => setTitre(evenement.target.value)}
        placeholder="Ex. Revoir les formulaires contrôlés"
        aria-invalid={Boolean(erreurs.titre)}
        aria-describedby={erreurs.titre ? 'erreur-titre' : undefined}
      />
      {/* Rendu conditionnel : le message n'apparaît que s'il existe */}
      {erreurs.titre && (
        <div id="erreur-titre" className="message-erreur">
          {erreurs.titre}
        </div>
      )}

      <label className="libelle" htmlFor="tache-description">
        Description (facultative)
      </label>
      <textarea
        id="tache-description"
        className="champ"
        rows="3"
        value={description}
        onChange={(evenement) => setDescription(evenement.target.value)}
        placeholder="Détails de la session"
      />

      <label className="libelle" htmlFor="tache-echeance">
        Date limite
      </label>
      <input
        id="tache-echeance"
        className={erreurs.echeance ? 'champ erreur' : 'champ'}
        type="date"
        min={dateDuJour()} // indication pour le calendrier : les dates passées sont grisées
        value={echeance}
        onChange={(evenement) => setEcheance(evenement.target.value)}
        aria-invalid={Boolean(erreurs.echeance)}
        aria-describedby={erreurs.echeance ? 'erreur-echeance' : undefined}
      />
      {erreurs.echeance && (
        <div id="erreur-echeance" className="message-erreur">
          {erreurs.echeance}
        </div>
      )}

      <div className="ligne">
        <button className="bouton" type="submit">
          Ajouter la tâche
        </button>
        <button className="bouton-petit" type="button" onClick={reinitialiser}>
          Réinitialiser
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
