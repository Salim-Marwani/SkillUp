// src/components/Navbar.jsx : barre de navigation présente sur toutes les pages.
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';

function Navbar() {
  // NavLink accepte une fonction : elle reçoit isActive et renvoie la classe à appliquer.
  const classeLien = ({ isActive }) => (isActive ? 'lien actif' : 'lien');

  return (
    <header className="haut">
      <Link to="/" className="marque" aria-label="Retour à l'accueil SkillUp">
        <Logo />
      </Link>
      <nav className="menu" aria-label="Navigation principale">
        {/* end : le lien "Accueil" n'est actif que sur la page "/" exactement */}
        <NavLink to="/" end className={classeLien}>
          Accueil
        </NavLink>
        <NavLink to="/ressources" className={classeLien}>
          Ressources
        </NavLink>
        <NavLink to="/favoris" className={classeLien}>
          Favoris
        </NavLink>
        <NavLink to="/revisions" className={classeLien}>
          Révisions
        </NavLink>
        <NavLink to="/ressources" className="bouton-cta">
          Trouver des ressources
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
