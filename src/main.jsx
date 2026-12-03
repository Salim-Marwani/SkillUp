// src/main.jsx : point d'entrée de l'application React.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles/global.css';

// createRoot attache React à l'élément <div id="root"> de index.html.
// render() affiche le composant racine <App />.
createRoot(document.getElementById('root')).render(
  // StrictMode : aide à repérer les effets secondaires et les mauvaises pratiques en développement.
  <StrictMode>
    {/* BrowserRouter permet de changer de page sans recharger le navigateur. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
