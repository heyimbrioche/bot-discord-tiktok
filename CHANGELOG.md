# 📝 Changelog

Tous les changements notables de ce projet seront documentés dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère à [Semantic Versioning](https://semver.org/lang/fr/).

## [1.0.0] - 2024-01-XX

### ✨ Ajouté

- Surveillance automatique des comptes TikTok
- Envoi automatique des nouvelles vidéos dans Discord
- Configuration complète via commandes Discord
- Support multi-serveurs avec configurations indépendantes
- Personnalisation des embeds (couleur, titre)
- Intervalle de vérification personnalisable (1-60 minutes)
- Commandes de gestion et de statut
- Gestion d'erreurs robuste
- Validation des entrées utilisateur
- Documentation complète (README, CONTRIBUTING, SECURITY)
- Système de logs structuré
- Nettoyage automatique des fichiers temporaires
- Gestion des permissions Discord
- Fallback en cas d'échec de téléchargement (envoi du lien uniquement)

### 🔧 Commandes disponibles

- `/setup` - Configuration initiale
- `/setchannel` - Définir le canal
- `/setusername` - Définir le compte TikTok
- `/setinterval` - Définir l'intervalle de vérification
- `/setcolor` - Définir la couleur de l'embed
- `/settitle` - Définir le titre de l'embed
- `/enable` - Activer le bot
- `/disable` - Désactiver le bot
- `/check` - Vérification manuelle
- `/status` - Afficher le statut
- `/help` - Aide des commandes

### 🛡️ Sécurité

- Utilisation de variables d'environnement pour le token
- Validation des permissions avant exécution des commandes
- Validation des entrées utilisateur
- Gestion sécurisée des fichiers temporaires

### 📚 Documentation

- README complet avec instructions d'installation
- Guide de contribution (CONTRIBUTING.md)
- Politique de sécurité (SECURITY.md)
- Changelog (CHANGELOG.md)
- Commentaires JSDoc dans le code

---

## [Format des versions]

### Types de changements

- `Ajouté` pour les nouvelles fonctionnalités
- `Modifié` pour les changements dans les fonctionnalités existantes
- `Déprécié` pour les fonctionnalités qui seront bientôt supprimées
- `Supprimé` pour les fonctionnalités supprimées
- `Corrigé` pour les corrections de bugs
- `Sécurité` pour les vulnérabilités corrigées

---

**Note :** Les dates sont au format YYYY-MM-DD

