# 🔒 Politique de Sécurité

## 🛡️ Signalement de vulnérabilités

Si vous découvrez une vulnérabilité de sécurité, **ne créez pas d'issue publique**. Veuillez plutôt :

1. Envoyez un email à [votre-email@example.com] avec les détails
2. Incluez :
   - Une description de la vulnérabilité
   - Les étapes pour reproduire le problème
   - L'impact potentiel
   - Vos suggestions de correction (si vous en avez)

Nous répondrons dans les **48 heures** et vous tiendrons informé de la progression.

## 🔐 Bonnes pratiques de sécurité

### Pour les utilisateurs

1. **Ne partagez jamais votre token Discord**
   - Ne commitez jamais votre fichier `.env` avec votre token
   - Ne partagez pas votre token dans les messages Discord
   - Régénérez votre token si vous pensez qu'il a été compromis

2. **Permissions du bot**
   - N'accordez que les permissions nécessaires au bot
   - Ne donnez pas la permission "Administrateur" sauf si nécessaire
   - Révoquez les permissions si vous n'utilisez plus le bot

3. **Configuration**
   - Vérifiez régulièrement la configuration avec `/status`
   - Désactivez le bot si vous ne l'utilisez plus

### Pour les développeurs

1. **Variables d'environnement**
   - Utilisez toujours `.env` pour les secrets
   - Ajoutez `.env` au `.gitignore`
   - Ne hardcodez jamais de tokens ou secrets

2. **Validation des entrées**
   - Validez toutes les entrées utilisateur
   - Vérifiez les permissions avant d'exécuter les commandes
   - Utilisez des limites de taux si nécessaire

3. **Dépendances**
   - Maintenez les dépendances à jour
   - Vérifiez régulièrement les vulnérabilités avec `npm audit`
   - Utilisez `npm audit fix` pour corriger les problèmes

## 🔍 Audit de sécurité

Pour vérifier les vulnérabilités dans les dépendances :

```bash
npm audit
```

Pour corriger automatiquement les problèmes :

```bash
npm audit fix
```

## 📋 Checklist de sécurité

Avant de publier une nouvelle version :

- [ ] Toutes les dépendances sont à jour
- [ ] Aucune vulnérabilité connue (`npm audit`)
- [ ] Aucun secret hardcodé dans le code
- [ ] Toutes les entrées utilisateur sont validées
- [ ] Les permissions sont correctement vérifiées
- [ ] Les erreurs ne révèlent pas d'informations sensibles

## 🚨 En cas de compromission

Si votre token Discord est compromis :

1. **Immédiatement** :
   - Allez sur [Discord Developer Portal](https://discord.com/developers/applications)
   - Sélectionnez votre application
   - Allez dans "Bot" > "Reset Token"
   - Mettez à jour votre fichier `.env` avec le nouveau token

2. **Vérifiez** :
   - Les serveurs où le bot est invité
   - Les permissions accordées
   - Les logs d'activité suspecte

3. **Prévention** :
   - Ne partagez jamais votre token
   - Utilisez des variables d'environnement
   - Ajoutez `.env` au `.gitignore`

## 📞 Contact

Pour toute question de sécurité, contactez : [votre-email@example.com]

---

**Dernière mise à jour :** 2024

