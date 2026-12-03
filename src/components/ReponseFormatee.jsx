// src/components/ReponseFormatee.jsx : affiche la réponse de l'assistant avec une mise en forme simple.
// Les réponses arrivent en texte avec du Markdown (**gras**, `code`, blocs ```, titres ###, listes -).
// On transforme ce texte en éléments React : aucun HTML n'est injecté (pas de innerHTML), donc rien ne s'exécute.

// Découpe une ligne en morceaux : **gras** devient <strong>, `code` devient <code>, le reste reste du texte.
function formaterLigne(texte) {
  // split avec un groupe de capture : les morceaux impairs (index 1, 3, ...) sont les éléments trouvés.
  const morceaux = texte.split(/(\*\*[^*]+\*\*|`[^`]+`)/);
  return morceaux.map((morceau, index) => {
    if (index % 2 === 0) {
      return <span key={index}>{morceau}</span>; // texte normal
    }
    if (morceau.startsWith('**')) {
      return <strong key={index}>{morceau.slice(2, -2)}</strong>; // **gras**
    }
    return <code key={index}>{morceau.slice(1, -1)}</code>; // `code en ligne`
  });
}

// Transforme un bloc de texte (hors blocs de code) en paragraphes, titres et listes à puces.
function rendreTexte(texte, prefixe) {
  const elements = [];
  let elementsListe = []; // éléments <li> en cours de regroupement

  // Ajoute la liste en cours (s'il y en a une) au tableau des éléments, puis la vide.
  function fermerListe() {
    if (elementsListe.length > 0) {
      elements.push(<ul key={`${prefixe}-liste-${elements.length}`}>{elementsListe}</ul>);
      elementsListe = [];
    }
  }

  texte.split('\n').forEach((ligne, index) => {
    const cle = `${prefixe}-${index}`;

    // Élément de liste : une ligne qui commence par "- " ou "* " (suivi d'un espace).
    const itemListe = ligne.match(/^\s*[-*]\s+(.*)$/);
    if (itemListe) {
      elementsListe.push(<li key={cle}>{formaterLigne(itemListe[1])}</li>);
      return;
    }

    // Toute autre ligne ferme la liste en cours.
    fermerListe();

    // Titre : une ligne qui commence par # à #### (affiché en gras).
    const titre = ligne.match(/^#{1,4}\s+(.*)$/);
    if (titre) {
      elements.push(
        <p key={cle} className="titre-reponse">
          {formaterLigne(titre[1])}
        </p>
      );
      return;
    }

    // Ligne vide : simple séparation, rien à afficher.
    if (ligne.trim() === '') {
      return;
    }

    elements.push(<p key={cle}>{formaterLigne(ligne)}</p>);
  });

  fermerListe(); // la réponse peut se terminer par une liste
  return elements;
}

// Composant principal : sépare le texte des blocs de code (entre ```), puis affiche chaque partie.
function ReponseFormatee({ texte }) {
  const contenu = texte || '';
  // split sur les ``` : les morceaux impairs (index 1, 3, ...) sont à l'intérieur d'un bloc de code.
  const morceaux = contenu.split('```');

  return (
    <>
      {morceaux.map((morceau, index) => {
        if (index % 2 === 1) {
          // Bloc de code. Si la première ligne ne contient qu'un nom de langage (jsx, js...), on ne l'affiche pas.
          const lignes = morceau.split('\n');
          const premiereLigne = lignes[0].trim();
          const code = /^[\w+-]*$/.test(premiereLigne) ? lignes.slice(1).join('\n') : morceau;
          return (
            <pre key={index} className="code-bloc">
              <code>{code.replace(/\n+$/, '')}</code>
            </pre>
          );
        }
        // Texte normal : on le découpe en paragraphes et listes.
        return <div key={index}>{rendreTexte(morceau, `morceau${index}`)}</div>;
      })}
    </>
  );
}

export default ReponseFormatee;
