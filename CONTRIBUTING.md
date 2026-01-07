# 🤝 Guide de Contribution

Merci de votre intérêt pour contribuer au Discord TikTok Bot ! Ce document fournit des directives pour contribuer au projet.

## 📋 Table des matières

- [Code de conduite](#code-de-conduite)
- [Comment contribuer](#comment-contribuer)
- [Processus de développement](#processus-de-développement)
- [Standards de code](#standards-de-code)
- [Commit messages](#commit-messages)
- [Pull Requests](#pull-requests)

## 📜 Code de conduite

En participant à ce projet, vous acceptez de respecter notre code de conduite. Soyez respectueux, inclusif et professionnel dans toutes vos interactions.

## 🚀 Comment contribuer

### Signaler un bug

1. Vérifiez que le bug n'a pas déjà été signalé dans les [Issues](https://github.com/votre-username/discord-tiktok-bot/issues)
2. Si le bug n'existe pas, créez une nouvelle issue avec :
   - Un titre clair et descriptif
   - Une description détaillée du problème
   - Les étapes pour reproduire le bug
   - Le comportement attendu vs le comportement actuel
   - Des captures d'écran si applicable
   - Votre environnement (OS, version de Node.js, etc.)

### Proposer une fonctionnalité

1. Vérifiez que la fonctionnalité n'a pas déjà été proposée
2. Créez une issue avec le label "enhancement"
3. Décrivez clairement :
   - Le problème que la fonctionnalité résout
   - Comment elle fonctionnerait
   - Les avantages qu'elle apporterait

### Contribuer au code

1. Fork le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/ma-fonctionnalite`)
3. Faites vos modifications
4. Testez vos changements
5. Commit vos changements (voir [Commit messages](#commit-messages))
6. Push vers votre fork (`git push origin feature/ma-fonctionnalite`)
7. Ouvrez une Pull Request

## 🔧 Processus de développement

### Configuration de l'environnement

1. Clonez votre fork :
   ```bash
   git clone https://github.com/votre-username/discord-tiktok-bot.git
   cd discord-tiktok-bot
   ```

2. Installez les dépendances :
   ```bash
   npm install
   ```

3. Créez un fichier `.env` :
   ```env
   DISCORD_TOKEN=votre_token_de_test
   ```

4. Testez que tout fonctionne :
   ```bash
   npm start
   ```

### Structure du projet

```
discord-tiktok-bot/
├── index.js          # Code principal du bot
├── config.json       # Configuration (généré automatiquement)
├── package.json      # Dépendances et métadonnées
├── .env              # Variables d'environnement (non versionné)
├── .gitignore        # Fichiers à ignorer
├── README.md         # Documentation principale
├── LICENSE           # Licence MIT
└── CONTRIBUTING.md   # Ce fichier
```

## 📝 Standards de code

### Style de code

- Utilisez des **espaces** (2 espaces) pour l'indentation
- Utilisez des **guillemets simples** pour les chaînes de caractères
- Ajoutez des **commentaires JSDoc** pour les fonctions importantes
- Suivez le style existant dans le code

### Exemple de fonction bien documentée

```javascript
/**
 * Récupère la dernière vidéo d'un compte TikTok
 * @param {string} username - Le nom d'utilisateur TikTok (sans @)
 * @returns {Promise<Object|null>} Les données de la vidéo ou null en cas d'erreur
 */
async function getLatestTikTokVideo(username) {
    // Code de la fonction
}
```

### Gestion des erreurs

- Toujours gérer les erreurs avec `try/catch`
- Logger les erreurs avec `console.error`
- Fournir des messages d'erreur clairs aux utilisateurs

### Validation

- Valider toutes les entrées utilisateur
- Vérifier les permissions avant d'exécuter les commandes
- Gérer les cas limites

## 💬 Commit messages

Utilisez des messages de commit clairs et descriptifs :

### Format

```
type(scope): description courte

Description détaillée (optionnelle)
```

### Types

- `feat`: Nouvelle fonctionnalité
- `fix`: Correction de bug
- `docs`: Documentation
- `style`: Formatage, point-virgule manquant, etc.
- `refactor`: Refactorisation du code
- `test`: Ajout de tests
- `chore`: Tâches de maintenance

### Exemples

```
feat(commands): ajout de la commande /reset

Permet de réinitialiser la configuration d'un serveur
```

```
fix(video): correction du téléchargement des vidéos longues

Ajout d'un timeout plus long pour les grandes vidéos
```

```
docs(readme): mise à jour de la section installation
```

## 🔄 Pull Requests

### Avant de soumettre

- [ ] Votre code suit les standards du projet
- [ ] Vous avez testé vos modifications
- [ ] Vous avez mis à jour la documentation si nécessaire
- [ ] Vos commits suivent les conventions
- [ ] Votre code ne contient pas de console.log de debug

### Processus de review

1. Votre PR sera examinée par les mainteneurs
2. Des suggestions peuvent être faites
3. Faites les modifications demandées
4. Une fois approuvée, votre PR sera mergée

### Template de PR

```markdown
## Description
Brève description des changements

## Type de changement
- [ ] Bug fix
- [ ] Nouvelle fonctionnalité
- [ ] Breaking change
- [ ] Documentation

## Comment tester
Étapes pour tester les changements

## Checklist
- [ ] Mon code suit les standards du projet
- [ ] J'ai testé mes modifications
- [ ] J'ai mis à jour la documentation
```

## 🐛 Tests

Avant de soumettre une PR, testez vos modifications :

1. Testez toutes les commandes affectées
2. Vérifiez qu'il n'y a pas d'erreurs dans la console
3. Testez les cas limites
4. Vérifiez que les nouvelles fonctionnalités fonctionnent comme prévu

## ❓ Questions

Si vous avez des questions, n'hésitez pas à :
- Ouvrir une issue avec le label "question"
- Contacter les mainteneurs

## 🙏 Merci !

Merci de prendre le temps de contribuer à ce projet. Votre aide est précieuse et appréciée !

---

**Note :** Ce guide peut évoluer. N'hésitez pas à proposer des améliorations !

