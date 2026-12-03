SkillUp - Application React (Framework Web, 3eme GLSI, IIT)

Membres du groupe : Ahmed Salim Marwani, Yasin Ben Abdalah


1. PREREQUIS
   - Node.js version LTS : https://nodejs.org
   - Un editeur de code (VS Code par exemple)


2. INSTALLATION
   Dans le dossier du projet, lancer :
       npm install


3. CLE DE L'ASSISTANT IA
   - Copier le fichier .env.example et le renommer en .env.local
   - Remplacer la valeur vide par votre cle API Groq :
       VITE_AI_API_KEY=votre_cle
   - Ne jamais publier .env.local (il est exclu par .gitignore).


4. LANCER LE PROJET
       npm run dev
   Ouvrir http://localhost:5173 dans le navigateur.
   Apres une modification de .env.local, arreter le serveur (Ctrl + C) puis relancer npm run dev.


5. BUILD DE PRODUCTION
       npm run build
       npm run preview


6. ROUTES
   /                 Accueil (indicateurs et etats vides)
   /ressources       Recherche Open Library avec filtres, pagination et etats (chargement, erreur, vide)
   /ressources/:id   Fiche detaillee d'une ressource
   /favoris          Favoris enregistres dans le navigateur (localStorage)
   /revisions        Plan de revisions : taches enregistrees dans le navigateur (localStorage)
   /assistant        Assistant IA en pleine page (la meme conversation est dans la fenetre flottante)


7. STRUCTURE DU PROJET
   src/
     main.jsx          point d'entree, BrowserRouter
     App.jsx           composant racine : etat partage (favoris, taches, chat) et routes
     components/       composants reutilisables (Navbar, ChatPopup, ChatPanel, ResourceCard,
                       FilterPanel, TaskForm, TaskItem, Logo)
     pages/            une page par route (Accueil, Ressources, DetailRessource, Favoris,
                       Revisions, Assistant, NotFound)
     services/         acces aux donnees : openLibrary.js (fetch vers Open Library),
                       aiService.js (fetch vers l'assistant), storage.js (localStorage), utils.js
     styles/           global.css (palette et typographie de la maquette)


8. NOTES
   - L'API Open Library est publique : aucune cle n'est necessaire.
   - La cle VITE_AI_API_KEY est lue par le navigateur (import.meta.env) : elle est donc visible
     dans le code de la page. C'est acceptable pour un projet de cours, pas pour une application publique.
   - Pour le zip de remise, supprimer le dossier node_modules avant de compresser le projet.
