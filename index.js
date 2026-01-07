/**
 * Discord TikTok Bot
 * 
 * Un bot Discord professionnel qui surveille automatiquement les comptes TikTok
 * et envoie les nouvelles vidéos dans un canal Discord configuré.
 * 
 * @author Votre Nom
 * @version 1.0.0
 * @license MIT
 */

const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    AttachmentBuilder, 
    REST, 
    Routes, 
    SlashCommandBuilder, 
    PermissionFlagsBits 
} = require('discord.js');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Charger les variables d'environnement
require('dotenv').config();

// Configuration
const TOKEN = process.env.DISCORD_TOKEN || process.env.TOKEN;
const CONFIG_FILE = path.join(__dirname, 'config.json');
const DEFAULT_CHECK_INTERVAL = 300000; // 5 minutes en millisecondes
const MIN_CHECK_INTERVAL = 60000; // 1 minute minimum
const MAX_CHECK_INTERVAL = 3600000; // 60 minutes maximum

// Validation du token
if (!TOKEN) {
    console.error('❌ ERREUR: Le token Discord n\'est pas défini !');
    console.error('💡 Créez un fichier .env avec DISCORD_TOKEN=votre_token');
    console.error('📖 Consultez le README.md pour plus d\'informations');
    process.exit(1);
}

// Initialisation du client Discord
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Stockage de la configuration
let config = {};

// Stockage des intervalles de vérification par serveur
const intervals = {};

/**
 * Charge la configuration depuis le fichier JSON
 * @returns {void}
 */
function loadConfig() {
    try {
        if (fs.existsSync(CONFIG_FILE)) {
            const data = fs.readFileSync(CONFIG_FILE, 'utf8');
            config = JSON.parse(data);
            console.log('✅ Configuration chargée avec succès');
        } else {
            config = {};
            saveConfig();
            console.log('📝 Nouveau fichier de configuration créé');
        }
    } catch (error) {
        console.error('❌ Erreur lors du chargement de la configuration:', error.message);
        config = {};
        saveConfig();
    }
}

/**
 * Sauvegarde la configuration dans le fichier JSON
 * @returns {void}
 */
function saveConfig() {
    try {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
    } catch (error) {
        console.error('❌ Erreur lors de la sauvegarde de la configuration:', error.message);
    }
}

/**
 * Obtient la configuration d'un serveur, crée une configuration par défaut si nécessaire
 * @param {string} guildId - L'ID du serveur Discord
 * @returns {Object} La configuration du serveur
 */
function getGuildConfig(guildId) {
    if (!guildId) return null;
    
    if (!config[guildId]) {
        config[guildId] = {
            channelId: null,
            tiktokUsername: null,
            checkInterval: DEFAULT_CHECK_INTERVAL,
            lastVideoId: null,
            enabled: false,
            embedColor: '#FF4500',
            embedTitle: 'Nouvelle vidéo TikTok ! 🎥'
        };
        saveConfig();
    }
    return config[guildId];
}

/**
 * Valide un code couleur hexadécimal
 * @param {string} color - Le code couleur à valider
 * @returns {boolean} True si valide, false sinon
 */
function isValidHexColor(color) {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
}

/**
 * Récupère la dernière vidéo d'un compte TikTok
 * @param {string} username - Le nom d'utilisateur TikTok (sans @)
 * @returns {Promise<Object|null>} Les données de la vidéo ou null en cas d'erreur
 */
async function getLatestTikTokVideo(username) {
    if (!username || typeof username !== 'string') {
        console.error('❌ Nom d\'utilisateur TikTok invalide');
        return null;
    }

    try {
        const tiktokURL = `https://www.tiktok.com/@${username.replace('@', '')}`;
        const response = await axios.get(tiktokURL, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                "Accept-Language": "fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7"
            },
            timeout: 15000,
            maxRedirects: 5
        });

        const dom = new JSDOM(response.data);
        const scripts = dom.window.document.querySelectorAll('script');

        let videoId = null;

        // Méthode 1: Recherche dans les scripts
        for (const script of scripts) {
            if (script.textContent && script.textContent.includes('videoId')) {
                const match = script.textContent.match(/"videoId"\s*:\s*"(\d+)"/);
                if (match && match[1]) {
                    videoId = match[1];
                    break;
                }
            }
        }

        // Méthode 2: Recherche directe dans le HTML
        if (!videoId) {
            const match = response.data.match(/videoId["\s]*:["\s]*"(\d+)"/);
            if (match && match[1]) {
                videoId = match[1];
            }
        }

        if (!videoId) {
            console.error(`❌ Impossible de récupérer l'ID de la vidéo TikTok pour @${username}`);
            return null;
        }

        const videoUrl = `https://www.tiktok.com/@${username.replace('@', '')}/video/${videoId}`;
        return { id: videoId, link: videoUrl };
    } catch (error) {
        if (error.response && error.response.status === 404) {
            console.error(`❌ Le compte TikTok @${username} n'existe pas ou est privé`);
        } else {
            console.error(`❌ Erreur lors de la récupération de la vidéo TikTok pour @${username}:`, error.message);
        }
        return null;
    }
}

/**
 * Télécharge une vidéo TikTok en utilisant l'API Tikwm
 * @param {string} videoLink - Le lien de la vidéo TikTok
 * @returns {Promise<string|null>} Le chemin du fichier téléchargé ou null en cas d'erreur
 */
async function downloadTikTokVideo(videoLink) {
    if (!videoLink || typeof videoLink !== 'string') {
        console.error('❌ Lien de vidéo TikTok invalide');
        return null;
    }

    try {
        const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(videoLink)}`;
        const response = await axios.get(apiUrl, {
            timeout: 30000,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            }
        });
        
        if (!response.data || !response.data.data || !response.data.data.play) {
            console.error("❌ Erreur API Tikwm: Réponse invalide");
            return null;
        }

        const videoUrl = response.data.data.play;
        const videoPath = path.join(__dirname, `tiktok_${Date.now()}_${Math.random().toString(36).substring(7)}.mp4`);

        const videoStream = await axios({
            url: videoUrl,
            responseType: 'stream',
            timeout: 120000, // 2 minutes pour les grandes vidéos
            maxContentLength: 100 * 1024 * 1024 // 100 MB max
        });
        
        const writer = fs.createWriteStream(videoPath);
        videoStream.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', () => {
                console.log(`✅ Vidéo téléchargée: ${videoPath}`);
                resolve(videoPath);
            });
            writer.on('error', (err) => {
                console.error('❌ Erreur lors de l\'écriture du fichier:', err.message);
                // Nettoyer le fichier partiel
                try {
                    if (fs.existsSync(videoPath)) {
                        fs.unlinkSync(videoPath);
                    }
                } catch (unlinkErr) {
                    console.error('❌ Erreur lors du nettoyage:', unlinkErr.message);
                }
                reject(null);
            });
        });
    } catch (error) {
        if (error.code === 'ECONNABORTED') {
            console.error("❌ Timeout lors du téléchargement de la vidéo");
        } else {
            console.error("❌ Erreur lors du téléchargement de la vidéo:", error.message);
        }
        return null;
    }
}

/**
 * Vérifie s'il y a une nouvelle vidéo TikTok et l'envoie si nécessaire
 * @param {string} guildId - L'ID du serveur Discord
 * @param {boolean} forceSend - Forcer l'envoi même si c'est la même vidéo
 * @returns {Promise<void>}
 */
async function checkForNewVideo(guildId, forceSend = false) {
    if (!guildId) return;

    const guildConfig = getGuildConfig(guildId);
    
    if (!guildConfig.enabled || !guildConfig.channelId || !guildConfig.tiktokUsername) {
        return;
    }

    try {
        const videoData = await getLatestTikTokVideo(guildConfig.tiktokUsername);
        if (!videoData) return;

        // Vérifier si c'est une nouvelle vidéo
        if (!forceSend && videoData.id === guildConfig.lastVideoId) {
            return;
        }

        // Mettre à jour l'ID de la dernière vidéo
        guildConfig.lastVideoId = videoData.id;
        saveConfig();

        // Récupérer le canal
        const channel = await client.channels.fetch(guildConfig.channelId);
        if (!channel) {
            console.error(`❌ Canal ${guildConfig.channelId} introuvable pour le serveur ${guildId}`);
            guildConfig.enabled = false;
            saveConfig();
            return;
        }

        // Vérifier les permissions du bot dans le canal
        if (!channel.permissionsFor(client.user).has(['SendMessages', 'EmbedLinks', 'AttachFiles'])) {
            console.error(`❌ Permissions insuffisantes dans le canal ${guildConfig.channelId}`);
            return;
        }

        // Télécharger la vidéo
        const videoPath = await downloadTikTokVideo(videoData.link);
        
        // Créer l'embed
        const embed = new EmbedBuilder()
            .setColor(guildConfig.embedColor || '#FF4500')
            .setTitle(guildConfig.embedTitle || 'Nouvelle vidéo TikTok ! 🎥')
            .setURL(videoData.link)
            .setDescription(`[@${guildConfig.tiktokUsername}](https://www.tiktok.com/@${guildConfig.tiktokUsername}) vient de poster une nouvelle vidéo !`)
            .setTimestamp()
            .setFooter({ text: 'TikTok Bot' });

        // Envoyer le message
        if (videoPath && fs.existsSync(videoPath)) {
            try {
                const attachment = new AttachmentBuilder(videoPath);
                await channel.send({ embeds: [embed], files: [attachment] });
                console.log(`✅ Nouvelle vidéo envoyée pour @${guildConfig.tiktokUsername} sur le serveur ${guildId}`);
            } catch (sendError) {
                console.error('❌ Erreur lors de l\'envoi avec la vidéo, envoi du lien uniquement:', sendError.message);
                // Fallback: envoyer juste le lien
                embed.setDescription(`[@${guildConfig.tiktokUsername}](https://www.tiktok.com/@${guildConfig.tiktokUsername}) vient de poster une nouvelle vidéo !\n\n[Voir la vidéo](${videoData.link})`);
                await channel.send({ embeds: [embed] });
            } finally {
                // Nettoyer le fichier
                try {
                    if (fs.existsSync(videoPath)) {
                        fs.unlinkSync(videoPath);
                    }
                } catch (err) {
                    console.error('❌ Erreur lors de la suppression du fichier:', err.message);
                }
            }
        } else {
            // Envoyer juste le lien si le téléchargement a échoué
            embed.setDescription(`[@${guildConfig.tiktokUsername}](https://www.tiktok.com/@${guildConfig.tiktokUsername}) vient de poster une nouvelle vidéo !\n\n[Voir la vidéo](${videoData.link})`);
            await channel.send({ embeds: [embed] });
            console.log(`✅ Lien de vidéo envoyé pour @${guildConfig.tiktokUsername} sur le serveur ${guildId}`);
        }
    } catch (error) {
        console.error(`❌ Erreur lors de la vérification pour le serveur ${guildId}:`, error.message);
    }
}

/**
 * Démarre la vérification périodique pour un serveur
 * @param {string} guildId - L'ID du serveur Discord
 * @returns {void}
 */
function startChecking(guildId) {
    if (!guildId) return;

    // Arrêter l'intervalle existant si présent
    if (intervals[guildId]) {
        clearInterval(intervals[guildId]);
        delete intervals[guildId];
    }

    const guildConfig = getGuildConfig(guildId);
    if (guildConfig && guildConfig.enabled && guildConfig.channelId && guildConfig.tiktokUsername) {
        // S'assurer que l'intervalle est dans les limites
        const interval = Math.max(MIN_CHECK_INTERVAL, Math.min(MAX_CHECK_INTERVAL, guildConfig.checkInterval));
        
        intervals[guildId] = setInterval(() => {
            checkForNewVideo(guildId);
        }, interval);
        
        console.log(`🔄 Vérification démarrée pour le serveur ${guildId} (intervalle: ${interval / 60000} minutes)`);
    }
}

/**
 * Arrête la vérification périodique pour un serveur
 * @param {string} guildId - L'ID du serveur Discord
 * @returns {void}
 */
function stopChecking(guildId) {
    if (intervals[guildId]) {
        clearInterval(intervals[guildId]);
        delete intervals[guildId];
        console.log(`⏹️ Vérification arrêtée pour le serveur ${guildId}`);
    }
}

// ==================== GESTION DES COMMANDES ====================

/**
 * Gestionnaire d'interactions (commandes slash)
 */
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isCommand()) return;

    const { commandName } = interaction;
    const guildId = interaction.guildId;

    if (!guildId) {
        return interaction.reply({
            content: '❌ Cette commande ne peut être utilisée que dans un serveur.',
            ephemeral: true
        });
    }

    // Liste des commandes nécessitant les permissions administrateur
    const adminCommands = ['setup', 'setchannel', 'setusername', 'setinterval', 'setcolor', 'settitle', 'enable', 'disable'];
    
    if (adminCommands.includes(commandName)) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: '❌ Vous devez avoir la permission **Administrateur** pour utiliser cette commande.',
                ephemeral: true
            });
        }
    }

    try {
        switch (commandName) {
            case 'setup': {
                const channel = interaction.options.getChannel('channel', true);
                const username = interaction.options.getString('username', true).replace('@', '').trim();
                
                if (!username || username.length === 0) {
                    return interaction.reply({
                        content: '❌ Le nom d\'utilisateur TikTok ne peut pas être vide.',
                        ephemeral: true
                    });
                }

                if (!channel.isTextBased()) {
                    return interaction.reply({
                        content: '❌ Le canal doit être un canal texte.',
                        ephemeral: true
                    });
                }

                const guildConfig = getGuildConfig(guildId);
                guildConfig.channelId = channel.id;
                guildConfig.tiktokUsername = username;
                guildConfig.enabled = true;
                saveConfig();

                await interaction.reply({
                    content: `✅ **Configuration terminée !**\n\n📺 **Canal:** ${channel}\n👤 **Compte TikTok:** @${guildConfig.tiktokUsername}\n\nLe bot va maintenant surveiller ce compte automatiquement.`,
                    ephemeral: true
                });

                // Démarrer la vérification
                startChecking(guildId);
                
                // Vérifier immédiatement
                await checkForNewVideo(guildId, true);
                break;
            }

            case 'setchannel': {
                const channel = interaction.options.getChannel('channel', true);
                
                if (!channel.isTextBased()) {
                    return interaction.reply({
                        content: '❌ Le canal doit être un canal texte.',
                        ephemeral: true
                    });
                }

                const guildConfig = getGuildConfig(guildId);
                guildConfig.channelId = channel.id;
                saveConfig();

                await interaction.reply({
                    content: `✅ Canal défini sur ${channel}`,
                    ephemeral: true
                });

                // Redémarrer la vérification avec le nouveau canal
                startChecking(guildId);
                break;
            }

            case 'setusername': {
                const username = interaction.options.getString('username', true).replace('@', '').trim();
                
                if (!username || username.length === 0) {
                    return interaction.reply({
                        content: '❌ Le nom d\'utilisateur TikTok ne peut pas être vide.',
                        ephemeral: true
                    });
                }

                const guildConfig = getGuildConfig(guildId);
                guildConfig.tiktokUsername = username;
                guildConfig.lastVideoId = null; // Réinitialiser pour détecter la prochaine vidéo
                saveConfig();

                await interaction.reply({
                    content: `✅ Compte TikTok défini sur @${guildConfig.tiktokUsername}`,
                    ephemeral: true
                });

                // Redémarrer la vérification
                startChecking(guildId);
                break;
            }

            case 'setinterval': {
                const minutes = interaction.options.getInteger('minutes', true);
                
                if (minutes < 1 || minutes > 60) {
                    return interaction.reply({
                        content: '❌ L\'intervalle doit être entre **1** et **60** minutes.',
                        ephemeral: true
                    });
                }

                const guildConfig = getGuildConfig(guildId);
                guildConfig.checkInterval = minutes * 60000;
                saveConfig();

                await interaction.reply({
                    content: `✅ Intervalle de vérification défini sur **${minutes} minute(s)**`,
                    ephemeral: true
                });

                // Redémarrer la vérification avec le nouvel intervalle
                startChecking(guildId);
                break;
            }

            case 'setcolor': {
                const color = interaction.options.getString('color', true).trim();
                
                if (!isValidHexColor(color)) {
                    return interaction.reply({
                        content: '❌ Format de couleur invalide. Utilisez un code hexadécimal (ex: `#FF4500`).',
                        ephemeral: true
                    });
                }

                const guildConfig = getGuildConfig(guildId);
                guildConfig.embedColor = color;
                saveConfig();

                await interaction.reply({
                    content: `✅ Couleur de l'embed définie sur \`${color}\``,
                    ephemeral: true
                });
                break;
            }

            case 'settitle': {
                const title = interaction.options.getString('title', true).trim();
                
                if (!title || title.length === 0) {
                    return interaction.reply({
                        content: '❌ Le titre ne peut pas être vide.',
                        ephemeral: true
                    });
                }

                if (title.length > 256) {
                    return interaction.reply({
                        content: '❌ Le titre ne peut pas dépasser 256 caractères.',
                        ephemeral: true
                    });
                }

                const guildConfig = getGuildConfig(guildId);
                guildConfig.embedTitle = title;
                saveConfig();

                await interaction.reply({
                    content: `✅ Titre de l'embed défini sur "${title}"`,
                    ephemeral: true
                });
                break;
            }

            case 'enable': {
                const guildConfig = getGuildConfig(guildId);
                
                if (!guildConfig.channelId || !guildConfig.tiktokUsername) {
                    return interaction.reply({
                        content: '❌ Veuillez d\'abord configurer le bot avec `/setup`',
                        ephemeral: true
                    });
                }

                guildConfig.enabled = true;
                saveConfig();
                startChecking(guildId);

                await interaction.reply({
                    content: '✅ **Bot activé !** Le bot va maintenant surveiller le compte TikTok.',
                    ephemeral: true
                });
                break;
            }

            case 'disable': {
                const guildConfig = getGuildConfig(guildId);
                guildConfig.enabled = false;
                saveConfig();
                stopChecking(guildId);

                await interaction.reply({
                    content: '✅ **Bot désactivé !** La surveillance est maintenant arrêtée.',
                    ephemeral: true
                });
                break;
            }

            case 'status': {
                const guildConfig = getGuildConfig(guildId);
                const statusEmbed = new EmbedBuilder()
                    .setColor(guildConfig.enabled ? '#00FF00' : '#FF0000')
                    .setTitle('📊 Statut du Bot TikTok')
                    .addFields(
                        { 
                            name: '🟢 État', 
                            value: guildConfig.enabled ? '✅ Activé' : '❌ Désactivé', 
                            inline: true 
                        },
                        { 
                            name: '📺 Canal', 
                            value: guildConfig.channelId ? `<#${guildConfig.channelId}>` : '❌ Non défini', 
                            inline: true 
                        },
                        { 
                            name: '👤 Compte TikTok', 
                            value: guildConfig.tiktokUsername ? `@${guildConfig.tiktokUsername}` : '❌ Non défini', 
                            inline: true 
                        },
                        { 
                            name: '⏱️ Intervalle', 
                            value: `${guildConfig.checkInterval / 60000} minute(s)`, 
                            inline: true 
                        },
                        { 
                            name: '🎨 Couleur', 
                            value: `\`${guildConfig.embedColor}\``, 
                            inline: true 
                        },
                        { 
                            name: '📝 Titre', 
                            value: guildConfig.embedTitle || 'Non défini', 
                            inline: true 
                        },
                        {
                            name: '🆔 Dernière vidéo',
                            value: guildConfig.lastVideoId ? `\`${guildConfig.lastVideoId}\`` : 'Aucune',
                            inline: false
                        }
                    )
                    .setTimestamp()
                    .setFooter({ text: 'TikTok Bot' });

                await interaction.reply({ embeds: [statusEmbed], ephemeral: true });
                break;
            }

            case 'check': {
                const guildConfig = getGuildConfig(guildId);
                
                if (!guildConfig.enabled || !guildConfig.channelId || !guildConfig.tiktokUsername) {
                    return interaction.reply({
                        content: '❌ Le bot n\'est pas configuré. Utilisez `/setup` pour le configurer.',
                        ephemeral: true
                    });
                }

                await interaction.reply({ 
                    content: '🔍 Vérification en cours...', 
                    ephemeral: true 
                });
                
                await checkForNewVideo(guildId, true);
                
                await interaction.followUp({ 
                    content: '✅ Vérification terminée !', 
                    ephemeral: true 
                });
                break;
            }

            case 'help': {
                const helpEmbed = new EmbedBuilder()
                    .setColor('#0099FF')
                    .setTitle('📚 Guide des Commandes - TikTok Bot')
                    .setDescription('Voici toutes les commandes disponibles pour configurer et utiliser le bot.')
                    .addFields(
                        { 
                            name: '⚙️ Configuration', 
                            value: '`/setup` - Configurer le bot (canal + compte TikTok)\n`/setchannel` - Définir le canal de notification\n`/setusername` - Définir le compte TikTok à surveiller\n`/setinterval` - Définir l\'intervalle de vérification (1-60 min)\n`/setcolor` - Définir la couleur de l\'embed (hex)\n`/settitle` - Définir le titre de l\'embed' 
                        },
                        { 
                            name: '🎮 Contrôle', 
                            value: '`/enable` - Activer le bot\n`/disable` - Désactiver le bot\n`/check` - Vérifier manuellement\n`/status` - Voir le statut actuel\n`/help` - Afficher cette aide' 
                        }
                    )
                    .addFields(
                        {
                            name: 'ℹ️ Informations',
                            value: '• Les commandes de configuration nécessitent la permission **Administrateur**\n• Le bot vérifie automatiquement les nouvelles vidéos selon l\'intervalle configuré\n• Utilisez `/status` pour voir la configuration actuelle',
                            inline: false
                        }
                    )
                    .setFooter({ text: 'TikTok Bot • Version 1.0.0' })
                    .setTimestamp();

                await interaction.reply({ embeds: [helpEmbed], ephemeral: true });
                break;
            }

            default:
                await interaction.reply({
                    content: '❌ Commande inconnue. Utilisez `/help` pour voir la liste des commandes.',
                    ephemeral: true
                });
        }
    } catch (error) {
        console.error(`❌ Erreur lors de l'exécution de la commande ${commandName}:`, error);
        
        const errorMessage = error.message || 'Une erreur inconnue est survenue';
        await interaction.reply({
            content: `❌ Une erreur est survenue lors de l'exécution de la commande.\n\`\`\`${errorMessage}\`\`\``,
            ephemeral: true
        }).catch(() => {
            // Si la réponse a déjà été envoyée, utiliser followUp
            interaction.followUp({
                content: `❌ Une erreur est survenue: \`${errorMessage}\``,
                ephemeral: true
            }).catch(() => {});
        });
    }
});

// ==================== DÉFINITION DES COMMANDES ====================

const commands = [
    new SlashCommandBuilder()
        .setName('setup')
        .setDescription('⚙️ Configurer le bot (canal + compte TikTok)')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Le canal où envoyer les vidéos')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('username')
                .setDescription('Le nom d\'utilisateur TikTok (sans @)')
                .setRequired(true)
                .setMinLength(1)
                .setMaxLength(30)),
    
    new SlashCommandBuilder()
        .setName('setchannel')
        .setDescription('📺 Définir le canal de notification')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Le canal où envoyer les vidéos')
                .setRequired(true)),
    
    new SlashCommandBuilder()
        .setName('setusername')
        .setDescription('👤 Définir le compte TikTok à surveiller')
        .addStringOption(option =>
            option.setName('username')
                .setDescription('Le nom d\'utilisateur TikTok (sans @)')
                .setRequired(true)
                .setMinLength(1)
                .setMaxLength(30)),
    
    new SlashCommandBuilder()
        .setName('setinterval')
        .setDescription('⏱️ Définir l\'intervalle de vérification (1-60 minutes)')
        .addIntegerOption(option =>
            option.setName('minutes')
                .setDescription('Nombre de minutes entre chaque vérification')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(60)),
    
    new SlashCommandBuilder()
        .setName('setcolor')
        .setDescription('🎨 Définir la couleur de l\'embed (format hex: #FF4500)')
        .addStringOption(option =>
            option.setName('color')
                .setDescription('Code couleur hexadécimal (ex: #FF4500)')
                .setRequired(true)
                .setMaxLength(7)),
    
    new SlashCommandBuilder()
        .setName('settitle')
        .setDescription('📝 Définir le titre de l\'embed')
        .addStringOption(option =>
            option.setName('title')
                .setDescription('Le titre à afficher')
                .setRequired(true)
                .setMinLength(1)
                .setMaxLength(256)),
    
    new SlashCommandBuilder()
        .setName('enable')
        .setDescription('🟢 Activer le bot'),
    
    new SlashCommandBuilder()
        .setName('disable')
        .setDescription('🔴 Désactiver le bot'),
    
    new SlashCommandBuilder()
        .setName('status')
        .setDescription('📊 Afficher le statut de la configuration'),
    
    new SlashCommandBuilder()
        .setName('check')
        .setDescription('🔍 Vérifier manuellement s\'il y a une nouvelle vidéo'),
    
    new SlashCommandBuilder()
        .setName('help')
        .setDescription('📚 Afficher l\'aide des commandes')
].map(command => command.toJSON());

// ==================== ÉVÉNEMENTS DU CLIENT ====================

/**
 * Événement déclenché lorsque le bot est prêt
 */
client.once('ready', async () => {
    console.log(`\n✅ Bot connecté en tant que ${client.user.tag}`);
    console.log(`📊 Servant ${client.guilds.cache.size} serveur(s)\n`);
    
    // Enregistrer les commandes
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    try {
        console.log('🔄 Enregistrement des commandes slash...');
        await rest.put(
            Routes.applicationCommands(client.user.id), 
            { body: commands }
        );
        console.log(`✅ ${commands.length} commande(s) enregistrée(s) avec succès !\n`);
    } catch (error) {
        console.error('❌ Erreur lors de l\'enregistrement des commandes:', error);
    }

    // Démarrer les vérifications pour chaque serveur configuré
    client.guilds.cache.forEach(guild => {
        const guildConfig = getGuildConfig(guild.id);
        if (guildConfig && guildConfig.enabled) {
            startChecking(guild.id);
        }
    });
});

/**
 * Événement déclenché lorsque le bot rejoint un serveur
 */
client.on('guildCreate', (guild) => {
    console.log(`➕ Ajouté au serveur: ${guild.name} (${guild.id})`);
});

/**
 * Événement déclenché lorsque le bot quitte un serveur
 */
client.on('guildDelete', (guild) => {
    console.log(`➖ Retiré du serveur: ${guild.name} (${guild.id})`);
    stopChecking(guild.id);
});

/**
 * Gestion des erreurs non capturées
 */
client.on('error', (error) => {
    console.error('❌ Erreur Discord.js:', error);
});

process.on('unhandledRejection', (error) => {
    console.error('❌ Erreur non gérée:', error);
});

process.on('SIGINT', () => {
    console.log('\n🛑 Arrêt du bot...');
    // Arrêter tous les intervalles
    Object.keys(intervals).forEach(guildId => {
        stopChecking(guildId);
    });
    client.destroy();
    process.exit(0);
});

// ==================== INITIALISATION ====================

// Charger la configuration au démarrage
loadConfig();

// Démarrer le bot
client.login(TOKEN).catch(error => {
    console.error('❌ Erreur lors de la connexion au Discord:', error.message);
    console.error('💡 Vérifiez que votre token est correct dans le fichier .env');
    process.exit(1);
});
