export interface SocialLinkItem {
  id: string;
  platform:
    | 'github'
    | 'linkedin'
    | 'instagram'
    | 'tiktok'
    | 'youtube'
    | 'twitter'
    | 'whatsapp'
    | 'website'
    | 'email';
  label: string;
  handle: string;
  url: string;
  showInHero: boolean;
  showInContact: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  subtitle: string;
  period: string;
  initials: string;
  color: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  initials: string;
  color: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  highlights: string[];
  technologies: string[];
  repoUrl: string;
  liveUrl?: string;
  imageUrl?: string;
  category: string;
  accentFrom: string;
  accentTo: string;
  badge: string;
  previewStats: { label: string; value: string }[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  skills: string[];
  accent: string;
  imageUrl?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  org: string;
  year: string;
  desc: string;
  badgeText: string;
  accent: string;
}

export interface TechStackItem {
  id: string;
  name: string;
  iconKey: string;
  color: string;
  customIconUrl?: string;
}

export interface PortfolioConfig {
  site: {
    pageTitle: string;
    shortBrand: string;
    monogram: string;
    preloaderText: string;
    footerTagline: string;
    copyrightName: string;
  };
  home: {
    greetingGradient: string;
    greetingWhite: string;
    rotatingRoles: string[];
    heroBio: string;
    primaryCtaText: string;
    secondaryCtaText: string;
    findMeLabel: string;
  };
  lanyard: {
    strapName: string;
    strapMonogram: string;
    roleBadge: string;
    roleHeadline: string;
    cardFullName: string;
    sideBadge: string;
    footerLeft: string;
    footerId: string;
    footerDomain: string;
    avatarUrl: string;
    avatarScale?: number;
    avatarOffsetY?: number;
    backSubtitle: string;
    backSkillsLine: string;
    backUrl: string;
  };
  about: {
    sectionTitle: string;
    hiText: string;
    firstName: string;
    lastName: string;
    portraitUrl: string;
    portraitScale?: number;
    portraitOffsetY?: number;
    paragraph1: string;
    paragraph2: string;
    contactBtnText: string;
    projectBtnText: string;
    stats: {
      projectsLabel: string;
      projectsCaption: string;
      projectsCountOverride?: number | null;
      certificatesLabel: string;
      certificatesCaption: string;
      certificatesCountOverride?: number | null;
      awardsLabel: string;
      awardsCaption: string;
      awardsCountOverride?: number | null;
    };
    spotify: {
      enabled: boolean;
      headingWhite: string;
      headingBlue: string;
      description: string;
      buttonText: string;
      embedUrl: string;
      externalUrl: string;
    };
  };
  education: EducationItem[];
  experience: ExperienceItem[];
  portfolio: {
    sectionTitle: string;
    projects: ProjectItem[];
    certificates: CertificateItem[];
    achievements: AchievementItem[];
    techStack: TechStackItem[];
  };
  contact: {
    sectionTitle: string;
    cardTitle: string;
    cardSubtitle: string;
    recipientEmail: string;
    guestbookEnabled: boolean;
    guestbookTitle: string;
    defaultWelcomeName: string;
    defaultWelcomeMessage: string;
  };
  socials: SocialLinkItem[];
  admin: {
    /** SHA-256 hex hash of admin PIN/password. Default hash below = "admin123" */
    pinHash: string;
  };
}

// SHA-256 of "admin123"
export const DEFAULT_ADMIN_PIN_HASH =
  '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';

export const DEFAULT_PORTFOLIO_CONFIG: PortfolioConfig = {
  site: {
    pageTitle: 'Stefano Tessari Abur | Portfolio',
    shortBrand: 'Stefano.dev',
    monogram: 'SF',
    preloaderText: 'Memuat assets...',
    footerTagline:
      'Membangun pengalaman web & mobile modern dengan presisi kode, arsitektur skalabel, dan dimensi 3D interaktif.',
    copyrightName: 'Stefano Tessari Abur',
  },
  home: {
    greetingGradient: 'Welcome to',
    greetingWhite: 'My Portfolio',
    rotatingRoles: [
      'Fullstack Developer',
      'Laravel & Node.js Engineer',
      'Flutter & Mobile Developer',
      'Creative Web Builder',
    ],
    heroBio:
      'Berawal dari rasa penasaran, sekarang jadi passion. Aku suka bereksperimen dengan kode, mengeksplorasi teknologi web maupun mobile, dan mengubah ide menjadi aplikasi nyata. Dari arsitektur backend yang solid sampai antarmuka interaktif modern, aku selalu berusaha membangun produk yang bukan cuma keren dilihat, tapi juga nyaman digunakan.',
    primaryCtaText: 'Lihat Projek',
    secondaryCtaText: 'Hubungi Saya',
    findMeLabel: 'FIND ME',
  },
  lanyard: {
    strapName: 'Stefano Abur',
    strapMonogram: 'SF',
    roleBadge: 'FULLSTACK',
    roleHeadline: 'DEVELOPER',
    cardFullName: 'STEFANO TESSARI ABUR',
    sideBadge: 'WEB & MOBILE',
    footerLeft: 'PORTFOLIO',
    footerId: 'ID // 090906',
    footerDomain: 'STEFANO.DEV',
    avatarUrl: 'https://avatars.githubusercontent.com/u/200875931?v=4',
    backSubtitle: 'FULLSTACK & MOBILE DEVELOPER',
    backSkillsLine: 'Laravel • Node.js • React • Flutter • Firebase',
    backUrl: 'github.com/stefano090906',
  },
  about: {
    sectionTitle: 'About Me',
    hiText: "Hi, I'm",
    firstName: 'Stefano',
    lastName: 'Tessari Abur',
    portraitUrl: 'https://avatars.githubusercontent.com/u/200875931?v=4',
    paragraph1:
      'Saya adalah **Fullstack & Mobile Developer** yang berfokus pada pengembangan solusi digital yang fungsional, skalabel, sekaligus menarik secara visual. Saya senang memadukan arsitektur backend yang rapi dengan antarmuka pengguna yang modern dan interaktif.',
    paragraph2:
      'Dengan **Laravel, Node.js, React, Flutter, dan Firebase**, saya mengubah berbagai kebutuhan kompleks—mulai dari sistem informasi kampus, otomasi berbasis AI/OCR, hingga aplikasi mobile berbasis geolokasi—menjadi produk digital yang intuitif, responsif, dan berdampak. Saat ini saya juga **terbuka untuk peluang Internship maupun kolaborasi proyek**.',
    contactBtnText: 'Hubungi Saya',
    projectBtnText: 'Lihat Projek',
    stats: {
      projectsLabel: 'PROJECTS',
      projectsCaption: 'Karya yang dibuat',
      projectsCountOverride: null,
      certificatesLabel: 'CERTIFICATES',
      certificatesCaption: 'Skill yang divalidasi',
      certificatesCountOverride: null,
      awardsLabel: 'AWARDS & BADGES',
      awardsCaption: 'Pencapaian diraih',
      awardsCountOverride: null,
    },
    spotify: {
      enabled: true,
      headingWhite: 'A little music.',
      headingBlue: 'A lot of ideas.',
      description:
        'Musik yang menemani proses saya merancang arsitektur kode dan mengubah ide menjadi aplikasi yang nyata. Intip playlist coding yang sering saya putar.',
      buttonText: 'Daily Rotation di Spotify',
      embedUrl:
        'https://open.spotify.com/embed/playlist/37i9dQZF1DX5trt9i14X7j?utm_source=generator&theme=0',
      externalUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX5trt9i14X7j',
    },
  },
  education: [
    {
      id: 'edu-1',
      institution: 'Teknik Informatika / Ilmu Komputer',
      subtitle: 'Fokus Software Engineering, Web & Mobile Development',
      period: '2024 – Sekarang',
      initials: 'TI',
      color: '#2563EB',
    },
    {
      id: 'edu-2',
      institution: 'Self-Taught & Open Source Builder',
      subtitle: 'Fullstack Web (Laravel, Node.js, React) & Mobile (Flutter)',
      period: '2023 – Sekarang',
      initials: 'OS',
      color: '#0EA5E9',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      organization: 'Collaborative Software Projects',
      role: 'Fullstack & Mobile Developer (Smart E-Kantin, Platform Nivora LMS)',
      period: '2025 – 2026',
      initials: 'CS',
      color: '#3B82F6',
    },
    {
      id: 'exp-2',
      organization: 'Independent Web App Creator',
      role: 'Creator HadirPro Geo-Attendance & Auto Sultan AI Finance',
      period: '2026',
      initials: 'IW',
      color: '#10B981',
    },
  ],
  portfolio: {
    sectionTitle: 'Portfolio',
    projects: [
      {
        slug: 'hadirpro',
        title: 'HadirPro — Sistem Absensi Karyawan',
        shortDesc:
          'Web App absensi & kehadiran karyawan modern dengan validasi Haversine Geofencing, deteksi anti-fake GPS, autentikasi PIN SHA-256, dan 9-sheet database otomatis.',
        fullDesc:
          'HadirPro adalah aplikasi web sistem absensi dan manajemen kehadiran karyawan berdesain dark-mode modern. Dibangun di atas ekosistem Google Apps Script, Google Sheets (9 sheet terotomasi penuh), dan Google Drive Storage untuk foto bukti kehadiran. Dilengkapi sistem keamanan autentikasi PIN terenkripsi SHA-256, perhitungan radius lokasi Haversine Geofencing presisi tinggi, serta perlindungan berlapis terhadap manipulasi lokasi (anti-fake GPS).',
        highlights: [
          'Autentikasi karyawan aman menggunakan hashing PIN SHA-256',
          'Validasi radius kantor real-time dengan algoritma Haversine Geofencing & Anti-Fake GPS',
          'Arsitektur serverless 9-sheet database otomatis terintegrasi dengan Google Drive Storage',
          'Antarmuka dark-mode responsif untuk perangkat mobile maupun desktop admin',
        ],
        technologies: [
          'JavaScript',
          'HTML5',
          'CSS3',
          'Google Apps Script',
          'Google Sheets DB',
          'Geolocation API',
        ],
        repoUrl: 'https://github.com/stefano090906/Aplikasi-Absensi-Karyawan-HadirPro-',
        liveUrl: '',
        imageUrl: '',
        category: 'Fullstack Web App',
        accentFrom: '#10B981',
        accentTo: '#2563EB',
        badge: 'GEOFENCING • SERVERLESS',
        previewStats: [
          { label: 'Security', value: 'SHA-256 + GPS' },
          { label: 'DB Engine', value: '9 Auto-Sheets' },
          { label: 'Mode', value: 'Mobile & Admin' },
        ],
      },
      {
        slug: 'auto-sultan',
        title: 'Auto Sultan — AI Personal Finance',
        shortDesc:
          'Aplikasi keuangan pribadi serverless bergaya Bento UI dengan Smart Natural-Language Parser ("Makan siang 35rb gopay") serta scan struk OCR Tesseract.js & Gemini Vision.',
        fullDesc:
          'Auto Sultan adalah web app manajemen keuangan pribadi modern dengan tampilan Bento UI minimalis dan responsif. Memudahkan pencatatan arus kas lewat 3 metode pintar: input manual terstruktur, ketik kilat menggunakan Natural-Language Smart Parser (contoh: "Makan siang 35rb gopay"), serta pemindaian foto struk belanja otomatis menggunakan OCR client-side Tesseract.js yang diperkuat integrasi opsional Gemini Vision API.',
        highlights: [
          'Smart Parser bahasa alami untuk mencatat transaksi dalam satu baris kalimat singkat',
          'Pemindaian struk belanja otomatis dengan OCR Tesseract.js & Gemini Vision AI',
          'Dashboard analitik Bento UI interaktif untuk pemantauan pemasukan, pengeluaran, dan dompet',
          'Sinkronisasi cloud bebas biaya server berbasis Google Apps Script & Spreadsheet',
        ],
        technologies: [
          'JavaScript',
          'Gemini Vision AI',
          'Tesseract.js',
          'HTML5',
          'CSS3',
          'Google Apps Script',
        ],
        repoUrl:
          'https://github.com/stefano090906/Aplikasi-keuangan-Auto-Sultan-menggunakan-spreadsheet',
        liveUrl: '',
        imageUrl: '',
        category: 'AI & FinTech Web',
        accentFrom: '#3B82F6',
        accentTo: '#8B5CF6',
        badge: 'AI OCR • SMART PARSER',
        previewStats: [
          { label: 'AI Engine', value: 'Gemini + OCR' },
          { label: 'Input', value: 'Smart NLP' },
          { label: 'Layout', value: 'Bento UI' },
        ],
      },
      {
        slug: 'smart-e-kantin',
        title: 'Smart E-Kantin Mobile',
        shortDesc:
          'Aplikasi mobile pemesanan kantin kampus digital berbasis Flutter & Firebase untuk mengurai antrean panjang dengan manajemen stok menu real-time.',
        fullDesc:
          'Smart E-Kantin adalah solusi transformasi digital kantin kampus berbasis mobile menggunakan Flutter dan Firebase. Dirancang untuk mengatasi penumpukan antrean pada jam istirahat serta pencatatan stok manual, aplikasi ini memungkinkan mahasiswa memesan makanan langsung dari smartphone, memantau ketersediaan menu secara real-time, dan membantu penjual mengelola pesanan masuk secara terstruktur.',
        highlights: [
          'Pemesanan menu digital nir-antrean dengan pembaruan status pesanan real-time',
          'Sinkronisasi stok makanan & minuman otomatis menggunakan Firebase backend',
          'Antarmuka pengguna lintas platform (Android/iOS) yang cepat dan intuitif dengan Flutter',
          'Dashboard manajemen menu dan transaksi praktis untuk mitra penjual kantin',
        ],
        technologies: ['Flutter', 'Dart', 'Firebase', 'Cloud Firestore', 'Mobile UI'],
        repoUrl: 'https://github.com/Joanilham/-SMART-E-KANTIN',
        liveUrl: '',
        imageUrl: '',
        category: 'Mobile App',
        accentFrom: '#2563EB',
        accentTo: '#06B6D4',
        badge: 'FLUTTER • REALTIME',
        previewStats: [
          { label: 'Platform', value: 'Flutter Mobile' },
          { label: 'Backend', value: 'Firebase' },
          { label: 'Sync', value: 'Real-Time' },
        ],
      },
      {
        slug: 'platform-nivora',
        title: 'Platform Nivora — Bimbel & LMS',
        shortDesc:
          'Sistem Informasi Bimbingan Belajar & Learning Management System (LMS) terpadu berbasis Laravel untuk manajemen kelas, modul materi, dan progres siswa.',
        fullDesc:
          'Platform Nivora adalah Sistem Informasi Bimbingan Belajar dan LMS Terpadu yang dibangun dengan framework Laravel & Blade. Menggantikan distribusi materi yang sebelumnya tersebar di grup pesan instan menjadi satu ekosistem pembelajaran terpusat: mencakup operasional akademik bimbel, akses modul terstruktur sebelum sesi tatap muka, manajemen jadwal pengajar, serta pelacakan perkembangan belajar siswa.',
        highlights: [
          'Ekosistem terpadu operasional administrasi bimbel dan Learning Management System (LMS)',
          'Distribusi modul belajar digital terstruktur dan pelacakan progres akademik siswa',
          'Manajemen multi-role untuk Admin, Pengajar/Tutor, dan Siswa dengan Laravel MVC',
          'Antarmuka Blade modern yang bersih dan ramah perangkat mobile maupun laptop',
        ],
        technologies: ['Laravel', 'PHP', 'Blade', 'MySQL', 'JavaScript', 'CSS3'],
        repoUrl: 'https://github.com/Joanilham/sistem_infromasi_bimbel',
        liveUrl: '',
        imageUrl: '',
        category: 'EdTech & Enterprise',
        accentFrom: '#EF4444',
        accentTo: '#3B82F6',
        badge: 'LARAVEL • EDTECH LMS',
        previewStats: [
          { label: 'Framework', value: 'Laravel PHP' },
          { label: 'Architecture', value: 'Multi-Role LMS' },
          { label: 'Database', value: 'Relational SQL' },
        ],
      },
      {
        slug: 'rbac-rest-api',
        title: 'RBAC Interoperability REST API',
        shortDesc:
          'Layanan RESTful API backend dengan sistem keamanan Role-Based Access Control (RBAC), autentikasi token JWT, dan database SQLite di atas Node.js & Express.',
        fullDesc:
          'Proyek arsitektur backend interoperabilitas yang mengimplementasikan pengamanan endpoint REST API berbasis Role-Based Access Control (RBAC) menggunakan Node.js, Express, JSON Web Token (JWT), dan SQLite. Memisahkan hak akses pengguna berdasarkan peran secara granular lewat middleware otorisasi modular yang siap diintegrasikan dengan berbagai aplikasi frontend maupun layanan pihak ketiga.',
        highlights: [
          'Autentikasi stateless aman menggunakan tanda tangan JSON Web Token (JWT)',
          'Middleware Role-Based Access Control (RBAC) granular untuk proteksi endpoint per level peran',
          'Penyimpanan data ringan berkinerja tinggi dengan SQLite & query terparameterisasi',
          'Desain RESTful API standar dengan respons JSON konsisten untuk interoperabilitas sistem',
        ],
        technologies: ['Node.js', 'Express', 'JWT', 'SQLite', 'JavaScript', 'REST API'],
        repoUrl: 'https://github.com/stefano090906/praktikum_RBAC_interopabilitas',
        liveUrl: '',
        imageUrl: '',
        category: 'Backend & Security',
        accentFrom: '#0EA5E9',
        accentTo: '#22C55E',
        badge: 'NODE.JS • JWT RBAC',
        previewStats: [
          { label: 'Auth', value: 'JWT Bearer' },
          { label: 'Access', value: 'Granular RBAC' },
          { label: 'Runtime', value: 'Node + Express' },
        ],
      },
      {
        slug: 'geo-catatan',
        title: 'Geo Catatan — Flutter Map Notes',
        shortDesc:
          'Aplikasi catatan berbasis peta interaktif menggunakan Flutter, flutter_map, Geolocator, reverse geocoding alamat otomatis, dan marker kategori kustom.',
        fullDesc:
          'Geo Catatan adalah aplikasi mobile pencatatan berbasis lokasi geografis yang dibangun menggunakan Flutter. Menggabungkan peta interaktif flutter_map dengan pelacakan koordinat GPS akurat dari Geolocator serta konversi koordinat ke nama jalan/alamat otomatis (reverse geocoding). Pengguna dapat menandai titik lokasi penting dengan ikon kategori kustom dan menyimpan riwayat catatan secara persisten.',
        highlights: [
          'Visualisasi peta interaktif responsif menggunakan flutter_map dengan marker kategori berwarna',
          'Deteksi posisi GPS akurat dan reverse geocoding otomatis menjadi alamat lengkap',
          'Penyimpanan lokal persisten menggunakan SharedPreferences untuk akses cepat',
          'Desain UI mobile bersih dengan navigasi titik koordinat yang mulus',
        ],
        technologies: [
          'Flutter',
          'Dart',
          'Flutter Map',
          'Geolocator',
          'Geocoding',
          'SharedPreferences',
        ],
        repoUrl: 'https://github.com/stefano090906/praktikum_geo_catatan',
        liveUrl: '',
        imageUrl: '',
        category: 'GIS & Mobile App',
        accentFrom: '#3B82F6',
        accentTo: '#14B8A6',
        badge: 'GIS MAP • FLUTTER',
        previewStats: [
          { label: 'Map SDK', value: 'Flutter Map' },
          { label: 'Feature', value: 'Reverse Geocode' },
          { label: 'Storage', value: 'Local Persist' },
        ],
      },
    ],
    certificates: [
      {
        id: 'cert-fullstack',
        title: 'Fullstack Web Development (Laravel & Node.js)',
        issuer: 'Software Engineering Competency',
        date: '2026',
        credentialId: 'FSW-STA-2026',
        skills: ['Laravel', 'Node.js', 'Express', 'REST API', 'MVC Architecture'],
        accent: '#3B82F6',
        imageUrl: '',
      },
      {
        id: 'cert-flutter',
        title: 'Cross-Platform Mobile Development with Flutter & Firebase',
        issuer: 'Mobile App Development Track',
        date: '2026',
        credentialId: 'FLT-STA-2026',
        skills: ['Flutter', 'Dart', 'Cloud Firestore', 'Geolocation', 'State Management'],
        accent: '#06B6D4',
        imageUrl: '',
      },
      {
        id: 'cert-security',
        title: 'Backend API Interoperability, JWT & RBAC Security',
        issuer: 'Backend & Distributed Systems',
        date: '2025',
        credentialId: 'API-RBAC-2025',
        skills: ['JWT Auth', 'RBAC', 'SQLite / MySQL', 'API Design', 'SHA-256'],
        accent: '#6366F1',
        imageUrl: '',
      },
    ],
    achievements: [
      {
        id: 'ach-pull-shark',
        title: 'GitHub Pull Shark Achievement',
        org: 'GitHub Open Source Community',
        year: '2026',
        desc: 'Penghargaan resmi GitHub atas kontribusi Pull Request yang berhasil di-merge pada proyek kolaborasi pengembangan perangkat lunak tim.',
        badgeText: 'PULL SHARK',
        accent: '#3B82F6',
      },
      {
        id: 'ach-yolo',
        title: 'GitHub YOLO Shipper Badge',
        org: 'GitHub Engineering Milestone',
        year: '2026',
        desc: 'Pengakuan atas kecepatan eksekusi deployment dan penggabungan fitur produksi dalam siklus pengembangan aplikasi kolaboratif.',
        badgeText: 'YOLO BADGE',
        accent: '#0EA5E9',
      },
      {
        id: 'ach-multiplatform',
        title: '9+ Production & Academic Repositories Shipped',
        org: 'Web, Mobile, AI OCR & GIS Portfolio',
        year: '2025 – 2026',
        desc: 'Membangun dan mempublikasikan ekosistem proyek lintas platform mulai dari LMS Laravel, E-Kantin Flutter, REST API RBAC, hingga AI Finance Web App.',
        badgeText: 'BUILDER',
        accent: '#10B981',
      },
    ],
    techStack: [
      { id: 'ts-1', name: 'React', iconKey: 'react', color: '#61DAFB' },
      { id: 'ts-2', name: 'TypeScript', iconKey: 'typescript', color: '#3178C6' },
      { id: 'ts-3', name: 'JavaScript', iconKey: 'javascript', color: '#F7DF1E' },
      { id: 'ts-4', name: 'Laravel', iconKey: 'laravel', color: '#FF2D20' },
      { id: 'ts-5', name: 'Node.js', iconKey: 'nodejs', color: '#5FA04E' },
      { id: 'ts-6', name: 'Flutter', iconKey: 'flutter', color: '#38BDF8' },
      { id: 'ts-7', name: 'Dart', iconKey: 'dart', color: '#0175C2' },
      { id: 'ts-8', name: 'PHP', iconKey: 'php', color: '#777BB4' },
      { id: 'ts-9', name: 'Firebase', iconKey: 'firebase', color: '#FFCA28' },
      { id: 'ts-10', name: 'MySQL', iconKey: 'mysql', color: '#38BDF8' },
      { id: 'ts-11', name: 'SQLite', iconKey: 'sqlite', color: '#60A5FA' },
      { id: 'ts-12', name: 'Express', iconKey: 'express', color: '#E2E8F0' },
      { id: 'ts-13', name: 'HTML5', iconKey: 'html5', color: '#E34F26' },
      { id: 'ts-14', name: 'CSS3', iconKey: 'css3', color: '#2965F1' },
      { id: 'ts-15', name: 'Apps Script', iconKey: 'appsscript', color: '#4285F4' },
      { id: 'ts-16', name: 'Git', iconKey: 'git', color: '#F05032' },
      { id: 'ts-17', name: 'GitHub', iconKey: 'github', color: '#FFFFFF' },
      { id: 'ts-18', name: 'Vite', iconKey: 'vite', color: '#A855F7' },
    ],
  },
  contact: {
    sectionTitle: 'Hubungi saya',
    cardTitle: 'Hubungi',
    cardSubtitle:
      'Ada peluang internship, kolaborasi proyek, atau mau diskusi? Langsung kirim pesan aja ya.',
    recipientEmail: 'stefanoabur@gmail.com',
    guestbookEnabled: true,
    guestbookTitle: 'Komentar',
    defaultWelcomeName: 'Visitor',
    defaultWelcomeMessage:
      'Keren banget portofolio 3D Lanyard & Liquid Glass-nya! Sukses terus 🔥',
  },
  socials: [
    {
      id: 'soc-github',
      platform: 'github',
      label: 'GitHub',
      handle: '@stefano090906',
      url: 'https://github.com/stefano090906',
      showInHero: true,
      showInContact: true,
    },
    {
      id: 'soc-linkedin',
      platform: 'linkedin',
      label: 'LinkedIn',
      handle: 'Stefano Abur',
      url: 'https://www.linkedin.com/in/stefano-abur-a100113b3?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      showInHero: true,
      showInContact: true,
    },
    {
      id: 'soc-instagram',
      platform: 'instagram',
      label: 'Instagram',
      handle: '@fanoabr_',
      url: 'https://www.instagram.com/fanoabr_?bqrl=cGFiNGtjYzA3OXY1',
      showInHero: true,
      showInContact: true,
    },
    {
      id: 'soc-email',
      platform: 'email',
      label: 'Email',
      handle: 'stefanoabur@gmail.com',
      url: 'mailto:stefanoabur@gmail.com',
      showInHero: true,
      showInContact: true,
    },
  ],
  admin: {
    pinHash: DEFAULT_ADMIN_PIN_HASH,
  },
};
