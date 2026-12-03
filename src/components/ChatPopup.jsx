// src/components/ChatPopup.jsx : bouton flottant "Assistant IA" et fenêtre de chat, présents sur toutes les pages.
import ChatPanel from './ChatPanel.jsx';

// Props reçues du parent (App.jsx) : l'état vient du parent, ce composant ne fait qu'afficher et transmettre.
function ChatPopup({ ouvert, onBasculer, messages, enAttente, erreur, onEnvoyer }) {
  return (
    <>
      {/* Bouton permanent en bas à droite ; aria-expanded indique si la fenêtre est ouverte */}
      <button className="chat-fab" type="button" onClick={onBasculer} aria-expanded={ouvert}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="#30292F" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        Assistant IA
      </button>

      {/* Rendu conditionnel avec && : la fenêtre n'existe dans le DOM que si ouvert vaut true */}
      {ouvert && (
        <section className="chat-panel" role="dialog" aria-label="Assistant pédagogique">
          <header className="chat-head">
            <span>Assistant SkillUp</span>
            <button className="chat-x" type="button" aria-label="Fermer l'assistant" onClick={onBasculer}>
              ×
            </button>
          </header>
          <ChatPanel messages={messages} enAttente={enAttente} erreur={erreur} onEnvoyer={onEnvoyer} />
        </section>
      )}
    </>
  );
}

export default ChatPopup;
