// src/pages/DetailRessource.jsx : fiche détaillée d'un livre (route "/ressources/:id").
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { chargerOeuvre } from '../services/openLibrary.js';
import { initiales } from '../services/utils.js';

// Props : favoris (liste du parent) et onBasculerFavori (fonction du parent).
function DetailRessource({ favoris, onBasculerFavori }) {
  // useParams lit le segment dynamique ":id" de l'adresse, par exemple "OL45883W".
  const { id } = useParams();

  const [oeuvre, setOeuvre] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [introuvable, setIntrouvable] = useState(false);
  // Compteur d'essais : incrémenté par le bouton "Réessayer" pour relancer le chargement.
  const [tentative, setTentative] = useState(0);

  // Recharge la fiche chaque fois que l'identifiant de l'adresse change, ou quand on clique sur "Réessayer".
  useEffect(() => {
    let actif = true; // ignore une réponse arrivée après un changement de page

    async function charger() {
      setChargement(true);
      setErreur('');
      setIntrouvable(false);
      setOeuvre(null);
      try {
        const donnees = await chargerOeuvre(id);
        if (actif) {
          if (donnees === null) {
            setIntrouvable(true); // 404 : identifiant inconnu
          } else {
            setOeuvre(donnees);
          }
        }
      } catch (erreurRequete) {
        console.error(erreurRequete);
        if (actif) {
          setErreur('Impossible de charger cette ressource. Vérifiez votre connexion.');
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    charger();

    return () => {
      actif = false;
    };
  }, [id, tentative]);

  // Les return anticipés ci-dessous sont placés après tous les hooks (règle des hooks : toujours au même ordre).
  if (chargement) {
    return (
      <section>
        <div className="squelette" style={{ height: 420 }} aria-hidden="true" />
        <p className="page-titre-intro">Chargement de la ressource…</p>
      </section>
    );
  }

  if (introuvable) {
    return (
      <section className="vide" style={{ marginTop: 40 }}>
        <h1>Ressource introuvable</h1>
        <p>Cet identifiant n'existe pas dans le catalogue Open Library.</p>
        <Link className="bouton" to="/ressources">
          Retour aux ressources
        </Link>
      </section>
    );
  }

  if (erreur) {
    return (
      <section>
        <div className="bandeau-erreur" role="alert">
          <span>{erreur}</span>
          <button className="bouton-petit" type="button" onClick={() => setTentative((n) => n + 1)}>
            Réessayer
          </button>
          <Link className="bouton-petit" to="/ressources">
            Retour
          </Link>
        </div>
      </section>
    );
  }

  // Ici, oeuvre contient les données (les cas de chargement et d'erreur sont traités plus haut).
  const estFavori = favoris.some((favori) => favori.key === oeuvre.key);
  // Même format que les résultats de recherche, pour que les favoris restent cohérents.
  const favori = {
    key: oeuvre.key,
    titre: oeuvre.titre,
    auteur: oeuvre.auteur,
    annee: oeuvre.annee,
    couverture: oeuvre.couverture,
    sujet: oeuvre.sujets.length > 0 ? oeuvre.sujets[0] : 'Ressource',
  };

  return (
    <section>
      <Link className="plus" to="/ressources">
        ← Retour aux ressources
      </Link>

      <div className="mise-en-page-ressources" style={{ marginTop: 24 }}>
        <div className="carte sauge" style={{ flex: '0 0 300px', maxWidth: '100%' }}>
          <div className="couverture" style={{ height: 380 }} aria-hidden="true">
            {oeuvre.couverture ? (
              <img src={`https://covers.openlibrary.org/b/id/${oeuvre.couverture}-L.jpg`} alt="" />
            ) : (
              <span>{initiales(oeuvre.titre)}</span>
            )}
          </div>
          <button className="bouton-favori" type="button" aria-pressed={estFavori} onClick={() => onBasculerFavori(favori)}>
            {estFavori ? '★ Dans les favoris' : '♡ Ajouter aux favoris'}
          </button>
        </div>

        <div className="resultats">
          <h1 style={{ fontSize: 48 }}>{oeuvre.titre}</h1>
          <p className="sousTitre" style={{ fontSize: 18, opacity: 1, margin: '12px 0' }}>
            {oeuvre.auteur}
            {oeuvre.annee ? ` · ${oeuvre.annee}` : ''}
          </p>

          <div className="ligne">
            {/* Le sujet sert de clé : on ajoute l'index car deux sujets identiques pourraient exister */}
            {oeuvre.sujets.map((sujet, index) => (
              <span key={`${index}-${sujet}`} className="etiquette">
                {sujet}
              </span>
            ))}
          </div>

          <div className="carte contour" style={{ marginTop: 20 }}>
            <h2>Description</h2>
            <p>{oeuvre.description || 'Aucune description disponible pour cette ressource.'}</p>
          </div>

          <a
            className="plus"
            style={{ display: 'inline-block', marginTop: 16 }}
            href={`https://openlibrary.org/works/${oeuvre.key}`}
            target="_blank"
            rel="noreferrer"
          >
            Voir la fiche sur Open Library
          </a>
        </div>
      </div>
    </section>
  );
}

export default DetailRessource;
