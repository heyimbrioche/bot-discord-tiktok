# 🤖 Discord TikTok Bot

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![Discord.js](https://img.shields.io/badge/discord.js-14.18.0-blue.svg)

Un bot Discord professionnel qui surveille automatiquement les comptes TikTok et envoie les nouvelles vidéos dans un canal Discord configuré.

[Installation](#-installation) • [Configuration](#-configuration) • [Commandes](#-commandes) • [Contribuer](#-contribuer)

</div>

---

## ✨ Fonctionnalités

- 🎥 **Surveillance automatique** des comptes TikTok
- 📺 **Envoi automatique** des nouvelles vidéos dans Discord
- ⚙️ **Configuration complète** via commandes Discord (aucune modification de code requise)
- 🎨 **Personnalisation** des embeds (couleur, titre)
- ⏱️ **Intervalle de vérification** personnalisable (1-60 minutes)
- 🔄 **Support multi-serveurs** avec configurations indépendantes
- 📊 **Commandes de gestion** et de statut
- 🛡️ **Gestion d'erreurs** robuste
- 🔒 **Permissions** et sécurité intégrées

## 📋 Prérequis

- Node.js 16.0.0 ou supérieur
- Un compte Discord avec un bot créé
- Un token de bot Discord

## 🚀 Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/votre-username/discord-tiktok-bot.git
cd discord-tiktok-bot
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer le token Discord

Créez un fichier `.env` à la racine du projet :

```env
DISCORD_TOKEN=votre_token_ici
```

**Comment obtenir un token Discord :**

1. Allez sur [Discord Developer Portal](https://discord.com/developers/applications)
2. Créez une nouvelle application ou sélectionnez-en une existante
3. Allez dans l'onglet "Bot"
4. Cliquez sur "Add Bot" si nécessaire
5. Copiez le token (cliquez sur "Reset Token" si vous ne le voyez pas)
6. Collez-le dans votre fichier `.env`

**⚠️ Important :** Ne partagez jamais votre token publiquement !

### 4. Configurer les permissions du bot

Dans le Discord Developer Portal, section "Bot" :

- Activez les **Privileged Gateway Intents** suivants si nécessaire :
  - ✅ Server Members Intent (si vous utilisez des fonctionnalités avancées)
- Dans l'onglet "OAuth2" > "URL Generator" :
  - Sélectionnez les scopes : `bot` et `applications.commands`
  - Sélectionnez les permissions : `Send Messages`, `Embed Links`, `Attach Files`, `Read Message History`, `Use Slash Commands`
  - Utilisez l'URL générée pour inviter le bot sur votre serveur

### 5. Lancer le bot

```bash
npm start
```

ou

```bash
node index.js
```

## 🎯 Utilisation

### Configuration initiale

1. Invitez le bot sur votre serveur Discord
2. Utilisez la commande `/setup` dans un canal :
   ```
   /setup channel:#votre-canal username:nom_du_compte_tiktok
   ```
3. Le bot commencera automatiquement à surveiller le compte TikTok
4. Les nouvelles vidéos seront envoyées automatiquement dans le canal configuré

### Exemple de configuration

```
/setup channel:#tiktok-videos username:charlidamelio
```

## 📋 Commandes

### ⚙️ Configuration (nécessite la permission Administrateur)

| Commande | Description | Exemple |
|----------|-------------|---------|
| `/setup` | Configurer le bot (canal + compte TikTok) | `/setup channel:#videos username:charlidamelio` |
| `/setchannel` | Définir le canal de notification | `/setchannel channel:#videos` |
| `/setusername` | Définir le compte TikTok à surveiller | `/setusername username:charlidamelio` |
| `/setinterval` | Définir l'intervalle de vérification (1-60 minutes) | `/setinterval minutes:5` |
| `/setcolor` | Définir la couleur de l'embed (format hex) | `/setcolor color:#FF4500` |
| `/settitle` | Définir le titre de l'embed | `/settitle title:Nouvelle vidéo ! 🎥` |

### 🎮 Contrôle

| Commande | Description | Exemple |
|----------|-------------|---------|
| `/enable` | Activer le bot | `/enable` |
| `/disable` | Désactiver le bot | `/disable` |
| `/check` | Vérifier manuellement s'il y a une nouvelle vidéo | `/check` |
| `/status` | Afficher le statut de la configuration | `/status` |
| `/help` | Afficher l'aide des commandes | `/help` |

## ⚙️ Configuration

Toutes les configurations sont stockées dans `config.json` et peuvent être modifiées via les commandes Discord. **Aucune modification du code n'est nécessaire !**

### Structure de configuration

Chaque serveur a sa propre configuration stockée dans `config.json` :

```json
{
  "guild_id": {
    "channelId": "123456789012345678",
    "tiktokUsername": "nom_du_compte",
    "checkInterval": 300000,
    "lastVideoId": "1234567890123456789",
    "enabled": true,
    "embedColor": "#FF4500",
    "embedTitle": "Nouvelle vidéo TikTok ! 🎥"
  }
}
```

## 🔒 Permissions requises

Le bot nécessite les permissions suivantes :
- ✅ Lire les messages
- ✅ Envoyer des messages
- ✅ Intégrer des liens (embeds)
- ✅ Joindre des fichiers
- ✅ Utiliser les commandes slash

Les commandes de configuration nécessitent la permission **Administrateur**.

## 🛠️ Dépannage

### Le bot ne répond pas aux commandes

- Vérifiez que le bot est en ligne
- Vérifiez que les commandes slash sont enregistrées (attendez quelques minutes après le démarrage)
- Vérifiez les permissions du bot dans le serveur

### Les vidéos ne sont pas envoyées

- Vérifiez que le bot est activé avec `/status`
- Vérifiez que le canal est correctement configuré
- Vérifiez que le compte TikTok existe et est public
- Utilisez `/check` pour forcer une vérification manuelle

### Erreur "Token invalide"

- Vérifiez que le fichier `.env` existe et contient `DISCORD_TOKEN=votre_token`
- Vérifiez que le token est correct (sans espaces)
- Régénérez le token sur le Discord Developer Portal si nécessaire

### Le bot ne détecte pas les nouvelles vidéos

- Vérifiez l'intervalle de vérification avec `/status`
- Réduisez l'intervalle si nécessaire (minimum 1 minute)
- Utilisez `/check` pour vérifier manuellement

## 📝 Notes importantes

- ⏱️ Le bot vérifie les nouvelles vidéos toutes les **5 minutes par défaut**
- 📁 Les vidéos sont téléchargées temporairement puis **supprimées automatiquement** après envoi
- 🔄 Le bot supporte **plusieurs serveurs** avec des configurations différentes
- 🎨 Les embeds sont **personnalisables** (couleur, titre)
- ⚠️ Les comptes TikTok **privés** ne peuvent pas être surveillés
- 📊 Utilisez `/status` pour voir la configuration actuelle

## 🤝 Contribuer

Les contributions sont les bienvenues ! N'hésitez pas à :

1. Fork le projet
2. Créer une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

Consultez [CONTRIBUTING.md](CONTRIBUTING.md) pour plus de détails.

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- [Discord.js](https://discord.js.org/) - Bibliothèque Discord pour Node.js
- [Tikwm API](https://www.tikwm.com/) - API pour télécharger les vidéos TikTok
- Tous les contributeurs qui aident à améliorer ce projet

## 📞 Support

- 🐛 [Signaler un bug](https://github.com/votre-username/discord-tiktok-bot/issues)
- 💡 [Suggérer une fonctionnalité](https://github.com/votre-username/discord-tiktok-bot/issues)
- 📖 [Documentation](https://github.com/votre-username/discord-tiktok-bot#readme)

---

<div align="center">

Fait avec ❤️ par la communauté

⭐ Si ce projet vous a aidé, n'hésitez pas à mettre une étoile !

</div>
