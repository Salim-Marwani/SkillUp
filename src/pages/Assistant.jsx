// src/pages/Assistant.jsx : version pleine page de l'assistant (route "/assistant").
// Elle partage la conversation de la fenêtre flottante, reçue du parent par props.
import ChatPanel from '../components/ChatPanel.jsx';

function Assistant({ messages, enAttente, erreur, onEnvoyer }) {
  return (
    <section>
      <h1>
        Assistant <span className="couleur-jaune">pédagogique</span>
      </h1>
      <p className="page-titre-intro">
        Posez vos questions sur le cours. La même conversation est disponible dans la fenêtre flottante.
      </p>

      <div className="chat-plein">
        <header className="chat-head">
          <span>Assistant SkillUp</span>
        </header>
        <ChatPanel messages={messages} enAttente={enAttente} erreur={erreur} onEnvoyer={onEnvoyer} />
      </div>
    </section>
  );
}

export default Assistant;
