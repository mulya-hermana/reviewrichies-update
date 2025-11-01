import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Language {
  code: string;
  name: string;
  flag: string;
}

interface Translations {
  [key: string]: {
    [key: string]: string;
  };
}

const languages: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
];

const translations: Translations = {
  en: {
    // Navigation
    home: 'Home',
    features: 'Features',
    pricing: 'Pricing',
    ourStory: 'Our Story',
    login: 'Login',
    dashboard: 'Dashboard',
    startFreeTrial: 'Start Free Trial',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    welcome: 'Welcome',
    
    // Landing Page
    tagline: 'Turn customers into reviewers with interactive wheels',
    getStarted: 'Get Started',
    learnMore: 'Learn More',
    
    // Features Page
    allFeatures: 'All Features',
    featuresTitle: 'Complete Features for Review Management',
    featuresSubtitle: 'All tools you need to turn customers into reviewers and increase your business visibility',
    whyChooseUs: 'Why Choose ReviewRiches?',
    realResults: 'Real results you can get with our platform',
    increaseReviews: 'Increase Reviews by 300%',
    increaseReviewsDesc: 'Our customers see 3x increase in reviews',
    saveTime: 'Save 10 Hours/Week',
    saveTimeDesc: 'Automation saves time for manual follow-up',
    higherSatisfaction: 'Higher Customer Satisfaction',
    higherSatisfactionDesc: 'Proactive review requests improve customer experience',
    betterSEO: 'Better Local SEO',
    betterSEODesc: 'More reviews = better local search rankings',
    
    // Pricing Page
    simplePricing: 'Simple, Transparent Pricing',
    pricingSubtitle: 'Choose the perfect plan for your business. No hidden fees.',
    monthly: 'Monthly',
    yearly: 'Yearly',
    save20: 'Save 20%',
    mostPopular: 'Most Popular',
    getStartedBtn: 'Get Started',
    signUpBtn: 'Sign Up',
    canChangePlans: 'Can I change plans anytime?',
    canChangePlansAnswer: 'Yes! You can upgrade or downgrade your plan at any time.',
    freeTrial: 'Do you offer a free trial?',
    freeTrialAnswer: 'We offer a 14-day free trial for all new customers.',
    
    // Our Story Page
    manifesto: 'Our Manifesto',
    manifestoSubtitle: 'A clear and public declaration of our values, intentions, and beliefs. This lays the foundation for everything we build—and how we build it.',
    highRisk: 'High Risk, High Reward',
    customerCentered: 'Customer-Centered',
    innovationFirst: 'Innovation First',
    principles: 'Our 8 Core Principles',
    principlesSubtitle: 'These principles guide every decision we make',
    ourTeam: 'Our Global Team',
    teamSubtitle: 'Passionate partners from around the world who believe in our mission',
    readyToPlay: '🚀 Ready to Play Big With Us?',
    readyToPlaySubtitle: 'Join the movement that turns invisible businesses into local legends.',
    becomePartner: 'Become a Partner',
    seeDemo: 'See Demo',
    
    // Login/Register
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    fullName: 'Full Name',
    businessName: 'Business Name',
    phoneNumber: 'Phone Number',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    createAccount: 'Create Account',
    
    // Dashboard
    overview: 'Overview',
    analytics: 'Analytics',
    reports: 'Reports',
    settings: 'Settings',
    profile: 'Profile',
    logout: 'Logout',
    welcomeBack: 'Welcome back',
    totalReviews: 'Total Reviews',
    averageRating: 'Average Rating',
    responseRate: 'Response Rate',
    last30Days: 'Last 30 days',
    
    // Dashboard Sidebar
    dashboardMenu: 'Dashboard',
    wheelSettings: 'Wheel Settings',
    coupons: 'Coupons',
    rewards: 'Rewards',
    teamMembers: 'Team Members',
    billing: 'Billing',
    help: 'Help',
    
    // Email Monitoring
    emailMonitoring: 'Email Monitoring',
    emailCampaigns: 'Email Campaigns',
    emailReminders: 'Email Reminders',
    emailTracking: 'Email Tracking',
    sentEmails: 'Sent Emails',
    openedEmails: 'Opened Emails',
    clickedEmails: 'Clicked Emails',
    conversionRate: 'Conversion Rate',
    
    // QR Rewards
    qrRewards: 'QR Rewards',
    generateQR: 'Generate QR',
    qrCodes: 'QR Codes',
    scanEvents: 'Scan Events',
    claimedRewards: 'Claimed Rewards',
    rewardType: 'Reward Type',
    rewardValue: 'Reward Value',
    expiryDate: 'Expiry Date',
    
    // Additional Admin
    adminPanel: 'Admin Panel',
    users: 'Users',
    orders: 'Orders',
    addUser: 'Add User',
    planManagement: 'Plan Management',
    systemAnalytics: 'System Analytics',
    paymentConfig: 'Payment Config',
    orderHistory: 'Order History',
    leads: 'Leads',
    
    // Common
    contact: 'Contact',
    helpCenter: 'Help Center',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
    allRightsReserved: 'All rights reserved.',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    import: 'Import',
    refresh: 'Refresh',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    submit: 'Submit',
    close: 'Close',
  },
  id: {
    // Navigation
    home: 'Beranda',
    features: 'Fitur',
    pricing: 'Harga',
    ourStory: 'Cerita Kami',
    login: 'Masuk',
    dashboard: 'Dashboard',
    startFreeTrial: 'Mulai Gratis',
    signUp: 'Daftar',
    signOut: 'Keluar',
    welcome: 'Selamat Datang',
    
    // Landing Page
    tagline: 'Ubah pelanggan menjadi reviewer dengan roda interaktif',
    getStarted: 'Mulai Sekarang',
    learnMore: 'Pelajari Lebih Lanjut',
    
    // Features Page
    allFeatures: 'Semua Fitur',
    featuresTitle: 'Fitur Lengkap untuk Manajemen Review',
    featuresSubtitle: 'Semua tools yang Anda butuhkan untuk mengubah pelanggan menjadi reviewer dan meningkatkan visibilitas bisnis Anda',
    whyChooseUs: 'Kenapa Memilih ReviewRiches?',
    realResults: 'Hasil nyata yang bisa Anda dapatkan dengan platform kami',
    increaseReviews: 'Tingkatkan Review 300%',
    increaseReviewsDesc: 'Customer kami melihat peningkatan review hingga 3x lipat',
    saveTime: 'Hemat 10 Jam/Minggu',
    saveTimeDesc: 'Otomatisasi menghemat waktu untuk follow-up manual',
    higherSatisfaction: 'Kepuasan Pelanggan Lebih Tinggi',
    higherSatisfactionDesc: 'Request review proaktif meningkatkan customer experience',
    betterSEO: 'SEO Lokal Lebih Baik',
    betterSEODesc: 'Lebih banyak review = peringkat pencarian lokal lebih baik',
    
    // Pricing Page
    simplePricing: 'Harga Sederhana & Transparan',
    pricingSubtitle: 'Pilih paket yang sempurna untuk bisnis Anda. Tidak ada biaya tersembunyi.',
    monthly: 'Bulanan',
    yearly: 'Tahunan',
    save20: 'Hemat 20%',
    mostPopular: 'Paling Populer',
    getStartedBtn: 'Mulai',
    signUpBtn: 'Daftar',
    canChangePlans: 'Bisakah saya mengubah paket kapan saja?',
    canChangePlansAnswer: 'Ya! Anda dapat upgrade atau downgrade paket kapan saja.',
    freeTrial: 'Apakah ada gratisan?',
    freeTrialAnswer: 'Kami menawarkan trial gratis 14 hari untuk semua customer baru.',
    
    // Our Story Page
    manifesto: 'Manifesto Kami',
    manifestoSubtitle: 'Deklarasi nilai, niat, dan kepercayaan yang jelas dan publik. Ini meletakkan dasar untuk semua yang kami bangun.',
    highRisk: 'Risiko Tinggi, Imbalan Tinggi',
    customerCentered: 'Berpusat pada Pelanggan',
    innovationFirst: 'Inovasi Utama',
    principles: '8 Prinsip Inti Kami',
    principlesSubtitle: 'Prinsip-prinsip ini memandu setiap keputusan yang kami buat',
    ourTeam: 'Tim Global Kami',
    teamSubtitle: 'Para mitra bersemangat dari seluruh dunia yang percaya pada misi kami',
    readyToPlay: '🚀 Siap Bermain Besar Bersama Kami?',
    readyToPlaySubtitle: 'Bergabunglah dengan gerakan yang mengubah bisnis tak terlihat menjadi legenda lokal.',
    becomePartner: 'Menjadi Mitra',
    seeDemo: 'Lihat Demo',
    
    // Common
    contact: 'Kontak',
    helpCenter: 'Pusat Bantuan',
    privacyPolicy: 'Kebijakan Privasi',
    termsOfService: 'Syarat & Ketentuan',
    allRightsReserved: 'Semua hak dilindungi.',
  },
  zh: {
    // Navigation
    home: '首页',
    features: '功能',
    pricing: '价格',
    ourStory: '我们的故事',
    login: '登录',
    dashboard: '仪表板',
    startFreeTrial: '免费试用',
    signUp: '注册',
    signOut: '退出',
    welcome: '欢迎',
    
    // Landing Page
    tagline: '通过互动轮盘将客户转变为评论者',
    getStarted: '开始使用',
    learnMore: '了解更多',
    
    // Features Page
    allFeatures: '所有功能',
    featuresTitle: '评论管理的完整功能',
    featuresSubtitle: '您将客户转变为评论者并提高业务可见性所需的所有工具',
    whyChooseUs: '为什么选择ReviewRiches？',
    realResults: '您可以通过我们的平台获得的真实结果',
    increaseReviews: '增加评论300%',
    increaseReviewsDesc: '我们的客户看到评论增加3倍',
    saveTime: '每周节省10小时',
    saveTimeDesc: '自动化节省手动跟进的时间',
    higherSatisfaction: '更高的客户满意度',
    higherSatisfactionDesc: '主动评论请求改善客户体验',
    betterSEO: '更好的本地SEO',
    betterSEODesc: '更多评论 = 更好的本地搜索排名',
    
    // Pricing Page
    simplePricing: '简单透明的定价',
    pricingSubtitle: '为您的业务选择完美的计划。没有隐藏费用。',
    monthly: '月付',
    yearly: '年付',
    save20: '节省20%',
    mostPopular: '最受欢迎',
    getStartedBtn: '开始使用',
    signUpBtn: '注册',
    canChangePlans: '我可以随时更改计划吗？',
    canChangePlansAnswer: '是的！您可以随时升级或降级您的计划。',
    freeTrial: '你们提供免费试用吗？',
    freeTrialAnswer: '我们为所有新客户提供14天免费试用。',
    
    // Our Story Page
    manifesto: '我们的宣言',
    manifestoSubtitle: '我们的价值观、意图和信念的清晰公开声明。这为我们构建的一切以及如何构建奠定了基础。',
    highRisk: '高风险，高回报',
    customerCentered: '以客户为中心',
    innovationFirst: '创新优先',
    principles: '我们的8个核心原则',
    principlesSubtitle: '这些原则指导我们做出的每一个决定',
    ourTeam: '我们的全球团队',
    teamSubtitle: '来自世界各地相信我们使命的热情合作伙伴',
    readyToPlay: '🚀 准备好与我们一起大展拳脚了吗？',
    readyToPlaySubtitle: '加入将无形企业转变为本地传奇的运动。',
    becomePartner: '成为合作伙伴',
    seeDemo: '查看演示',
    
    // Common
    contact: '联系',
    helpCenter: '帮助中心',
    privacyPolicy: '隐私政策',
    termsOfService: '服务条款',
    allRightsReserved: '版权所有。',
  },
  es: {
    // Navigation
    home: 'Inicio',
    features: 'Características',
    pricing: 'Precios',
    ourStory: 'Nuestra Historia',
    login: 'Iniciar Sesión',
    dashboard: 'Panel',
    startFreeTrial: 'Prueba Gratis',
    signUp: 'Registrarse',
    signOut: 'Cerrar Sesión',
    welcome: 'Bienvenido',
    
    // Landing Page
    tagline: 'Convierte clientes en reseñadores con ruedas interactivas',
    getStarted: 'Comenzar',
    learnMore: 'Aprende Más',
    
    // Features Page
    allFeatures: 'Todas las Características',
    featuresTitle: 'Características Completas para la Gestión de Reseñas',
    featuresSubtitle: 'Todas las herramientas que necesitas para convertir clientes en reseñadores y aumentar la visibilidad de tu negocio',
    whyChooseUs: '¿Por qué elegir ReviewRiches?',
    realResults: 'Resultados reales que puedes obtener con nuestra plataforma',
    increaseReviews: 'Aumenta Reseñas en 300%',
    increaseReviewsDesc: 'Nuestros clientes ven un aumento de 3x en reseñas',
    saveTime: 'Ahorra 10 Horas/Semana',
    saveTimeDesc: 'La automatización ahorra tiempo en seguimientos manuales',
    higherSatisfaction: 'Mayor Satisfacción del Cliente',
    higherSatisfactionDesc: 'Las solicitudes proactivas de reseñas mejoran la experiencia del cliente',
    betterSEO: 'Mejor SEO Local',
    betterSEODesc: 'Más reseñas = mejores rankings de búsqueda local',
    
    // Pricing Page
    simplePricing: 'Precios Simples y Transparentes',
    pricingSubtitle: 'Elige el plan perfecto para tu negocio. Sin costos ocultos.',
    monthly: 'Mensual',
    yearly: 'Anual',
    save20: 'Ahorra 20%',
    mostPopular: 'Más Popular',
    getStartedBtn: 'Comenzar',
    signUpBtn: 'Registrarse',
    canChangePlans: '¿Puedo cambiar de plan en cualquier momento?',
    canChangePlansAnswer: '¡Sí! Puedes actualizar o degradar tu plan en cualquier momento.',
    freeTrial: '¿Ofrecen prueba gratuita?',
    freeTrialAnswer: 'Ofrecemos 14 días de prueba gratuita para todos los clientes nuevos.',
    
    // Our Story Page
    manifesto: 'Nuestro Manifiesto',
    manifestoSubtitle: 'Una declaración clara y pública de nuestros valores, intenciones y creencias. Esto establece la base para todo lo que construimos y cómo lo construimos.',
    highRisk: 'Alto Riesgo, Alta Recompensa',
    customerCentered: 'Centrado en el Cliente',
    innovationFirst: 'Innovación Primero',
    principles: 'Nuestros 8 Principios Fundamentales',
    principlesSubtitle: 'Estos principios guían cada decisión que tomamos',
    ourTeam: 'Nuestro Equipo Global',
    teamSubtitle: 'Socios apasionados de todo el mundo que creen en nuestra misión',
    readyToPlay: '🚀 ¿Listo para Jugar en Grande con Nosotros?',
    readyToPlaySubtitle: 'Únete al movimiento que convierte negocios invisibles en leyendas locales.',
    becomePartner: 'Conviértete en Socio',
    seeDemo: 'Ver Demo',
    
    // Common
    contact: 'Contacto',
    helpCenter: 'Centro de Ayuda',
    privacyPolicy: 'Política de Privacidad',
    termsOfService: 'Términos de Servicio',
    allRightsReserved: 'Todos los derechos reservados.',
  },
  fr: {
    // Navigation
    home: 'Accueil',
    features: 'Fonctionnalités',
    pricing: 'Tarifs',
    ourStory: 'Notre Histoire',
    login: 'Connexion',
    dashboard: 'Tableau de Bord',
    startFreeTrial: 'Essai Gratuit',
    signUp: "S'inscrire",
    signOut: 'Déconnexion',
    welcome: 'Bienvenue',
    
    // Landing Page
    tagline: 'Transformez les clients en évaluateurs avec des roues interactives',
    getStarted: 'Commencer',
    learnMore: 'En Savoir Plus',
    
    // Features Page
    allFeatures: 'Toutes les Fonctionnalités',
    featuresTitle: 'Fonctionnalités Complètes pour la Gestion des Avis',
    featuresSubtitle: 'Tous les outils dont vous avez besoin pour transformer les clients en évaluateurs et augmenter la visibilité de votre entreprise',
    whyChooseUs: 'Pourquoi choisir ReviewRiches?',
    realResults: 'Résultats réels que vous pouvez obtenir avec notre plateforme',
    increaseReviews: 'Augmentez les Avis de 300%',
    increaseReviewsDesc: 'Nos clients voient une augmentation de 3x des avis',
    saveTime: 'Économisez 10 Heures/Semaine',
    saveTimeDesc: "L'automatisation économise du temps pour les suivis manuels",
    higherSatisfaction: 'Satisfaction Client Supérieure',
    higherSatisfactionDesc: 'Les demandes d avis proactives améliorent l expérience client',
    betterSEO: 'Meilleur SEO Local',
    betterSEODesc: 'Plus d avis = meilleurs classements de recherche locale',
    
    // Pricing Page
    simplePricing: 'Tarifs Simples et Transparent',
    pricingSubtitle: 'Choisissez le plan parfait pour votre entreprise. Aucun frais caché.',
    monthly: 'Mensuel',
    yearly: 'Annuel',
    save20: 'Économisez 20%',
    mostPopular: 'Le Plus Populaire',
    getStartedBtn: 'Commencer',
    signUpBtn: "S'inscrire",
    canChangePlans: 'Puis-je changer de plan à tout moment?',
    canChangePlansAnswer: 'Oui! Vous pouvez mettre à niveau ou rétrograder votre plan à tout moment.',
    freeTrial: 'Offrez-vous un essai gratuit?',
    freeTrialAnswer: 'Nous offrons 14 jours d essai gratuit pour tous les nouveaux clients.',
    
    // Our Story Page
    manifesto: 'Notre Manifeste',
    manifestoSubtitle: 'Une déclaration claire et publique de nos valeurs, intentions et croyances. Cela jette les bases de tout ce que nous construisons et comment nous le construisons.',
    highRisk: 'Haut Risque, Haute Récompense',
    customerCentered: 'Centré sur le Client',
    innovationFirst: 'Innovation D abord',
    principles: 'Nos 8 Principes Fondamentaux',
    principlesSubtitle: 'Ces principes guident chaque décision que nous prenons',
    ourTeam: 'Notre Équipe Mondiale',
    teamSubtitle: 'Des partenaires passionnés du monde entier qui croient en notre mission',
    readyToPlay: '🚀 Prêt à Jouer Grand avec Nous?',
    readyToPlaySubtitle: 'Rejoignez le mouvement qui transforme les entreprises invisibles en légendes locales.',
    becomePartner: 'Devenez Partenaire',
    seeDemo: 'Voir Demo',
    
    // Common
    contact: 'Contact',
    helpCenter: 'Centre d Aide',
    privacyPolicy: 'Politique de Confidentialité',
    termsOfService: 'Conditions de Service',
    allRightsReserved: 'Tous droits réservés.',
  },
  de: {
    // Navigation
    home: 'Startseite',
    features: 'Funktionen',
    pricing: 'Preise',
    ourStory: 'Unsere Geschichte',
    login: 'Anmelden',
    dashboard: 'Dashboard',
    startFreeTrial: 'Kostenlose Testversion',
    signUp: 'Registrieren',
    signOut: 'Abmelden',
    welcome: 'Willkommen',
    
    // Landing Page
    tagline: 'Verwandeln Sie Kunden in Bewerter mit interaktiven Rädern',
    getStarted: 'Loslegen',
    learnMore: 'Mehr Erfahren',
    
    // Features Page
    allFeatures: 'Alle Funktionen',
    featuresTitle: 'Vollständige Funktionen für Bewertungsmanagement',
    featuresSubtitle: 'Alle Tools, die Sie benötigen, um Kunden in Bewerter zu verwandeln und die Sichtbarkeit Ihres Unternehmens zu erhöhen',
    whyChooseUs: 'Warum ReviewRiches wählen?',
    realResults: 'Echte Ergebnisse, die Sie mit unserer Plattform erzielen können',
    increaseReviews: 'Bewertungen um 300% steigern',
    increaseReviewsDesc: 'Unsere Kunden sehen eine 3-fache Zunahme bei Bewertungen',
    saveTime: '10 Stunden/Woche sparen',
    saveTimeDesc: 'Automatisierung spart Zeit für manuelle Nachverfolgung',
    higherSatisfaction: 'Höhere Kundenzufriedenheit',
    higherSatisfactionDesc: 'Proaktive Bewertungsanfragen verbessern das Kundenerlebnis',
    betterSEO: 'Besseres lokales SEO',
    betterSEODesc: 'Mehr Bewertungen = bessere lokale Suchrankings',
    
    // Pricing Page
    simplePricing: 'Einfache, transparente Preise',
    pricingSubtitle: 'Wählen Sie den perfekten Plan für Ihr Unternehmen. Keine versteckten Gebühren.',
    monthly: 'Monatlich',
    yearly: 'Jährlich',
    save20: '20% sparen',
    mostPopular: 'Am beliebtesten',
    getStartedBtn: 'Loslegen',
    signUpBtn: 'Registrieren',
    canChangePlans: 'Kann ich Pläne jederzeit ändern?',
    canChangePlansAnswer: 'Ja! Sie können Ihren Plan jederzeit upgraden oder downgraden.',
    freeTrial: 'Bieten Sie eine kostenlose Testversion an?',
    freeTrialAnswer: 'Wir bieten 14 Tage kostenlose Testversion für alle neuen Kunden.',
    
    // Our Story Page
    manifesto: 'Unser Manifest',
    manifestoSubtitle: 'Eine klare und öffentliche Erklärung unserer Werte, Absichten und Überzeugungen. Dies legt die Grundlage für alles, was wir bauen und wie wir es bauen.',
    highRisk: 'Hohes Risiko, hohe Belohnung',
    customerCentered: 'Kundenorientiert',
    innovationFirst: 'Innovation zuerst',
    principles: 'Unsere 8 Kernprinzipien',
    principlesSubtitle: 'Diese Prinzipien leiten jede Entscheidung, die wir treffen',
    ourTeam: 'Unser globales Team',
    teamSubtitle: 'Leidenschaftliche Partner aus der ganzen Welt, die an unsere Mission glauben',
    readyToPlay: '🚀 Bereit, mit uns groß zu spielen?',
    readyToPlaySubtitle: 'Schließen Sie sich der Bewegung an, die unsichtbare Unternehmen in lokale Legenden verwandelt.',
    becomePartner: 'Werden Sie Partner',
    seeDemo: 'Demo ansehen',
    
    // Common
    contact: 'Kontakt',
    helpCenter: 'Hilfezentrum',
    privacyPolicy: 'Datenschutzrichtlinie',
    termsOfService: 'Nutzungsbedingungen',
    allRightsReserved: 'Alle Rechte vorbehalten.',
  },
  ja: {
    // Navigation
    home: 'ホーム',
    features: '機能',
    pricing: '料金',
    ourStory: '私たちの物語',
    login: 'ログイン',
    dashboard: 'ダッシュボード',
    startFreeTrial: '無料トライアル',
    signUp: 'サインアップ',
    signOut: 'ログアウト',
    welcome: 'ようこそ',
    
    // Landing Page
    tagline: 'インタラクティブなホイールで顧客をレビュアーに変える',
    getStarted: '始める',
    learnMore: '詳細を見る',
    
    // Features Page
    allFeatures: 'すべての機能',
    featuresTitle: 'レビュー管理の完全な機能',
    featuresSubtitle: '顧客をレビュアーに変え、ビジネスの可視性を高めるために必要なすべてのツール',
    whyChooseUs: 'なぜReviewRichesを選ぶのか？',
    realResults: '私たちのプラットフォームで得られる実際の結果',
    increaseReviews: 'レビューを300%増加',
    increaseReviewsDesc: '私たちの顧客はレビューが3倍増加することを見ています',
    saveTime: '週10時間節約',
    saveTimeDesc: '自動化は手動フォローアップの時間を節約します',
    higherSatisfaction: 'より高い顧客満足度',
    higherSatisfactionDesc: 'プロアクティブなレビューリクエストは顧客体験を向上させます',
    betterSEO: 'より良いローカルSEO',
    betterSEODesc: 'より多くのレビュー = より良いローカル検索ランキング',
    
    // Pricing Page
    simplePricing: 'シンプルで透明な価格設定',
    pricingSubtitle: 'あなたのビジネスに最適なプランを選択してください。隠れた料金はありません。',
    monthly: '月額',
    yearly: '年額',
    save20: '20%節約',
    mostPopular: '最も人気',
    getStartedBtn: '始める',
    signUpBtn: 'サインアップ',
    canChangePlans: 'プランをいつでも変更できますか？',
    canChangePlansAnswer: 'はい！いつでもプランをアップグレードまたはダウングレードできます。',
    freeTrial: '無料トライアルはありますか？',
    freeTrialAnswer: 'すべての新規顧客に14日間の無料トライアルを提供しています。',
    
    // Our Story Page
    manifesto: '私たちのマニフェスト',
    manifestoSubtitle: '私たちの価値観、意図、信念の明確で公開された宣言。これは、私たちが構築するすべてと、その構築方法の基礎を築きます。',
    highRisk: 'ハイリスク、ハイリターン',
    customerCentered: '顧客中心',
    innovationFirst: 'イノベーション第一',
    principles: '私たちの8つのコア原則',
    principlesSubtitle: 'これらの原則が私たちが行うすべての決定を導きます',
    ourTeam: '私たちのグローバルチーム',
    teamSubtitle: '私たちの使命を信じる世界中の情熱的なパートナー',
    readyToPlay: '🚀 私たちと一緒に大きくプレイする準備はできましたか？',
    readyToPlaySubtitle: '目に見えないビジネスを地域の伝説に変える運動に参加してください。',
    becomePartner: 'パートナーになる',
    seeDemo: 'デモを見る',
    
    // Common
    contact: 'お問い合わせ',
    helpCenter: 'ヘルプセンター',
    privacyPolicy: 'プライバシーポリシー',
    termsOfService: '利用規約',
    allRightsReserved: 'すべての権利予約済み。',
  },
  ko: {
    // Navigation
    home: '홈',
    features: '기능',
    pricing: '가격',
    ourStory: '우리 이야기',
    login: '로그인',
    dashboard: '대시보드',
    startFreeTrial: '무료 체험',
    signUp: '가입',
    signOut: '로그아웃',
    welcome: '환영합니다',
    
    // Landing Page
    tagline: '인터랙티브 휠로 고객을 리뷰어로 변환하세요',
    getStarted: '시작하기',
    learnMore: '더 알아보기',
    
    // Features Page
    allFeatures: '모든 기능',
    featuresTitle: '리뷰 관리를 위한 완전한 기능',
    featuresSubtitle: '고객을 리뷰어로 변환하고 비즈니스 가시성을 높이는 데 필요한 모든 도구',
    whyChooseUs: 'ReviewRiches를 선택해야 하는 이유?',
    realResults: '우리 플랫폼으로 얻을 수 있는 실제 결과',
    increaseReviews: '리뷰 300% 증가',
    increaseReviewsDesc: '우리 고객은 리뷰가 3배 증가하는 것을 봅니다',
    saveTime: '주당 10시간 절약',
    saveTimeDesc: '자동화는 수동 후속 조치 시간을 절약합니다',
    higherSatisfaction: '더 높은 고객 만족도',
    higherSatisfactionDesc: '선제적 리뷰 요청은 고객 경험을 향상시킵니다',
    betterSEO: '더 나은 로컬 SEO',
    betterSEODesc: '더 많은 리뷰 = 더 나은 로컬 검색 순위',
    
    // Pricing Page
    simplePricing: '간단하고 투명한 가격',
    pricingSubtitle: '귀하의 비즈니스에 완벽한 플랜을 선택하세요. 숨겨진 비용 없습니다.',
    monthly: '월간',
    yearly: '연간',
    save20: '20% 절약',
    mostPopular: '가장 인기',
    getStartedBtn: '시작하기',
    signUpBtn: '가입',
    canChangePlans: '언제든지 플랜을 변경할 수 있나요?',
    canChangePlansAnswer: '네! 언제든지 플랜을 업그레이드하거나 다운그레이드할 수 있습니다.',
    freeTrial: '무료 체험을 제공하나요?',
    freeTrialAnswer: '모든 신규 고객에게 14일 무료 체험을 제공합니다.',
    
    // Our Story Page
    manifesto: '우리의 선언문',
    manifestoSubtitle: '우리의 가치, 의도, 신념의 명확하고 공개적인 선언. 이것은 우리가 구축하는 모든 것과 그 구축 방식의 기초를 마련합니다.',
    highRisk: '높은 위험, 높은 보상',
    customerCentered: '고객 중심',
    innovationFirst: '혁신 우선',
    principles: '우리의 8가지 핵심 원칙',
    principlesSubtitle: '이러한 원칙이 우리가 내리는 모든 결정을 안내합니다',
    ourTeam: '우리의 글로벌 팀',
    teamSubtitle: '우리의 사명을 믿는 전 세계의 열정적인 파트너',
    readyToPlay: '🚀 우리와 함께 크게 플레이할 준비가 되셨나요?',
    readyToPlaySubtitle: '보이지 않는 비즈니스를 지역 전설로 바꾸는 운동에 참여하세요.',
    becomePartner: '파트너 되기',
    seeDemo: '데모 보기',
    
    // Common
    contact: '연락처',
    helpCenter: '도움센터',
    privacyPolicy: '개인정보 보호정책',
    termsOfService: '서비스 약관',
    allRightsReserved: '모든 권리 보유.',
  },
};

interface LanguageContextType {
  currentLanguage: string;
  changeLanguage: (languageCode: string) => void;
  t: (key: string) => string;
  getCurrentLanguage: () => Language;
  languages: Language[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    return localStorage.getItem('preferred-language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('preferred-language', currentLanguage);
  }, [currentLanguage]);

  const changeLanguage = (languageCode: string) => {
    setCurrentLanguage(languageCode);
  };

  const t = (key: string): string => {
    return translations[currentLanguage]?.[key] || translations['en'][key] || key;
  };

  const getCurrentLanguage = (): Language => {
    return languages.find(lang => lang.code === currentLanguage) || languages[0];
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        changeLanguage,
        t,
        getCurrentLanguage,
        languages,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
