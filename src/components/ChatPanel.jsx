// src/components/ChatPanel.jsx : contenu d'une conversation avec l'assistant.
// Utilisé par la fenêtre flottante (ChatPopup) et par la page /assistant. Les messages arrivent par props.
import { useState, useEffect, useRef } from 'react';
import ReponseFormatee from './ReponseFormatee.jsx'; // met en forme les réponses de l'assistant

function ChatPanel({ messages, enAttente, erreur, onEnvoyer }) {
  // Le texte saisi appartient à ce composant : c'est un état local (useState).
  const [saisie, setSaisie] = useState('');
  // useRef donne accès à l'élément HTML de la zone de messages (pour la faire défiler).
  const zoneRef = useRef(null);

  // Quand un message arrive ou que l'assistant commence à répondre, on descend tout en bas.
  useEffect(() => {
    if (zoneRef.current) {
      zoneRef.current.scrollTop = zoneRef.current.scrollHeight;
    }
  }, [messages, enAttente]);

  // Envoi du formulaire : on empêche le rechargement de la page avec preventDefault.
  function handleSubmit(evenement) {
    evenement.preventDefault();
    const texte = saisie.trim();
    if (texte === '' || enAttente) {
      return; // rien à envoyer, ou une réponse est déjà en cours
    }
    onEnvoyer(texte); // callback reçu du parent : App.jsx envoie la question à l'API
    setSaisie(''); // on vide le champ (formulaire contrôlé)
  }

  return (
    <>
      {/* aria-live : les lecteurs d'écran annoncent les nouveaux messages */}
      <div className="chat-corps" ref={zoneRef} aria-live="polite">
        {messages.map((message) => (
          // key : identifiant unique et stable de chaque message
          <div key={message.id} className={message.auteur === 'bot' ? 'msg bot' : 'msg me'}>
            {/* Réponses de l'assistant : mise en forme (gras, code, listes). Les messages de l'étudiant restent en texte brut. */}
            {message.auteur === 'bot' ? <ReponseFormatee texte={message.texte} /> : message.texte}
          </div>
        ))}
        {enAttente && <div className="msg bot">Réflexion en cours…</div>}
        {erreur && (
          <div className="msg erreur" role="alert">
            {erreur}
          </div>
        )}
      </div>

      <form className="chat-pied" onSubmit={handleSubmit}>
        <input
          className="chat-champ"
          type="text"
          value={saisie}
          onChange={(evenement) => setSaisie(evenement.target.value)}
          aria-label="Votre question"
          placeholder="Posez votre question…"
        />
        <button className="chat-envoi" type="submit" disabled={enAttente}>
          Envoyer
        </button>
      </form>
    </>
  );
}

export default ChatPanel;
