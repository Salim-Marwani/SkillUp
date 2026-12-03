// src/pages/NotFound.jsx : page affichée pour une adresse qui n'existe pas (route "*").
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <section className="vide" style={{ marginTop: 40 }}>
      <h1>Page introuvable</h1>
      <p>Cette adresse n'existe pas dans SkillUp.</p>
      <Link className="bouton" to="/">
        Retour à l'accueil
      </Link>
    </section>
  );
}

export default NotFound;
