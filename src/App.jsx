// src/App.jsx : composant racine de l'application.
// Il possède l'état partagé (favoris, tâches, conversation de l'assistant), le transmet aux pages
// par props et leur donne des fonctions (callbacks) pour demander des changements.
import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ChatPopup from './components/ChatPopup.jsx';
import Accueil from './pages/Accueil.jsx';
import Ressources from './pages/Ressources.jsx';
import DetailRessource from './pages/DetailRessource.jsx';
import Favoris from './pages/Favoris.jsx';
import Revisions from './pages/Revisions.jsx';
import Assistant from './pages/Assistant.jsx';
import NotFound from './pages/NotFound.jsx';
import { lireStockage, ecrireStockage, CLE_FAVORIS, CLE_TACHES, CLE_JOURS } from './services/storage.js';
import { demanderAssistant } from './services/aiService.js';
import { dateDuJour } from './services/utils.js';

// Premier message de l'assistant. Son id 0 le distingue : il n'est pas envoyé à l'API.
const MESSAGE_ACCUEIL = {
  id: 0,
  auteur: 'bot',
  texte: 'Bonjour ! Posez-moi une question sur un concept de cours, par exemple props et state.',
};

function App() {
  // Favoris et tâches sont lus dans localStorage au premier rendu (initialisation paresseuse : fonction passée à useState).
  const [favoris, setFavoris] = useState(() => lireStockage(CLE_FAVORIS, []));
  const [taches, setTaches] = useState(() => lireStockage(CLE_TACHES, []));
  // Jours (AAAA-MM-JJ) où une tâche a été terminée : c'est la base du compteur de série.
  const [joursTermines, setJoursTermines] = useState(() => lireStockage(CLE_JOURS, []));

  // État de la conversation avec l'assistant (partagé entre la fenêtre flottante et la page /assistant).
  const [messages, setMessages] = useState([MESSAGE_ACCUEIL]);
  const [enAttente, setEnAttente] = useState(false);
  const [erreurChat, setErreurChat] = useState('');
  const [chatOuvert, setChatOuvert] = useState(false);

  // Effets secondaires : sauvegarde automatique dans localStorage.
  // Le tableau de dépendances [favoris] : l'effet ne se relance que lorsque favoris change.
  useEffect(() => {
    ecrireStockage(CLE_FAVORIS, favoris);
  }, [favoris]);

  useEffect(() => {
    ecrireStockage(CLE_TACHES, taches);
  }, [taches]);

  useEffect(() => {
    ecrireStockage(CLE_JOURS, joursTermines);
  }, [joursTermines]);

  // Ajoute le livre aux favoris, ou le retire s'il y est déjà : un même livre ne peut pas être présent deux fois.
  function basculerFavori(livre) {
    // Forme fonctionnelle : la valeur précédente est reçue en argument, et on renvoie un NOUVEAU tableau.
    setFavoris((actuels) => {
      const dejaPresent = actuels.some((favori) => favori.key === livre.key);
      if (dejaPresent) {
        return actuels.filter((favori) => favori.key !== livre.key);
      }
      return [...actuels, livre]; // spread : on garde les anciens éléments et on ajoute le nouveau
    });
  }

  // Retire un favori à partir de sa clé.
  function retirerFavori(cle) {
    setFavoris((actuels) => actuels.filter((favori) => favori.key !== cle));
  }

  // Ajoute une tâche de révision (l'identifiant vient de Date.now(), il est unique et stable).
  function ajouterTache({ titre, description, echeance }) {
    const nouvelle = { id: Date.now(), titre, description, echeance, estTerminee: false };
    setTaches((actuelles) => [...actuelles, nouvelle]);
  }

  // Inverse l'état terminé d'une tâche sans modifier l'objet d'origine : on crée une copie avec {...t}.
  function basculerTache(id) {
    // Quand une tâche passe à "terminée", le jour d'aujourd'hui compte pour la série.
    const tache = taches.find((t) => t.id === id);
    if (tache && !tache.estTerminee) {
      enregistrerJourTermine(dateDuJour());
    }
    setTaches((actuelles) =>
      actuelles.map((tache) => (tache.id === id ? { ...tache, estTerminee: !tache.estTerminee } : tache))
    );
  }

  // Ajoute un jour à la liste des jours terminés, sans doublon : includes évite d'ajouter deux fois le même jour.
  // Un jour reste dans la liste même si la tâche est remise en cours (choix simple, limite connue).
  function enregistrerJourTermine(jour) {
    setJoursTermines((actuels) => (actuels.includes(jour) ? actuels : [...actuels, jour]));
  }

  // Supprime une tâche : filter renvoie un nouveau tableau sans l'élément ciblé.
  function supprimerTache(id) {
    setTaches((actuelles) => actuelles.filter((tache) => tache.id !== id));
  }

  // Envoie la question de l'utilisateur à l'assistant et ajoute sa réponse à la conversation.
  // async/await : on attend la réponse de l'API sans bloquer l'interface.
  async function envoyerQuestion(texte) {
    const question = { id: Date.now(), auteur: 'me', texte };
    const conversation = [...messages, question];
    setMessages(conversation);
    setEnAttente(true);
    setErreurChat('');

    try {
      // Conversion au format attendu par l'API : "me" devient "user", "bot" devient "assistant".
      // slice(-10) : on n'envoie que les 10 derniers messages, pour limiter la taille de chaque requête
      // et ne pas dépasser si vite la limite de l'API.
      const historique = conversation
        .filter((message) => message.id !== 0)
        .map((message) => ({
          role: message.auteur === 'me' ? 'user' : 'assistant',
          content: message.texte,
        }))
        .slice(-10);
      const reponse = await demanderAssistant(historique);
      setMessages((actuels) => [...actuels, { id: Date.now() + 1, auteur: 'bot', texte: reponse }]);
    } catch (erreur) {
      console.error(erreur);
      if (erreur.message === 'CLE_MANQUANTE') {
        setErreurChat('Clé absente : créez le fichier .env.local avec VITE_AI_API_KEY (voir README.txt).');
      } else if (erreur.message === 'CLE_INVALIDE') {
        setErreurChat('Clé refusée par le service. Vérifiez VITE_AI_API_KEY dans .env.local.');
      } else if (erreur.message === 'LIMITE_ATTEINTE') {
        setErreurChat('Trop de demandes pour le moment. Patientez une minute puis réessayez.');
      } else {
        setErreurChat("L'assistant ne répond pas pour le moment. Réessayez plus tard.");
      }
    } finally {
      // finally s'exécute dans tous les cas, succès ou erreur.
      setEnAttente(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>
        {/* Routes : chaque chemin affiche une page différente sans recharger le navigateur. */}
        <Routes>
          <Route
            path="/"
            element={
              <Accueil
                favoris={favoris}
                taches={taches}
                joursTermines={joursTermines}
                onOuvrirChat={() => setChatOuvert(true)}
              />
            }
          />
          <Route path="/ressources" element={<Ressources favoris={favoris} onBasculerFavori={basculerFavori} />} />
          <Route
            path="/ressources/:id"
            element={<DetailRessource favoris={favoris} onBasculerFavori={basculerFavori} />}
          />
          <Route path="/favoris" element={<Favoris favoris={favoris} onRetirer={retirerFavori} />} />
          <Route
            path="/revisions"
            element={
              <Revisions taches={taches} onAjouter={ajouterTache} onBasculer={basculerTache} onSupprimer={supprimerTache} />
            }
          />
          <Route
            path="/assistant"
            element={
              <Assistant messages={messages} enAttente={enAttente} erreur={erreurChat} onEnvoyer={envoyerQuestion} />
            }
          />
          {/* Chemin inconnu : page 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* La fenêtre de chat est présente sur toutes les pages. */}
      <ChatPopup
        ouvert={chatOuvert}
        onBasculer={() => setChatOuvert((ouvert) => !ouvert)}
        messages={messages}
        enAttente={enAttente}
        erreur={erreurChat}
        onEnvoyer={envoyerQuestion}
      />
    </>
  );
}

export default App;
