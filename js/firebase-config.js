/* ===== MYSTIPOKE - CONFIGURATION FIREBASE ===== */

/**
 * Configuration et gestion Firebase
 */
const FirebaseConfig = {
    // Configuration Firebase
    config: {
        apiKey: "AIzaSyAhbn2Yd3J2fmTPTJUodFu6rS4a1m4BmpU",
        authDomain: "mystipoke-d7f85.firebaseapp.com",
        databaseURL: "https://mystipoke-d7f85-default-rtdb.europe-west1.firebasedatabase.app",
        projectId: "mystipoke-d7f85",
        storageBucket: "mystipoke-d7f85.firebasestorage.app",
        messagingSenderId: "462459645637",
        appId: "1:462459645637:web:ebe685c6be1f530a80caac"
    },
    
    // Instances Firebase
    app: null,
    auth: null,
    db: null,
    firestore: null,
    
    // État de connexion
    isInitialized: false,
    isConnected: false,
    
    /**
     * Initialiser Firebase
     */
    async initialize() {
        try {
            console.log('🔥 Initialisation de Firebase...');
            
            // Vérifier si Firebase est disponible
            if (typeof firebase === 'undefined') {
                throw new Error('Firebase SDK non chargé');
            }
            
            // Initialiser l'application Firebase
            this.app = firebase.initializeApp(this.config);
            this.auth = firebase.auth();
            this.db = firebase.database();
            
            // Optionnel: Firestore pour les données complexes
            try {
                this.firestore = firebase.firestore();
            } catch (error) {
                console.warn('Firestore non disponible:', error);
            }
            
            // Configurer la persistance
            await this.setupPersistence();
            
            // Configurer les listeners
            this.setupConnectionListener();
            this.setupAuthListener();
            
            // Marquer comme initialisé
            this.isInitialized = true;
            
            console.log('✅ Firebase initialisé avec succès');
            Utils.showToast('🔥 Connexion à l\'univers Pokémon établie !', 'success');
            
        } catch (error) {
            console.error('❌ Erreur initialisation Firebase:', error);
            
            // Mode dégradé sans Firebase
            this.handleInitializationError(error);
            throw error;
        }
    },
    
    /**
     * Configuration de la persistance
     */
    async setupPersistence() {
        try {
            // Persistance pour l'authentification
            await this.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
            
            // Configuration de la base de données
            this.db.goOnline();
            
            console.log('💾 Persistance configurée');
            
        } catch (error) {
            console.warn('⚠️ Erreur configuration persistance:', error);
        }
    },
    
    /**
     * Écouter l'état de connexion
     */
    setupConnectionListener() {
        const connectedRef = this.db.ref('.info/connected');
        
        connectedRef.on('value', (snapshot) => {
            const isConnected = snapshot.val();
            this.isConnected = isConnected;
            
            if (isConnected) {
                console.log('🌐 Connecté à Firebase');
                UIManager.updateOnlineStatus(true);
                
                // Synchroniser les données en attente
                this.syncPendingData();
                
            } else {
                console.log('📴 Déconnecté de Firebase');
                UIManager.updateOnlineStatus(false);
            }
        });
    },
    
    /**
     * Écouter les changements d'authentification
     */
    setupAuthListener() {
        this.auth.onAuthStateChanged((user) => {
            if (user) {
                console.log('👤 Utilisateur connecté:', user.uid);
                MystiPoke.currentUser = user;
                
                // Configurer la présence utilisateur
                this.setupUserPresence(user);
                
                // Charger les données utilisateur
                Auth.loadPlayerStats();
                
                // Afficher le menu principal
                UIManager.showMenuScreen();
                
            } else {
                console.log('👤 Utilisateur déconnecté');
                MystiPoke.currentUser = null;
                
                // Nettoyer la présence
                this.cleanupUserPresence();
                
                // Afficher l'écran d'authentification
                UIManager.showAuthScreen();
            }
        });
    },
    
    /**
     * Configuration de la présence utilisateur
     */
    setupUserPresence(user) {
        if (!this.isConnected) return;
        
        const userRef = this.db.ref(`/users/${user.uid}`);
        const presenceRef = this.db.ref(`/presence/${user.uid}`);
        
        // Données de présence
        const presenceData = {
            online: true,
            lastSeen: firebase.database.ServerValue.TIMESTAMP,
            username: user.displayName || user.email.split('@')[0],
            status: 'active',
            currentRoom: MystiPoke.currentRoom || null,
            version: MystiPoke.VERSION
        };
        
        // Définir comme en ligne
        presenceRef.set(presenceData);
        
        // Définir comme hors ligne à la déconnexion
        presenceRef.onDisconnect().set({
            ...presenceData,
            online: false,
            status: 'offline',
            currentRoom: null
        });
        
        // Sauvegarder les infos utilisateur
        userRef.set({
            uid: user.uid,
            email: user.email,
            username: user.displayName || user.email.split('@')[0],
            createdAt: firebase.database.ServerValue.TIMESTAMP,
            lastLogin: firebase.database.ServerValue.TIMESTAMP,
            version: MystiPoke.VERSION
        });
        
        console.log('👥 Présence utilisateur configurée');
    },
    
    /**
     * Nettoyer la présence utilisateur
     */
    cleanupUserPresence() {
        if (!MystiPoke.currentUser || !this.isConnected) return;
        
        const presenceRef = this.db.ref(`/presence/${MystiPoke.currentUser.uid}`);
        
        presenceRef.set({
            online: false,
            lastSeen: firebase.database.ServerValue.TIMESTAMP,
            username: MystiPoke.currentUser.displayName || MystiPoke.currentUser.email.split('@')[0],
            status: 'offline',
            currentRoom: null
        });
    },
    
    /**
     * Synchroniser les données en attente
     */
    async syncPendingData() {
        try {
            // Synchroniser les statistiques en attente
            const pendingStats = MystiPoke.OfflineManager?.getOfflineData('stats');
            if (pendingStats && MystiPoke.currentUser) {
                await this.updateUserStats(MystiPoke.currentUser.uid, pendingStats.data);
                console.log('📊 Statistiques synchronisées');
            }
            
            // Synchroniser d'autres données en attente
            // ...
            
        } catch (error) {
            console.error('❌ Erreur synchronisation:', error);
        }
    },
    
    /**
     * Mettre à jour les statistiques utilisateur
     */
    async updateUserStats(userId, stats) {
        if (!this.isConnected) {
            // Sauvegarder en mode hors ligne
            MystiPoke.OfflineManager?.saveOfflineData('stats', stats);
            return;
        }
        
        try {
            await this.db.ref(`/users/${userId}/stats`).set({
                ...stats,
                lastUpdated: firebase.database.ServerValue.TIMESTAMP
            });
            
        } catch (error) {
            console.error('❌ Erreur mise à jour stats:', error);
            throw error;
        }
    },
    
    /**
     * Créer une référence de salle
     */
    createRoomRef(roomId) {
        return this.db.ref(`/rooms/${roomId}`);
    },
    
    /**
     * Créer une référence de chat
     */
    createChatRef(roomId) {
        return this.db.ref(`/rooms/${roomId}/chat`);
    },
    
    /**
     * Créer une référence d'état de jeu
     */
    createGameStateRef(roomId) {
        return this.db.ref(`/rooms/${roomId}/gameState`);
    },
    
    /**
     * Obtenir les salles disponibles
     */
    async getAvailableRooms() {
        if (!this.isConnected) {
            throw new Error('Pas de connexion Firebase');
        }
        
        try {
            const snapshot = await this.db.ref('/rooms').once('value');
            return snapshot.val() || {};
            
        } catch (error) {
            console.error('❌ Erreur récupération salles:', error);
            throw error;
        }
    },
    
    /**
     * Obtenir les statistiques du lobby
     */
    async getLobbyStats() {
        if (!this.isConnected) {
            return {
                onlinePlayers: 0,
                activeRooms: 0,
                activeGames: 0,
                activeTournaments: 0
            };
        }
        
        try {
            const [presenceSnapshot, roomsSnapshot] = await Promise.all([
                this.db.ref('/presence').once('value'),
                this.db.ref('/rooms').once('value')
            ]);
            
            const presence = presenceSnapshot.val() || {};
            const rooms = roomsSnapshot.val() || {};
            
            const onlinePlayers = Object.values(presence).filter(p => p.online).length;
            const activeRooms = Object.values(rooms).filter(r => r.status === 'waiting').length;
            const activeGames = Object.values(rooms).filter(r => r.status === 'playing').length;
            const activeTournaments = Object.values(rooms).filter(r => r.type === 'tournament').length;
            
            return {
                onlinePlayers,
                activeRooms,
                activeGames,
                activeTournaments
            };
            
        } catch (error) {
            console.error('❌ Erreur stats lobby:', error);
            return {
                onlinePlayers: 0,
                activeRooms: 0,
                activeGames: 0,
                activeTournaments: 0
            };
        }
    },
    
    /**
     * Écrire un message système dans le chat
     */
    async sendSystemMessage(roomId, message) {
        if (!this.isConnected) return;
        
        try {
            await this.createChatRef(roomId).push({
                message: message,
                timestamp: firebase.database.ServerValue.TIMESTAMP,
                type: 'system'
            });
            
        } catch (error) {
            console.error('❌ Erreur message système:', error);
        }
    },
    
    /**
     * Nettoyer les salles expirées
     */
    async cleanupExpiredRooms() {
        if (!this.isConnected) return;
        
        try {
            const snapshot = await this.db.ref('/rooms').once('value');
            const rooms = snapshot.val() || {};
            const now = Date.now();
            const ROOM_EXPIRY = 24 * 60 * 60 * 1000; // 24 heures
            
            for (const [roomId, room] of Object.entries(rooms)) {
                const roomAge = now - room.createdAt;
                const isEmpty = !room.players || Object.keys(room.players).length === 0;
                
                if (roomAge > ROOM_EXPIRY || (isEmpty && roomAge > 60 * 60 * 1000)) {
                    await this.db.ref(`/rooms/${roomId}`).remove();
                    console.log(`🗑️ Salle expirée supprimée: ${roomId}`);
                }
            }
            
        } catch (error) {
            console.error('❌ Erreur nettoyage salles:', error);
        }
    },
    
    /**
     * Gestion des erreurs d'initialisation
     */
    handleInitializationError(error) {
        console.warn('🔄 Mode dégradé activé (sans Firebase)');
        
        // Simuler les APIs Firebase pour le mode hors ligne
        this.createMockFirebase();
        
        Utils.showToast('⚠️ Mode hors ligne activé. Fonctionnalités limitées.', 'warning');
    },
    
    /**
     * Créer une simulation Firebase pour le mode hors ligne
     */
    createMockFirebase() {
        // Mock de l'authentification
        this.auth = {
            onAuthStateChanged: (callback) => {
                // Simuler un utilisateur démo
                setTimeout(() => {
                    callback(null); // Pas d'utilisateur connecté
                }, 100);
            },
            signInWithEmailAndPassword: () => Promise.reject(new Error('Mode hors ligne')),
            createUserWithEmailAndPassword: () => Promise.reject(new Error('Mode hors ligne')),
            signOut: () => Promise.resolve(),
            setPersistence: () => Promise.resolve()
        };
        
        // Mock de la base de données
        this.db = {
            ref: () => ({
                on: () => {},
                off: () => {},
                once: () => Promise.resolve({ val: () => null }),
                set: () => Promise.reject(new Error('Mode hors ligne')),
                push: () => Promise.reject(new Error('Mode hors ligne')),
                remove: () => Promise.reject(new Error('Mode hors ligne')),
                onDisconnect: () => ({ set: () => {} })
            }),
            goOnline: () => {},
            goOffline: () => {}
        };
        
        this.isInitialized = true;
        this.isConnected = false;
    },
    
    /**
     * Vérifier la santé de Firebase
     */
    async checkHealth() {
        if (!this.isInitialized) return false;
        
        try {
            await this.db.ref('.info/connected').once('value');
            return true;
        } catch (error) {
            return false;
        }
    },
    
    /**
     * Reconnecter à Firebase
     */
    async reconnect() {
        try {
            this.db.goOffline();
            await new Promise(resolve => setTimeout(resolve, 1000));
            this.db.goOnline();
            
            console.log('🔄 Reconnexion Firebase tentée');
            
        } catch (error) {
            console.error('❌ Erreur reconnexion:', error);
        }
    },
    
    /**
     * Obtenir les informations de configuration
     */
    getConfig() {
        return {
            isInitialized: this.isInitialized,
            isConnected: this.isConnected,
            projectId: this.config.projectId,
            version: MystiPoke.VERSION
        };
    }
};

// Nettoyer les salles expirées toutes les heures
setInterval(() => {
    if