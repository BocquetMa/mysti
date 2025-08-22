/* ===== MYSTIPOKE - APPLICATION PRINCIPALE ===== */

/**
 * Application principale MystiPoke
 * Gère l'initialisation et la coordination des modules
 */

// État global de l'application
window.MystiPoke = {
    // Configuration
    VERSION: '2.0.0',
    DEBUG: false,
    
    // État de l'application
    isInitialized: false,
    currentUser: null,
    currentRoom: null,
    
    // Modules
    modules: {
        auth: null,
        ui: null,
        game: null,
        multiplayer: null,
        pokemon: null,
        utils: null,
        specialPowers: null
    },
    
    // État du jeu
    gameState: {
        currentTheme: null,
        currentTurn: 1,
        currentPokemons: [],
        team1: [],
        team2: [],
        turnCount: 0,
        selectedPokemon: null,
        isMultiplayer: false,
        gameId: null,
        players: {},
        timer: null,
        timeRemaining: 30,
        isGameStarted: false,
        specialPowersUsed: 0,
        maxSpecialPowers: 3,
        gameStats: {
            wins: 0,
            games: 0,
            winRate: 0,
            level: 'Débutant'
        }
    },
    
    // Configuration des thèmes
    themes: [
        { 
            name: "Types", 
            icon: "🔥", 
            color: "#ff6b6b", 
            description: "Découvrez les types élémentaires des Pokémon mystérieux",
            difficulty: "Facile"
        },
        { 
            name: "Génération", 
            icon: "🎮", 
            color: "#4ecdc4", 
            description: "Devinez de quelle génération viennent ces créatures légendaires",
            difficulty: "Moyen"
        },
        { 
            name: "Habitat", 
            icon: "🌍", 
            color: "#45b7d1", 
            description: "Trouvez où vivent ces Pokémon dans la nature",
            difficulty: "Moyen"
        },
        { 
            name: "Silhouette", 
            icon: "👤", 
            color: "#96ceb4", 
            description: "Identifiez la forme mystérieuse des Pokémon",
            difficulty: "Difficile"
        },
        { 
            name: "Statistiques", 
            icon: "📊", 
            color: "#feca57", 
            description: "Évaluez la puissance cachée des créatures",
            difficulty: "Difficile"
        },
        { 
            name: "Poids & Taille", 
            icon: "⚖️", 
            color: "#a29bfe", 
            description: "Estimez les dimensions mystérieuses des Pokémon",
            difficulty: "Expert"
        }
    ],
    
    // Configuration des pouvoirs spéciaux
    specialPowers: {
        vision: { name: "Vision Mystique", icon: "🔍", cooldown: 3 },
        time: { name: "Temps Suspendu", icon: "⏰", cooldown: 2 },
        reroll: { name: "Nouvelle Chance", icon: "🎲", cooldown: 4 },
        intuition: { name: "Intuition", icon: "🔮", cooldown: 5 }
    }
};

/**
 * Initialisation de l'application
 */
async function initializeApp() {
    try {
        console.log(`🎮 Initialisation de MystiPoke v${MystiPoke.VERSION}`);
        
        // Afficher le chargeur initial
        showInitialLoader();
        
        // Initialiser les particules
        initParticles();
        
        // Initialiser Firebase
        await FirebaseConfig.initialize();
        
        // Initialiser les modules dans l'ordre
        await initializeModules();
        
        // Configurer les événements
        setupEventListeners();
        
        // Vérifier les paramètres d'URL
        handleURLParameters();
        
        // Marquer comme initialisé
        MystiPoke.isInitialized = true;
        
        // Cacher le chargeur initial
        hideInitialLoader();
        
        console.log('✅ MystiPoke initialisé avec succès !');
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation:', error);
        Utils.showToast('❌ Erreur d\'initialisation. Mode démo activé.', 'error');
        
        // Activer le mode démo en cas d'erreur
        Auth.startDemoMode();
        hideInitialLoader();
    }
}

/**
 * Initialisation des modules
 */
async function initializeModules() {
    try {
        // Modules essentiels d'abord
        MystiPoke.modules.utils = Utils;
        MystiPoke.modules.ui = UIManager;
        
        // Modules de jeu
        MystiPoke.modules.auth = Auth;
        MystiPoke.modules.pokemon = PokemonAPI;
        MystiPoke.modules.game = GameLogic;
        MystiPoke.modules.multiplayer = Multiplayer;
        MystiPoke.modules.specialPowers = SpecialPowers;
        
        console.log('📦 Tous les modules chargés');
        
    } catch (error) {
        console.error('❌ Erreur chargement modules:', error);
        throw error;
    }
}

/**
 * Configuration des événements globaux
 */
function setupEventListeners() {
    // Événements DOM
    document.addEventListener('DOMContentLoaded', onDOMReady);
    window.addEventListener('load', onWindowLoad);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    
    // Événements de visibilité
    document.addEventListener('visibilitychange', onVisibilityChange);
    
    // Événements responsive
    window.addEventListener('resize', Utils.debounce(onResize, 250));
    window.addEventListener('orientationchange', onOrientationChange);
    
    // Raccourcis clavier globaux
    document.addEventListener('keydown', onGlobalKeyDown);
    
    // Événements de performance
    window.addEventListener('error', onGlobalError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    
    console.log('⌨️ Événements globaux configurés');
}

/**
 * Gestionnaire DOM Ready
 */
function onDOMReady() {
    console.log('📄 DOM chargé');
    
    // Vérifier les fonctionnalités du navigateur
    checkBrowserSupport();
    
    // Initialiser les éléments UI de base
    UIManager.initializeBaseElements();
}

/**
 * Gestionnaire Window Load
 */
function onWindowLoad() {
    console.log('🌐 Fenêtre chargée');
    
    // Optimisations post-chargement
    optimizePerformance();
    
    // Précharger les ressources
    preloadResources();
}

/**
 * Gestionnaire Before Unload
 */
function onBeforeUnload(event) {
    if (MystiPoke.currentRoom && MystiPoke.gameState.isGameStarted) {
        event.preventDefault();
        event.returnValue = 'Vous êtes en cours de partie. Êtes-vous sûr de vouloir quitter ?';
        return event.returnValue;
    }
}

/**
 * Gestionnaire connexion réseau
 */
function onOnline() {
    console.log('🌐 Connexion rétablie');
    Utils.showToast('🌐 Connexion rétablie !', 'success');
    UIManager.updateOnlineStatus(true);
}

/**
 * Gestionnaire déconnexion réseau
 */
function onOffline() {
    console.log('📴 Connexion perdue');
    Utils.showToast('📴 Connexion perdue. Mode hors ligne activé.', 'warning');
    UIManager.updateOnlineStatus(false);
}

/**
 * Gestionnaire changement de visibilité
 */
function onVisibilityChange() {
    if (document.hidden) {
        // Page cachée - optimiser
        pauseNonEssentialAnimations();
    } else {
        // Page visible - reprendre
        resumeAnimations();
    }
}

/**
 * Gestionnaire redimensionnement
 */
function onResize() {
    // Ajuster l'interface selon la taille
    UIManager.handleResize();
    
    // Mettre à jour les particules
    updateParticlesCount();
}

/**
 * Gestionnaire changement d'orientation
 */
function onOrientationChange() {
    setTimeout(() => {
        UIManager.handleOrientationChange();
    }, 100);
}

/**
 * Gestionnaire raccourcis clavier globaux
 */
function onGlobalKeyDown(event) {
    // Empêcher les raccourcis pendant la saisie
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
    }
    
    switch (event.key) {
        case 'Escape':
            UIManager.closeAllModals();
            break;
            
        case 'Enter':
            if (document.getElementById('confirmModal').style.display === 'flex') {
                GameLogic.confirmSelection();
            }
            break;
            
        case ' ':
            if (MystiPoke.gameState.isGameStarted && !MystiPoke.gameState.isMultiplayer) {
                event.preventDefault();
                GameLogic.pauseGame();
            }
            break;
            
        case 'h':
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                UIManager.showGameRules();
            }
            break;
            
        case 'F12':
            if (MystiPoke.DEBUG) {
                event.preventDefault();
                console.log('🐛 Debug Info:', {
                    gameState: MystiPoke.gameState,
                    currentUser: MystiPoke.currentUser,
                    currentRoom: MystiPoke.currentRoom,
                    modules: MystiPoke.modules
                });
            }
            break;
    }
}

/**
 * Gestionnaire erreurs globales
 */
function onGlobalError(event) {
    console.error('🚨 Erreur globale:', event.error);
    
    if (MystiPoke.DEBUG) {
        Utils.showToast(`❌ Erreur: ${event.error.message}`, 'error');
    }
    
    // Logger l'erreur pour debugging
    logError('global_error', event.error);
}

/**
 * Gestionnaire promesses rejetées
 */
function onUnhandledRejection(event) {
    console.error('🚨 Promesse rejetée:', event.reason);
    
    if (MystiPoke.DEBUG) {
        Utils.showToast(`❌ Erreur async: ${event.reason}`, 'error');
    }
    
    // Logger l'erreur
    logError('unhandled_rejection', event.reason);
}

/**
 * Vérification du support navigateur
 */
function checkBrowserSupport() {
    const features = {
        localStorage: typeof Storage !== 'undefined',
        webGL: !!window.WebGLRenderingContext,
        serviceWorker: 'serviceWorker' in navigator,
        notification: 'Notification' in window,
        geolocation: 'geolocation' in navigator,
        vibration: 'vibrate' in navigator
    };
    
    console.log('🔍 Support navigateur:', features);
    
    // Vérifications critiques
    if (!features.localStorage) {
        Utils.showToast('⚠️ LocalStorage non supporté. Certaines fonctionnalités seront limitées.', 'warning');
    }
}

/**
 * Optimisations de performance
 */
function optimizePerformance() {
    // Lazy loading des images
    setupLazyLoading();
    
    // Optimisation du scroll
    setupScrollOptimization();
    
    // Préchargement intelligent
    setupIntelligentPreloading();
    
    console.log('⚡ Optimisations de performance appliquées');
}

/**
 * Configuration du lazy loading
 */
function setupLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

/**
 * Optimisation du scroll
 */
function setupScrollOptimization() {
    let isScrolling = false;
    
    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            window.requestAnimationFrame(() => {
                // Logique de scroll optimisée
                isScrolling = false;
            });
            isScrolling = true;
        }
    }, { passive: true });
}

/**
 * Préchargement intelligent
 */
function setupIntelligentPreloading() {
    // Précharger les ressources critiques
    const criticalResources = [
        './assets/sounds/notification.mp3',
        './assets/images/logo.png'
    ];
    
    criticalResources.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = resource;
        document.head.appendChild(link);
    });
}

/**
 * Préchargement des ressources
 */
function preloadResources() {
    // Précharger les sprites Pokémon communs
    const commonPokemonIds = [1, 4, 7, 25, 39, 52, 104, 133, 143, 150];
    
    commonPokemonIds.forEach(id => {
        const img = new Image();
        img.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
    });
    
    console.log('📦 Ressources préchargées');
}

/**
 * Gestion des paramètres d'URL
 */
function handleURLParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Rejoindre une salle via lien
    const roomId = urlParams.get('room');
    if (roomId) {
        console.log(`🔗 Lien de salle détecté: ${roomId}`);
        
        // Attendre que l'utilisateur soit connecté
        const checkUser = setInterval(() => {
            if (MystiPoke.currentUser) {
                clearInterval(checkUser);
                setTimeout(() => {
                    Multiplayer.joinRoomDirectly(roomId);
                }, 1000);
            }
        }, 500);
        
        // Timeout après 30 secondes
        setTimeout(() => {
            clearInterval(checkUser);
            Utils.showToast('⏰ Délai d\'attente dépassé pour rejoindre la salle', 'warning');
        }, 30000);
    }
    
    // Mode debug
    if (urlParams.get('debug') === 'true') {
        MystiPoke.DEBUG = true;
        console.log('🐛 Mode debug activé');
    }
}

/**
 * Initialisation des particules
 */
function initParticles() {
    const particles = document.getElementById('particles');
    const pokemonEmojis = ['⚡', '🔥', '💧', '🌿', '🌟', '⭐', '✨', '💎', '🎯', '🎮'];
    
    // Créer les particules initiales
    createInitialParticles();
    
    // Créer des particules périodiquement
    setInterval(() => {
        if (particles.children.length < getMaxParticles()) {
            createParticle();
        }
    }, 2000);
    
    function createInitialParticles() {
        const initialCount = Math.min(8, getMaxParticles());
        for (let i = 0; i < initialCount; i++) {
            setTimeout(() => createParticle(), i * 500);
        }
    }
    
    function createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = pokemonEmojis[Math.floor(Math.random() * pokemonEmojis.length)];
        particle.style.left = Math.random() * 100 + 'vw';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particle.style.opacity = Math.random() * 0.7 + 0.3;
        particle.style.fontSize = (Math.random() * 10 + 15) + 'px';
        
        particles.appendChild(particle);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.remove();
            }
        }, 20000);
    }
    
    function getMaxParticles() {
        const width = window.innerWidth;
        if (width < 768) return 5;
        if (width < 1200) return 10;
        return 15;
    }
}

/**
 * Mettre à jour le nombre de particules
 */
function updateParticlesCount() {
    const particles = document.getElementById('particles');
    const maxParticles = getMaxParticles();
    
    while (particles.children.length > maxParticles) {
        particles.removeChild(particles.lastChild);
    }
    
    function getMaxParticles() {
        const width = window.innerWidth;
        if (width < 768) return 5;
        if (width < 1200) return 10;
        return 15;
    }
}

/**
 * Mettre en pause les animations non essentielles
 */
function pauseNonEssentialAnimations() {
    document.querySelectorAll('.particle').forEach(p => {
        p.style.animationPlayState = 'paused';
    });
    
    document.querySelectorAll('.wheel').forEach(w => {
        w.style.animationPlayState = 'paused';
    });
}

/**
 * Reprendre les animations
 */
function resumeAnimations() {
    document.querySelectorAll('.particle').forEach(p => {
        p.style.animationPlayState = 'running';
    });
    
    document.querySelectorAll('.wheel').forEach(w => {
        w.style.animationPlayState = 'running';
    });
}

/**
 * Afficher le chargeur initial
 */
function showInitialLoader() {
    const loader = document.getElementById('initialLoader');
    if (loader) {
        loader.style.display = 'flex';
    }
}

/**
 * Cacher le chargeur initial
 */
function hideInitialLoader() {
    const loader = document.getElementById('initialLoader');
    if (loader) {
        setTimeout(() => {
            loader.style.animation = 'fadeOut 1s ease-out forwards';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 1000);
        }, 500);
    }
}

/**
 * Logger les erreurs pour debugging
 */
function logError(type, error) {
    const errorLog = {
        timestamp: new Date().toISOString(),
        type: type,
        message: error.message || error.toString(),
        stack: error.stack,
        userAgent: navigator.userAgent,
        url: window.location.href,
        gameState: MystiPoke.gameState
    };
    
    // Sauvegarder en localStorage pour debugging
    try {
        const errorLogs = JSON.parse(localStorage.getItem('mystipoke_error_logs') || '[]');
        errorLogs.push(errorLog);
        
        // Garder seulement les 50 dernières erreurs
        if (errorLogs.length > 50) {
            errorLogs.splice(0, errorLogs.length - 50);
        }
        
        localStorage.setItem('mystipoke_error_logs', JSON.stringify(errorLogs));
    } catch (e) {
        console.warn('Impossible de sauvegarder le log d\'erreur:', e);
    }
    
    if (MystiPoke.DEBUG) {
        console.table(errorLog);
    }
}

/**
 * Gestionnaire de performance
 */
const PerformanceManager = {
    metrics: {
        loadTime: 0,
        renderTime: 0,
        memoryUsage: 0
    },
    
    /**
     * Initialiser le monitoring de performance
     */
    init() {
        this.measureLoadTime();
        this.setupPerformanceObserver();
        this.monitorMemory();
    },
    
    /**
     * Mesurer le temps de chargement
     */
    measureLoadTime() {
        window.addEventListener('load', () => {
            const loadTime = performance.now();
            this.metrics.loadTime = loadTime;
            
            if (MystiPoke.DEBUG) {
                console.log(`⏱️ Temps de chargement: ${loadTime.toFixed(2)}ms`);
            }
        });
    },
    
    /**
     * Observer les performances
     */
    setupPerformanceObserver() {
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    if (entry.entryType === 'measure') {
                        this.metrics.renderTime = entry.duration;
                    }
                });
            });
            
            observer.observe({ entryTypes: ['measure'] });
        }
    },
    
    /**
     * Monitorer l'utilisation mémoire
     */
    monitorMemory() {
        if ('memory' in performance) {
            setInterval(() => {
                this.metrics.memoryUsage = performance.memory.usedJSHeapSize;
                
                // Alerter si utilisation excessive
                if (this.metrics.memoryUsage > 50 * 1024 * 1024) { // 50MB
                    console.warn('⚠️ Utilisation mémoire élevée:', this.metrics.memoryUsage);
                }
            }, 30000);
        }
    },
    
    /**
     * Obtenir les métriques
     */
    getMetrics() {
        return { ...this.metrics };
    }
};

/**
 * Gestionnaire de mise à jour de l'application
 */
const UpdateManager = {
    /**
     * Vérifier les mises à jour
     */
    async checkForUpdates() {
        try {
            // Vérifier si une nouvelle version est disponible
            const response = await fetch('./version.json');
            const versionInfo = await response.json();
            
            if (versionInfo.version !== MystiPoke.VERSION) {
                this.showUpdateNotification(versionInfo);
            }
        } catch (error) {
            console.log('Vérification de mise à jour échouée:', error);
        }
    },
    
    /**
     * Afficher notification de mise à jour
     */
    showUpdateNotification(versionInfo) {
        Utils.showToast(
            `🔄 Nouvelle version disponible: ${versionInfo.version}`,
            'info',
            10000
        );
    }
};

/**
 * Gestionnaire de données hors ligne
 */
const OfflineManager = {
    isOnline: navigator.onLine,
    
    /**
     * Initialiser le gestionnaire hors ligne
     */
    init() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.syncOfflineData();
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
        });
    },
    
    /**
     * Sauvegarder les données hors ligne
     */
    saveOfflineData(key, data) {
        try {
            const offlineData = JSON.parse(localStorage.getItem('mystipoke_offline') || '{}');
            offlineData[key] = {
                data: data,
                timestamp: Date.now()
            };
            localStorage.setItem('mystipoke_offline', JSON.stringify(offlineData));
        } catch (error) {
            console.warn('Sauvegarde hors ligne échouée:', error);
        }
    },
    
    /**
     * Récupérer les données hors ligne
     */
    getOfflineData(key) {
        try {
            const offlineData = JSON.parse(localStorage.getItem('mystipoke_offline') || '{}');
            return offlineData[key] || null;
        } catch (error) {
            console.warn('Récupération hors ligne échouée:', error);
            return null;
        }
    },
    
    /**
     * Synchroniser les données quand en ligne
     */
    async syncOfflineData() {
        console.log('🔄 Synchronisation des données hors ligne...');
        
        try {
            const offlineData = JSON.parse(localStorage.getItem('mystipoke_offline') || '{}');
            
            // Synchroniser les statistiques
            if (offlineData.stats && MystiPoke.currentUser) {
                await Auth.updatePlayerStats(offlineData.stats.data);
            }
            
            // Synchroniser les replays
            if (offlineData.replays) {
                // Logique de synchronisation des replays
            }
            
            // Nettoyer les données synchronisées
            localStorage.removeItem('mystipoke_offline');
            
            Utils.showToast('✅ Données synchronisées !', 'success');
            
        } catch (error) {
            console.error('Erreur synchronisation:', error);
        }
    }
};

/**
 * Gestionnaire d'accessibilité
 */
const AccessibilityManager = {
    /**
     * Initialiser l'accessibilité
     */
    init() {
        this.setupFocusManagement();
        this.setupKeyboardNavigation();
        this.setupScreenReaderSupport();
        this.setupReducedMotion();
    },
    
    /**
     * Gestion du focus
     */
    setupFocusManagement() {
        // Focus sur les modales
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                const modalContent = e.target.querySelector('.modal-content');
                if (modalContent) {
                    const firstFocusable = modalContent.querySelector('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
                    if (firstFocusable) {
                        firstFocusable.focus();
                    }
                }
            }
        });
    },
    
    /**
     * Navigation clavier
     */
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Navigation dans les grilles avec les flèches
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                const focusedElement = document.activeElement;
                if (focusedElement && focusedElement.classList.contains('pokemon-card')) {
                    this.handleGridNavigation(e, focusedElement);
                }
            }
        });
    },
    
    /**
     * Support lecteur d'écran
     */
    setupScreenReaderSupport() {
        // Ajouter les attributs ARIA dynamiquement
        document.querySelectorAll('.pokemon-card').forEach((card, index) => {
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `Pokémon ${index + 1}`);
            card.setAttribute('tabindex', '0');
        });
    },
    
    /**
     * Mouvement réduit
     */
    setupReducedMotion() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('reduced-motion');
            
            // Désactiver certaines animations
            document.querySelectorAll('.particle').forEach(p => {
                p.style.animation = 'none';
            });
        }
    },
    
    /**
     * Navigation dans une grille
     */
    handleGridNavigation(event, currentElement) {
        const grid = currentElement.closest('.pokemon-display, .team-display');
        if (!grid) return;
        
        const items = Array.from(grid.querySelectorAll('.pokemon-card, .team-pokemon'));
        const currentIndex = items.indexOf(currentElement);
        
        let newIndex = currentIndex;
        
        switch (event.key) {
            case 'ArrowLeft':
                newIndex = Math.max(0, currentIndex - 1);
                break;
            case 'ArrowRight':
                newIndex = Math.min(items.length - 1, currentIndex + 1);
                break;
            case 'ArrowUp':
                newIndex = Math.max(0, currentIndex - 3);
                break;
            case 'ArrowDown':
                newIndex = Math.min(items.length - 1, currentIndex + 3);
                break;
        }
        
        if (newIndex !== currentIndex) {
            event.preventDefault();
            items[newIndex].focus();
        }
    }
};

/**
 * Point d'entrée principal
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialiser l'application
    initializeApp();
    
    // Initialiser les gestionnaires
    PerformanceManager.init();
    OfflineManager.init();
    AccessibilityManager.init();
    
    // Vérifier les mises à jour après 5 secondes
    setTimeout(() => {
        UpdateManager.checkForUpdates();
    }, 5000);
});

// Service Worker pour PWA (optionnel)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => {
                console.log('✅ Service Worker enregistré:', registration.scope);
            })
            .catch(error => {
                console.log('❌ Échec Service Worker:', error);
            });
    });
}

// Exposition des API globales pour les autres modules
window.MystiPoke.initializeApp = initializeApp;
window.MystiPoke.PerformanceManager = PerformanceManager;
window.MystiPoke.UpdateManager = UpdateManager;
window.MystiPoke.OfflineManager = OfflineManager;
window.MystiPoke.AccessibilityManager = AccessibilityManager;

// Debug console
if (MystiPoke.DEBUG) {
    window.MystiPoke.debug = {
        getGameState: () => MystiPoke.gameState,
        getCurrentUser: () => MystiPoke.currentUser,
        getModules: () => MystiPoke.modules,
        getMetrics: () => PerformanceManager.getMetrics(),
        clearErrors: () => localStorage.removeItem('mystipoke_error_logs'),
        getErrors: () => JSON.parse(localStorage.getItem('mystipoke_error_logs') || '[]')
    };
    
    console.log('🐛 Mode debug activé. Utilisez window.MystiPoke.debug pour accéder aux outils de debug.');
}

console.log(`
🎮 MystiPoke v${MystiPoke.VERSION} - L'Expérience Pokémon Ultime
🚀 Application chargée avec succès !
⚡ Prêt pour l'aventure légendaire !

📦 Modules disponibles :
- Auth (Authentification)
- UIManager (Gestion interface)
- GameLogic (Logique de jeu)
- Multiplayer (Multijoueur)
- PokemonAPI (API Pokémon)
- Utils (Utilitaires)
- SpecialPowers (Pouvoirs spéciaux)

🎯 Fonctionnalités :
- Mode Solo & Multijoueur
- 6 Thèmes mystiques
- Pouvoirs spéciaux
- Chat temps réel
- Système de replay
- Export Pokémon Showdown
- Design responsive
- Support hors ligne
- Accessibilité avancée

Bon voyage, Dresseur ! 🌟
`);