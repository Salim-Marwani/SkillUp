// src/services/aiService.js : envoi de la conversation à l'assistant IA avec fetch().
// Le service utilisé est Groq, dont l'API est compatible avec le format OpenAI.
// La clé est lue dans le fichier .env.local : VITE_AI_API_KEY, via import.meta.env.

// Adresse de l'API de chat et modèle utilisé (à changer si Groq retire ce modèle).
const URL_API = 'https://api.groq.com/openai/v1/chat/completions';
const MODELE = 'openai/gpt-oss-120b';

// Consigne donnée au modèle : son rôle, le sujet, la langue, la mise en forme et le contexte de l'application.
// Le modèle n'a pas accès au catalogue ni aux données de l'étudiant : la consigne l'interdit d'inventer.
const CONSIGNE_SYSTEME =
  "Tu es l'assistant pédagogique de SkillUp, une application React pour des étudiants en développement web. " +
  "Tu réponds uniquement aux questions de développement web : React (composants, props, state, hooks, routing, formulaires, fetch), " +
  "JavaScript, HTML et CSS. Pour une question hors sujet (cuisine, actualités, etc.), dis en une phrase que tu ne réponds " +
  "qu'aux questions de développement web, puis propose un sujet du cours. " +
  "Langue : réponds dans la langue du dernier message de l'étudiant (français, anglais, arabe, darija…). " +
  "Si la langue n'est pas claire, réponds en français. Ne réponds jamais en anglais à un message écrit en français, " +
  "même pour refuser ou demander des précisions. Si le message est incompréhensible, demande poliment de le reformuler " +
  "dans la langue de l'étudiant. " +
  "Mise en forme : texte simple et lisible. N'utilise pas de tableaux. Utilise des listes à puces (-) et des titres courts (###) " +
  "si besoin. Mets le code dans un bloc entouré de trois backticks. Reste concis, avec un petit exemple de code si c'est utile. " +
  "Le projet utilise React 19 : n'utilise pas defaultProps ni PropTypes sur les composants fonctionnels ; pour une valeur " +
  "par défaut, utilise la déstructuration, par exemple function Carte({ titre = 'Sans titre' }). " +
  "Contexte de SkillUp : l'application n'a ni comptes ni connexion. Les favoris, les tâches et les jours de série sont " +
  "enregistrés dans le navigateur (localStorage). Pages : Accueil, Ressources (recherche de livres via Open Library), " +
  "Favoris, Révisions (tâches) et Assistant. " +
  "Tu n'as pas accès au catalogue de la bibliothèque ni aux données de l'étudiant : dis-le si on te le demande, et n'invente " +
  "jamais de titre, d'auteur ou de date. Pour un livre précis, conseille de chercher dans la page Ressources de SkillUp " +
  "ou sur Open Library.";

// historique : liste de { role: 'user' | 'assistant', content: 'texte' }.
// Renvoie le texte de la réponse de l'assistant. Lève une erreur si la requête échoue.
export async function demanderAssistant(historique) {
  // import.meta.env contient les variables du fichier .env.local (uniquement celles qui commencent par VITE_).
  const cle = import.meta.env.VITE_AI_API_KEY;
  if (!cle) {
    throw new Error('CLE_MANQUANTE');
  }

  const reponse = await fetch(URL_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cle}`,
    },
    // Le corps de la requête est un texte JSON : on convertit l'objet avec JSON.stringify.
    body: JSON.stringify({
      model: MODELE,
      messages: [{ role: 'system', content: CONSIGNE_SYSTEME }, ...historique], // spread : copie les messages
    }),
  });

  if (reponse.status === 401) {
    throw new Error('CLE_INVALIDE');
  }
  // 429 : trop de requêtes pour la limite de l'API. On le signale à part pour afficher un message clair.
  if (reponse.status === 429) {
    throw new Error('LIMITE_ATTEINTE');
  }
  if (!reponse.ok) {
    throw new Error(`Erreur HTTP ${reponse.status}`);
  }

  const donnees = await reponse.json();
  // Le texte de la réponse se trouve dans choices[0].message.content.
  return donnees.choices[0].message.content;
}
