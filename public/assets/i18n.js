(function () {
  const I18N = {
    en: {
      bio: null,
      bullets: null,
      tabPreview: 'Preview',
      tabRaw: 'Raw',
      rawSaved: 'Saved README.md',
      rawSynced: 'Auto-Synced Snapshot',
      rawCopy: 'Copy Markdown',
      rawDownload: 'Download README.md',
      copied: 'Copied!',
      copyBio: 'Copy Bio',
      savePdf: 'Save PDF',
      installApp: 'Install App',
      inbox: 'Inbox',
      navJump: 'Jump:',
      navSkills: 'Skills',
      navProjects: 'Projects',
      navRepos: 'Repositories',
      navTimeline: 'Experience',
      navTestimonials: 'Testimonials',
      navCerts: 'Certifications',
      navStats: 'Stats',
      navActivity: 'Activity',
      hSkills: 'Skills & Proficiency',
      hProjects: 'Featured Projects',
      hRepos: 'All GitHub Repositories',
      hTimeline: 'Experience & Education',
      hTestimonials: 'Colleague & Client Testimonials',
      hCerts: 'Certifications & Achievements',
      hStats: 'GitHub Stats & Contribution Streak',
      hActivity: 'Recent GitHub Activity',
      filterAll: 'All',
      filterMobile: 'Mobile',
      filterWeb: 'Web',
      searchProjects: 'Find a project by title or technology (e.g. Swift, Flutter, TypeScript)...',
      searchRepos: 'Search all public repositories by name, description, or topic...',
      projectsEmptyText: 'No projects match your current filter.',
      projectsEmptyReset: 'Reset filters',
      repoRefresh: 'Refresh',
      repoSourcesOnly: 'Sources only',
      repoSortUpdated: 'Recently updated',
      repoSortStars: 'Most stars',
      repoSortName: 'Name (A–Z)',
      caseStudy: 'Case Study',
      liveDemo: 'Live Demo ↗',
      githubRepo: 'GitHub Repo ↗',
      sendMsg: 'Send Message',
      qrTab: 'QR Code',
      topBtn: 'Top',
      skillAdvanced: 'Advanced',
      skillLearning: 'Learning',
      skillFilterBtn: 'Filter projects →',
      skillMatches: ['3 matching projects', '1 matching project', '1 matching project', '1 matching project'],
      skillSec: [
        { label: 'JavaScript / HTML / CSS', btn: '(2 projects)' },
        { label: 'Mobile (iOS & Android)', btn: '(3 projects)' },
        { label: 'UI / UX (Figma, Adobe XD, Photoshop)' },
        { label: 'QA (Playwright, Pytest, Postman, SQL)' },
        { label: 'IT Infrastructure (Active Directory, GPO, LAN/WAN)' },
      ],
      timelineFilters: { all: 'All', experience: 'Experience', education: 'Education' },
      certFilters: { all: 'All', credential: 'Credentials', achievement: 'Achievements' },
      activityFilters: { all: 'All', push: 'Commits', pr: 'Pull Requests', repo: 'Repos' },
      viewAll: 'View All',
      carousel: 'Carousel',
      drawerStats: ['Stars', 'Forks', 'Last Updated'],
      drawerSections: ['Overview', 'Problem', 'Solution', 'Key Highlights', 'Tech Stack', 'Latest Public Commit'],
      drawerBtns: { live: 'Live Demo ↗', repo: 'View on GitHub ↗', share: 'Copy Link', copyRepo: 'Copy Repo URL' },
      contactModal: {
        title: 'Contact Ismayil Tahmazov',
        copyEmail: 'Copy email',
        openMail: 'Open Mail App',
        nameLbl: 'Your Name',
        emailLbl: 'Your Email',
        subjectLbl: 'Subject',
        msgLbl: 'Message',
        copyDetails: 'Copy Details',
        submit: 'Send Message',
      },
      projects: {
        'ISIPlay-iOS': {
          cardDesc: 'Interactive iOS interface and app emulator built for the browser with responsive touch-style navigation.',
          role: 'Creator & Frontend / Mobile UI Developer',
          summary: 'Interactive iOS interface and app emulator built for the browser with responsive touch-style navigation.',
          problem: 'Demonstrating mobile app flows and iOS interaction patterns directly in a browser without requiring Xcode or TestFlight installation.',
          solution: 'Built a lightweight web-based iOS shell featuring familiar home-screen ergonomics, interactive app launching, and touch-friendly transitions.',
          highlights: [
            'Zero-install browser preview deployed via GitHub Pages for instant recruiter demos.',
            'Mimics native iOS layout proportions, iconography rhythm, and gesture-inspired transitions.',
            'Pure JavaScript, HTML, and CSS implementation keeping load times minimal on mobile and desktop.',
          ],
        },
        'SwiftUI-Weather': {
          cardDesc: 'Native iOS weather forecast application crafted with declarative SwiftUI views, day/night themes, and multi-day cards.',
          role: 'iOS Developer',
          summary: 'Native iOS weather forecast application crafted with declarative SwiftUI views, day/night themes, and multi-day cards.',
          problem: 'Translating live-feeling forecast data into clean, glanceable native iOS screens with smooth visual state changes.',
          solution: 'Composed modular SwiftUI view hierarchies with reusable forecast tiles, adaptive SF Symbols, and instant day/night mode switching.',
          highlights: [
            'Declarative SwiftUI architecture separating weather cards, gradients, and state toggles.',
            'Responsive day/night visual palette adapting sky gradients and iconography together.',
            'Built as part of Ismayil’s active native iOS learning and prototyping track.',
          ],
        },
        simpleFlutterExamApp: {
          cardDesc: 'Cross-platform mobile quiz and exam practice application built with Flutter widgets and state-driven scoring.',
          role: 'Flutter Developer',
          summary: 'Cross-platform mobile quiz and exam practice application built with Flutter widgets and state-driven scoring.',
          problem: 'Giving learners a focused mobile interface to step through exam questions, verify choices, and track progress without distractions.',
          solution: 'Implemented a Dart/Flutter application with clean widget separation, reactive score tracking, and instant answer feedback flows.',
          highlights: [
            'Single Dart codebase structured for cross-platform Android and mobile deployment.',
            'Predictable state transitions across question navigation, answer selection, and result summary.',
            'Material widget styling tuned for readability on compact phone viewports.',
          ],
        },
        'Nigar-headhunter': {
          cardDesc: 'AI career assistant web app featuring ATS-friendly CV generation, vacancy matching, and interview preparation.',
          role: 'Full-Stack Web Developer',
          summary: 'AI career assistant web app featuring ATS-friendly CV generation, vacancy matching, and interview preparation.',
          problem: 'Job seekers spend hours rewriting CVs for each role and preparing unstructured answers for screening interviews.',
          solution: 'Created a TypeScript and React web application combining structured resume workflows with AI-assisted vacancy matching and interview prep.',
          highlights: [
            'Typed React frontend guiding users smoothly from profile input to tailored CV output.',
            'Role-matching workflow aligned with ATS readability and recruiter scan patterns.',
            'Combines practical UI/UX craftsmanship with modern LLM-assisted product flows.',
          ],
        },
        KinoVault: {
          cardDesc: 'Online cinema web application for browsing film catalogs, filtering genres, and exploring movie details.',
          role: 'Frontend / Full-Stack Developer',
          summary: 'Online cinema web application for browsing film catalogs, filtering genres, and exploring movie details.',
          problem: 'Browsing large media catalogs quickly requires intuitive filtering, strong visual hierarchy, and crisp detail views.',
          solution: 'Engineered a responsive web catalog supporting genre discovery, poster-first card grids, and rich detail views for individual titles.',
          highlights: [
            'Responsive grid layout maintaining crisp card rhythm across mobile and widescreen viewports.',
            'TypeScript and CSS architecture built for maintainable catalog filtering and detail navigation.',
            'Focused on media browsing ergonomics and fast visual scanning.',
          ],
        },
        FMdataA: {
          cardDesc: 'Lightweight BI & data analytics web app supporting CSV/Excel import, cross-filtered charts, and automated insights.',
          role: 'Full-Stack Web Developer',
          summary: 'Lightweight BI & data analytics web app supporting CSV/Excel import, cross-filtered charts, and automated insights.',
          problem: 'Inspecting spreadsheets and spotting trends often forces teams into heavy BI tooling for quick exploratory analysis.',
          solution: 'Built a browser-friendly analytics tool for ingesting tabular files, cross-filtering visual metrics, and surfacing clear summary insights.',
          highlights: [
            'Designed around rapid upload-to-insight workflows for everyday CSV and Excel datasets.',
            'Interactive cross-filtering keeps charts and summaries synchronized cleanly.',
            'Pairs TypeScript data handling with clean, distraction-free dashboard presentation.',
          ],
        },
      },
      timeline: null,
      testimonials: null,
      certs: null,
      statsLabels: {
        overview: 'GitHub Overview',
        streak: 'Contribution Streak',
        pastYear: 'Past 12 months',
        repos: 'Repositories',
        stars: 'Total Stars',
        followers: 'Followers',
        breakdown: 'Language Breakdown',
        contribs: 'Contributions',
        currentStreak: 'Current Streak',
        longestStreak: 'Longest Streak',
      },
      skipLink: 'Skip to main content',
      printAtsRole: 'Mobile & Full-Stack Web Developer (Flutter · Swift · TypeScript · React)',
      ghTipLabels: ['Public repos', 'Total stars', 'Yearly commits', 'Current streak'],
      ghTipActions: ['View stats', 'Browse repos', 'Profile ↗'],
      liTipDesc: 'Mobile & Full-Stack Web Developer · 5+ yrs IT & Engineering (Flutter, Swift, React, TypeScript)',
      liTipActions: ['Experience', 'Credentials', 'Profile ↗'],
      gmTipTitle: 'Direct Contact',
      gmTipPlace: 'Baku / Remote',
      gmTipDesc: 'tahmazov.ismayil@gmail.com — Open to mobile, frontend, and full-stack opportunities.',
      gmTipBtns: ['Message', 'QR Card', 'Copy Email'],
      igTipDesc: 'Developer snapshots, mobile UI experiments, and day-to-day life in Baku.',
      igTipAction: 'Open Instagram ↗',
      repoInspectBtn: 'Inspect README',
      repoAllLanguages: 'All languages',
      repoCountSuffix: 'repositories',
      repoShownTpl: '{shown} of {total} shown',
      repoLoadingList: 'Loading repositories...',
      repoEmpty: 'No repositories match your current search or language filter.',
      repoSyncing: 'Syncing public repositories...',
      repoLoadError: 'Unable to load repositories right now.',
      repoSyncedLive: 'Synced live from GitHub',
      repoSyncedProfile: 'Synced from public GitHub profile',
      repoUpdatedPrefix: 'Updated',
      repoForkBadge: 'Fork',
      repoShowMoreTpl: 'Show {next} more ({remaining} remaining)',
      repoDrawerStats: ['Stars', 'Forks', 'Branch', 'Last Updated'],
      repoDrawerRendered: 'Rendered README',
      repoDrawerRaw: 'Raw Markdown',
      repoNoDesc: 'Public GitHub repository.',
      repoNoReadme: 'No README.md found in this repository.',
      repoLoadingReadme: 'Fetching README.md from GitHub...',
      repoReadmeError: 'Could not fetch README.md right now. Open on GitHub to view files.',
      caseTabs: { overview: 'Case Study', arch: 'Architecture', readme: 'README.md', preview: 'Live Preview' },
      caseReadmeRendered: 'Rendered',
      caseReadmeRaw: 'Raw Markdown',
      casePreviewLoad: 'Load Interactive Preview',
      casePreviewFull: 'Open Fullscreen ↗',
      casePreviewPlaceholder: 'Click "Load Interactive Preview" to launch the live browser demo inline.',
      archHeadings: ['System Data & Interaction Flow', 'Core Modules & Responsibilities', 'Key Engineering Decisions'],
      projectArchitectures: null,
      inboxUi: {
        title: 'Contact Inbox',
        setupTitle: 'Create Inbox Password',
        setupHint: 'First-run setup: choose an 8+ character password to protect your contact inbox. It is hashed and stored securely on the server.',
        setupInputPh: 'Choose admin password (8+ chars)',
        setupSubmit: 'Save Password & Open Inbox',
        loginTitle: 'Unlock Contact Inbox',
        loginHint: 'Enter your inbox password or configured ADMIN_TOKEN to view and triage messages.',
        loginInputPh: 'Admin password or token',
        loginSubmit: 'Unlock Inbox',
        filters: { all: 'All', new: 'New', read: 'Read', replied: 'Replied', archived: 'Archived' },
        statuses: { new: 'New', read: 'Read', replied: 'Replied', archived: 'Archived' },
        refresh: 'Refresh',
        signOut: 'Sign Out',
        reply: 'Reply via Email',
        del: 'Delete',
        emptyAll: 'No messages received yet.',
        totalSuffix: 'total',
      },
    },
    az: {
      bio: 'Veb tətbiqlərin yaradılmasında təcrübəyə malik mobil proqramçıyəm. Photoshop, Adobe XD, Figma, UI/UX, HTML, CSS, TypeScript, React Native, Node və React kimi texnologiyalarla işləmişəm, tam-stek veb təlimi keçmişəm; lakin məni ən çox Flutter və Swift ilə mobil tətbiq hazırlamaq ilhamlandırır. Layihələrimə nəzər yetirin!',
      bullets: [
        '🔭 Hazırda mobil tətbiqlər üzərində işləyirəm',
        '🌱 Android üçün Flutter və iOS üçün Swift öyrənirəm',
        '💬 Mənimlə müzakirə edin: texnologiya, "Flash" və "This Is Us" serialları',
        '⚡ Dillər: Swift, React, JavaScript, Flutter',
        '🕵️‍ Baq axtarışındayam',
      ],
      tabPreview: 'Önizləmə',
      tabRaw: 'Raw Markdown',
      rawSaved: 'Saxlanılmış README.md',
      rawSynced: 'Avto-sinxron versiya',
      rawCopy: 'Markdown kopyala',
      rawDownload: 'README.md yüklə',
      copied: 'Kopyalandı!',
      copyBio: 'Bio kopyala',
      savePdf: 'PDF saxla',
      installApp: 'Tətbiqi yüklə',
      inbox: 'Gələnlər',
      navJump: 'Keçid:',
      navSkills: 'Bacarıqlar',
      navProjects: 'Layihələr',
      navRepos: 'Repozitoriyalar',
      navTimeline: 'Təcrübə',
      navTestimonials: 'Rəylər',
      navCerts: 'Sertifikatlar',
      navStats: 'Statistika',
      navActivity: 'Aktivlik',
      hSkills: 'Bacarıqlar və Səviyyə',
      hProjects: 'Seçilmiş Layihələr',
      hRepos: 'Bütün GitHub Repozitoriyaları',
      hTimeline: 'Təcrübə və Təhsil',
      hTestimonials: 'Həmkar və Müştəri Rəyləri',
      hCerts: 'Sertifikatlar və Nailiyyətlər',
      hStats: 'GitHub Statistikası və Seriya',
      hActivity: 'Son GitHub Aktivliyi',
      filterAll: 'Hamısı',
      filterMobile: 'Mobil',
      filterWeb: 'Veb',
      searchProjects: 'Başlıq və ya texnologiya üzrə axtarın (məs. Swift, Flutter, TypeScript)...',
      searchRepos: 'Bütün açıq repozitoriyalarda ad, təsvir və ya mövzu üzrə axtarın...',
      projectsEmptyText: 'Seçilmiş filtrə uyğun layihə tapılmadı.',
      projectsEmptyReset: 'Filtrləri sıfırla',
      repoRefresh: 'Yenilə',
      repoSourcesOnly: 'Yalnız əsas repolar',
      repoSortUpdated: 'Son yenilənənlər',
      repoSortStars: 'Ən çox ulduz',
      repoSortName: 'Ad (A–Z)',
      caseStudy: 'Layihə icmalı',
      liveDemo: 'Canlı Demo ↗',
      githubRepo: 'GitHub Repo ↗',
      sendMsg: 'Mesaj göndər',
      qrTab: 'QR Kod',
      topBtn: 'Yuxarı',
      skillAdvanced: 'İrəli səviyyə',
      skillLearning: 'Öyrənilir',
      skillFilterBtn: 'Layihələri süz →',
      skillMatches: ['3 uyğun layihə', '1 uyğun layihə', '1 uyğun layihə', '1 uyğun layihə'],
      skillSec: [
        { label: 'JavaScript / HTML / CSS', btn: '(2 layihə)' },
        { label: 'Mobil (iOS və Android)', btn: '(3 layihə)' },
        { label: 'UI / UX (Figma, Adobe XD, Photoshop)' },
        { label: 'QA (Playwright, Pytest, Postman, SQL)' },
        { label: 'İT İnfrastrukturu (Active Directory, GPO, LAN/WAN)' },
      ],
      timelineFilters: { all: 'Hamısı', experience: 'Təcrübə', education: 'Təhsil' },
      certFilters: { all: 'Hamısı', credential: 'Sertifikatlar', achievement: 'Nailiyyətlər' },
      activityFilters: { all: 'Hamısı', push: 'Kommitlər', pr: 'Pull Request-lər', repo: 'Repolar' },
      viewAll: 'Hamısına bax',
      carousel: 'Karusel',
      drawerStats: ['Ulduzlar', 'Forklar', 'Son yenilənmə'],
      drawerSections: ['Ümumi baxış', 'Problem', 'Həll yolu', 'Əsas məqamlar', 'Texnologiyalar', 'Son açıq kommit'],
      drawerBtns: { live: 'Canlı Demo ↗', repo: 'GitHub-da bax ↗', share: 'Linki kopyala', copyRepo: 'Repo linkini kopyala' },
      contactModal: {
        title: 'İsmayıl Təhməzov ilə əlaqə',
        copyEmail: 'E-poçtu kopyala',
        openMail: 'Poçt tətbiqini aç',
        nameLbl: 'Adınız',
        emailLbl: 'E-poçtunuz',
        subjectLbl: 'Mövzu',
        msgLbl: 'Mesaj',
        copyDetails: 'Məlumatları kopyala',
        submit: 'Mesaj göndər',
      },
      projects: {
        'ISIPlay-iOS': {
          cardDesc: 'Brauzerdə toxunuş tipli naviqasiya ilə işləyən interaktiv iOS interfeysi və tətbiq emulyatoru.',
          role: 'Müəllif və Frontend / Mobil UI Proqramçı',
          summary: 'Brauzerdə toxunuş tipli naviqasiya ilə işləyən interaktiv iOS interfeysi və tətbiq emulyatoru.',
          problem: 'Xcode və ya TestFlight quraşdırmadan mobil tətbiq axınlarını və iOS qarşılıqlı əlaqəsini birbaşa brauzerdə nümayiş etdirmək.',
          solution: 'Tanış əsas ekran ergonomikası, interaktiv tətbiq açılışı və axıcı keçidlər təqdim edən yüngül veb əsaslı iOS örtüyü hazırlanıb.',
          highlights: [
            'İşəgötürənlərin dərhal yoxlaması üçün GitHub Pages üzərində quraşdırmasız brauzer önizləməsi.',
            'Yerli iOS ölçü nisbətlərini, ikon ritmini və jestə əsaslanan keçidləri əks etdirir.',
            'Mobil və masaüstü cihazlarda sürətli yüklənmə üçün təmiz JavaScript, HTML və CSS ilə yazılıb.',
          ],
        },
        'SwiftUI-Weather': {
          cardDesc: 'Deklarativ SwiftUI görünüşləri, gündüz/gecə mövzuları və çoxgünlük kartlarla hazırlanmış yerli iOS hava proqnozu tətbiqi.',
          role: 'iOS Proqramçısı',
          summary: 'Deklarativ SwiftUI görünüşləri, gündüz/gecə mövzuları və çoxgünlük kartlarla hazırlanmış yerli iOS hava proqnozu tətbiqi.',
          problem: 'Hava proqnozu məlumatlarını hamar vizual vəziyyət keçidləri ilə aydın və baxımlı iOS ekranlarına çevirmək.',
          solution: 'Təkrar istifadə olunan proqnoz blokları, adaptiv SF Symbols və ani gündüz/gecə rejimi ilə modul SwiftUI strukturu qurulub.',
          highlights: [
            'Hava kartlarını, qradiyentləri və vəziyyət düymələrini ayıran deklarativ SwiftUI arxitekturası.',
            'Səma qradiyentlərini və ikonları sinxron dəyişən gündüz/gecə rəng palitrası.',
            'İsmayılın aktiv yerli iOS öyrənmə və prototipləmə istiqaməti çərçivəsində yaradılıb.',
          ],
        },
        simpleFlutterExamApp: {
          cardDesc: 'Flutter vidcetləri və vəziyyət əsaslı bal hesablaması ilə qurulmuş kross-platforma mobil test və imtahan tətbiqi.',
          role: 'Flutter Proqramçısı',
          summary: 'Flutter vidcetləri və vəziyyət əsaslı bal hesablaması ilə qurulmuş kross-platforma mobil test və imtahan tətbiqi.',
          problem: 'Öyrənənlərə diqqəti yayındırmadan imtahan suallarını keçmək, cavabları yoxlamaq və nəticəni izləmək üçün rahat mobil mühit vermək.',
          solution: 'Təmiz vidcet bölgüsü, reaktiv xal izləmə və dərhal cavab rəyi ilə Dart/Flutter tətbiqi hazırlanıb.',
          highlights: [
            'Kross-platforma Android və mobil yayım üçün tək Dart kod bazası.',
            'Sual naviqasiyası, cavab seçimi və yekun nəticə arasında proqnozlaşdırıla bilən vəziyyət keçidləri.',
            'Kiçik telefon ekranlarında rahat oxunuş üçün tənzimlənmiş Material vidcet dizaynı.',
          ],
        },
        'Nigar-headhunter': {
          cardDesc: 'ATS-uyğun CV yaradılması, vakansiya uyğunlaşdırması və müsahibə hazırlığı təqdim edən süni intellekt karyera köməkçisi.',
          role: 'Tam-Stek Veb Proqramçı',
          summary: 'ATS-uyğun CV yaradılması, vakansiya uyğunlaşdırması və müsahibə hazırlığı təqdim edən süni intellekt karyera köməkçisi.',
          problem: 'İş axtaranlar hər vakansiya üçün CV-ni yenidən yazmağa və müsahibə suallarına hazırlaşmağa saatlarla vaxt itirirlər.',
          solution: 'Strukturlaşdırılmış CV axınlarını süni intellekt əsaslı vakansiya analizi və müsahibə hazırlığı ilə birləşdirən TypeScript/React tətbiqi yaradılıb.',
          highlights: [
            'İstifadəçini profil məlumatlarından fərdiləşdirilmiş CV nəticəsinə aparan tipləşdirilmiş React interfeysi.',
            'ATS oxunaqlılığına və rekruterlərin baxış vərdişlərinə uyğunlaşdırılmış rol uyğunlaşdırma axını.',
            'Praktiki UI/UX bacarıqlarını müasir LLM məhsul ssenariləri ilə birləşdirir.',
          ],
        },
        KinoVault: {
          cardDesc: 'Film kataloqlarına baxmaq, janrlar üzrə süzmək və film detallarını araşdırmaq üçün onlayn kinoteatr veb tətbiqi.',
          role: 'Frontend / Tam-Stek Proqramçı',
          summary: 'Film kataloqlarına baxmaq, janrlar üzrə süzmək və film detallarını araşdırmaq üçün onlayn kinoteatr veb tətbiqi.',
          problem: 'Böyük media kataloqlarında sürətli naviqasiya üçün intuitiv filtrlər, aydın vizual iyerarxiya və ətraflı kart səhifələri tələb olunur.',
          solution: 'Janr kəşfi, afişa yönümlü şəbəkə və hər film üçün zəngin detal görünüşü təqdim edən responsiv kataloq qurulub.',
          highlights: [
            'Mobil və geniş ekranlarda səliqəli kart ritmini qoruyan responsiv şəbəkə quruluşu.',
            'Davamlı kataloq filtrləməsi və naviqasiya üçün TypeScript və CSS arxitekturası.',
            'Media axtarışı rahatlığı və sürətli vizual qavrayış üçün optimallaşdırılıb.',
          ],
        },
        FMdataA: {
          cardDesc: 'CSV/Excel idxalı, çarpaz süzülən qrafiklər və avtomatik analitik nəticələr təqdim edən yüngül BI veb tətbiqi.',
          role: 'Tam-Stek Veb Proqramçı',
          summary: 'CSV/Excel idxalı, çarpaz süzülən qrafiklər və avtomatik analitik nəticələr təqdim edən yüngül BI veb tətbiqi.',
          problem: 'Cədvəlləri araşdırmaq və meyilləri görmək üçün komandalar çox vaxt ağır BI alətlərindən istifadə etməyə məcbur qalır.',
          solution: 'Cədvəl fayllarını qəbul edən, göstəriciləri çarpaz süzən və aydın xülasələr çıxaran brauzer analitika aləti hazırlanıb.',
          highlights: [
            'Gündəlik CSV və Excel faylları üçün sürətli yükləmədən nəticəyə qədər axın üzərində qurulub.',
            'İnteraktiv çarpaz filtrləmə qrafikləri və xülasələri sinxron saxlayır.',
            'TypeScript məlumat emalını təmiz, diqqət yayındırmayan panel dizaynı ilə birləşdirir.',
          ],
        },
      },
      timeline: [
        {
          role: 'Mobil Tətbiq Proqramçısı — Flutter və Swift',
          kind: 'Təcrübə',
          period: '2023 – İndi',
          org: 'Müstəqil Mobil Layihələr · @IsmayilOfficial',
          desc: 'Flutter ilə kross-platforma Android tətbiqlərinin və Swift/SwiftUI ilə yerli iOS interfeyslərinin layihələndirilməsi; responsiv dizayn, lokal vəziyyət idarəetməsi və axıcı istifadəçi təcrübəsinə fokus.',
        },
        {
          role: 'Frilans Veb Proqramçı və QA Mühəndisi',
          kind: 'Təcrübə',
          period: 'Davamlı',
          org: 'Frilans · Veb və Tam-Stek Tətbiqlər',
          desc: 'Tam-stek TypeScript, React və Node.js tətbiqlərinin hazırlanması, eləcə də funksional, reqressiya, icazə sərhədləri və SQL məlumat dəqiqliyi testlərinin aparılması.',
        },
        {
          role: 'İT Mütəxəssisi',
          kind: 'Təcrübə',
          period: '2021 – İndi',
          org: 'Efir-az MMC · Bakı, Azərbaycan',
          desc: 'Korporativ iş stansiyalarının, Windows mühitlərinin, LAN/WAN şəbəkələrinin, Active Directory, Group Policy (GPO) və 1C biznes proqram təminatının idarə edilməsi.',
        },
        {
          role: 'İxtisaslaşmış Tam-Stek Veb və Mobil Təlim',
          kind: 'Təhsil',
          period: '2019 – 2021',
          org: 'Tam-Stek Veb Mühəndisliyi və UI/UX Əsasları',
          desc: 'UI/UX prototipləmə (Photoshop, Adobe XD, Figma), müasir frontend və backend JavaScript, React Native və Kotlin/Java əsaslı Android proqramlaşdırma üzrə ixtisaslaşmış təlim.',
        },
      ],
      testimonials: [
        {
          text: '“İsmayıl iti UI zövqünü nizamlı TypeScript və React kodu ilə birləşdirir. Buraxılışdan əvvəl kənar halları tutur və dizaynla mühəndislik arasında seçimləri aydın izah edir.”',
          name: 'Məhsul Rəhbəri',
          role: 'Veb Analitika və BI Layihəsi',
          pill: 'Kod Keyfiyyəti',
        },
        {
          text: '“Mobil prototiplər üzərində İsmayılla işləmək çox rahatdır. Figma axınlarını sürətlə responsiv Flutter və SwiftUI ekranlarına çevirir, kodu isə səliqəli saxlayır.”',
          name: 'UI/UX Əməkdaşı',
          role: 'Mobil Tətbiq Prototipləri',
          pill: 'Mobil və UI',
        },
        {
          text: '“Təzyiq altında etibarlı və nasazlıqları aradan qaldırarkən sistemlidir. İstər daxili infrastruktur, istər canlı məlumat axınları olsun, soyuqqanlı qalır və səbəbləri dəqiq sənədləşdirir.”',
          name: 'Əməliyyat Komandası',
          role: 'Efir-az MMC',
          pill: 'Etibarlılıq',
        },
        {
          text: '“Onun QA yanaşması göndərdiyi hər funksiyanı gücləndirir—sadəcə ideal ssenari ilə kifayətlənmir, icazə xətalarını tapır, kənar halları yoxlayır və kod bazasını daha dayanıqlı edir.”',
          name: 'Frontend Tərəfdaşı',
          role: 'Tam-Stek Veb Əməkdaşlığı',
          pill: 'Əməkdaşlıq',
        },
      ],
      certs: [
        {
          title: 'Flutter və Dart Mobil Proqramlaşdırma',
          status: 'Təsdiqlənib',
          issuer: 'Mobil İstiqamət · Kross-Platforma Android · 2023 – İndi',
          summary: 'Responsiv Material vidcet ağacları, interaktiv test axınları və modul Dart arxitekturası üzrə praktiki ixtisaslaşma.',
          link: 'Layihəyə bax ↗',
        },
        {
          title: 'Swift və SwiftUI iOS Mühəndisliyi',
          status: 'Təsdiqlənib',
          issuer: 'iOS İstiqaməti · Apple Ekosistemi · 2023 – İndi',
          summary: 'Deklarativ SwiftUI düzənləri, animasiyalı göstəricilər, hava interfeysi komponentləri və yerli iOS qarşılıqlı dizaynı.',
          link: 'Layihəyə bax ↗',
        },
        {
          title: 'İxtisaslaşmış Tam-Stek Veb Təlimi',
          status: 'Təsdiqlənib',
          issuer: 'Tam-Stek Veb və Mobil Proqram · 2019 – 2021',
          summary: 'HTML5, CSS3, TypeScript, React, React Native, Node.js API-ləri və frontend vəziyyət arxitekturasını əhatə edən intensiv proqram.',
          link: 'LinkedIn Profili ↗',
        },
        {
          title: 'UI / UX və İnteraktiv Prototipləmə',
          status: 'Tamamlanıb',
          issuer: 'Məhsul Dizaynı Əsasları · Figma və Adobe XD',
          summary: 'Figma, Adobe XD və Photoshop vasitəsilə birbaşa koda çevrilən karkaslar, mobil komponent sistemləri və vizual cilalama.',
          link: 'Canlı UI-a bax ↗',
        },
        {
          title: 'QA Mühəndisliyi və Baq Axtarışı Təcrübəsi',
          status: 'Nailiyyət',
          issuer: 'Keyfiyyət Təminatı · Avtomatlaşdırılmış və Kəşfiyyat Testləri',
          summary: 'Playwright, Pytest və Postman istifadə edərək nizamlı xəta aşkarlanması, icazə sərhədi yoxlamaları və API/SQL təsdiqləməsi.',
          link: 'Repozitoriyalar ↗',
        },
        {
          title: '140+ Repozitoriya və 30 Günlük Seriya',
          status: 'Mərhələ',
          issuer: 'GitHub Davamlılığı · İllik 1,625+ Töhfə',
          summary: '@IsmayilOfficial hesabında mobil tətbiqlər, tam-stek veb alətlər və eksperimental prototiplər üzrə davamlı gündəlik iş.',
          link: '@IsmayilOfficial ↗',
        },
      ],
      statsLabels: {
        overview: 'GitHub İcmalı',
        streak: 'Töhfə Seriyası',
        pastYear: 'Son 12 ay',
        repos: 'Repozitoriyalar',
        stars: 'Cəmi Ulduzlar',
        followers: 'İzləyicilər',
        breakdown: 'Dillər üzrə bölgü',
        contribs: 'Töhfələr',
        currentStreak: 'Cari Seriya',
        longestStreak: 'Ən Uzun Seriya',
      },
      skipLink: 'Əsas məzmuna keç',
      printAtsRole: 'Mobil və Tam-Stek Veb Proqramçı (Flutter · Swift · TypeScript · React)',
      ghTipLabels: ['Açıq repolar', 'Cəmi ulduz', 'İllik kommit', 'Cari seriya'],
      ghTipActions: ['Statistika', 'Repozitoriyalar', 'Profil ↗'],
      liTipDesc: 'Mobil və Tam-Stek Veb Proqramçı · 5+ il İT və Mühəndislik (Flutter, Swift, React, TypeScript)',
      liTipActions: ['Təcrübə', 'Sertifikatlar', 'Profil ↗'],
      gmTipTitle: 'Birbaşa əlaqə',
      gmTipPlace: 'Bakı / Uzaqdan',
      gmTipDesc: 'tahmazov.ismayil@gmail.com — Mobil, frontend və tam-stek layihələr üçün açıqam.',
      gmTipBtns: ['Mesaj yaz', 'QR Kart', 'E-poçtu kopyala'],
      igTipDesc: 'Proqramlaşdırma qeydləri, mobil UI eksperimentləri və Bakıdan gündəlik anlar.',
      igTipAction: 'Instagram-ı aç ↗',
      repoInspectBtn: 'README-yə bax',
      repoAllLanguages: 'Bütün dillər',
      repoCountSuffix: 'repozitoriya',
      repoShownTpl: '{total} repodan {shown} göstərilir',
      repoLoadingList: 'Repozitoriyalar yüklənir...',
      repoEmpty: 'Axtarış və ya dil filtrinə uyğun repozitoriya tapılmadı.',
      repoSyncing: 'Açıq repozitoriyalar sinxronlaşdırılır...',
      repoLoadError: 'Repozitoriyaları hazırda yükləmək mümkün olmadı.',
      repoSyncedLive: 'GitHub-dan canlı sinxronlaşdırıldı',
      repoSyncedProfile: 'Açıq GitHub profilindən sinxronlaşdırıldı',
      repoUpdatedPrefix: 'Yeniləndi',
      repoForkBadge: 'Fork',
      repoShowMoreTpl: 'Daha {next} göstər ({remaining} qalıb)',
      repoDrawerStats: ['Ulduzlar', 'Forklar', 'Branch', 'Son yenilənmə'],
      repoDrawerRendered: 'Formatlı README',
      repoDrawerRaw: 'Raw Markdown',
      repoNoDesc: 'Açıq GitHub repozitoriyası.',
      repoNoReadme: 'Bu repozitoriyada README.md tapılmadı.',
      repoLoadingReadme: 'GitHub-dan README.md yüklənir...',
      repoReadmeError: 'README.md hazırda yüklənmədi. Fayllara GitHub-da baxın.',
      caseTabs: { overview: 'Layihə icmalı', arch: 'Arxitektura', readme: 'README.md', preview: 'Canlı önizləmə' },
      caseReadmeRendered: 'Formatlı',
      caseReadmeRaw: 'Raw Markdown',
      casePreviewLoad: 'İnteraktiv önizləməni yüklə',
      casePreviewFull: 'Tam ekranda aç ↗',
      casePreviewPlaceholder: 'Canlı brauzer demosunu açmaq üçün «İnteraktiv önizləməni yüklə» düyməsini sıxın.',
      archHeadings: ['Sistem məlumat və qarşılıqlı axını', 'Əsas modullar və məsuliyyətlər', 'Əsas mühəndislik qərarları'],
      projectArchitectures: {
        'ISIPlay-iOS': {
          flow: ['Toxunuş / Klik daxiletməsi', 'Springboard tətbiq marşrutu', 'İnteraktiv tətbiq çərçivəsi', 'Animasiyalı Dok və Vəziyyət'],
          layers: [
            { title: 'Örtük və Əsas Ekran', desc: 'iOS əsas ekran nisbətlərini, status paneli saatını və ikon şəbəkəsini əks etdirir.' },
            { title: 'Tətbiq Yaşam Dövrü', desc: 'Simulyasiya olunmuş tətbiqlərin açılışı, dəyişdirilməsi və bağlanması keçidlərini idarə edir.' },
            { title: 'CSS Hərəkət Qatı', desc: 'Asılılıqsız keçidlər mobil və masaüstü brauzerlərdə 60fps axıcılıq saxlayır.' },
            { title: 'GitHub Pages Yayımı', desc: 'Xcode olmadan rekruterlərin dərhal sınaqdan keçirməsi üçün yüngül statik paket.' },
          ],
          decisions: [
            'Soyuq yüklənməni minimal saxlamaq üçün təmiz JS/CSS istifadə edilib.',
            'Hər mini-tətbiq fokus və geri naviqasiya üçün ayrı DOM konteynerlərində izolyasiya edilib.',
          ],
        },
        'SwiftUI-Weather': {
          flow: ['Proqnoz Məlumat Modeli', 'Mövzu Vəziyyəti (Gündüz/Gecə)', 'Kompozit Hava Görünüşləri', 'SF Symbols və Qradiyentlər'],
          layers: [
            { title: 'Proqnoz Vəziyyət Anbarı', desc: 'Temperatur göstəricilərini, çoxgünlük blokları və gündüz/gecə rejimini saxlayır.' },
            { title: 'Deklarativ Görünüş Ağacı', desc: 'Əsas hava blokunu, gündəlik sətirləri və başlıq hissəsini təkrar istifadə olunan SwiftUI strukturuna ayırır.' },
            { title: 'Adaptiv SF Symbols', desc: 'Hava şəraitinə sinxron reaksiya verən çoxrəngli SF Symbols və səma qradiyentləri.' },
            { title: 'Xcode Önizləmə Sınağı', desc: 'Kompakt və böyük iPhone ekranlarında oxunaqlılığı yoxlayan önizləmə provayderləri.' },
          ],
          decisions: [
            'SwiftUI müqayisəsini sürətli saxlamaq üçün dəyişməz dəyər tiplərindən (struct) istifadə edilib.',
            'Gecə rejiminə ani keçid üçün səma qradiyentləri tək vəziyyət bağlamasında qruplaşdırılıb.',
          ],
        },
        simpleFlutterExamApp: {
          flow: ['Sual Bankı Modeli', 'Test Vəziyyət İdarəçisi', 'Material Sual Kartı', 'Ani Nəticə Xülasəsi'],
          layers: [
            { title: 'Tipləşdirilmiş Sual Sxemi', desc: 'Sual mətni, cavab variantları və düzgün cavab indeksini saxlayan Dart modelləri.' },
            { title: 'Vəziyyət İrəliləyiş Axını', desc: 'Sual indeksini, cavab kilidlənməsini və bal hesablanmasını təmiz idarə edir.' },
            { title: 'Material UI Vidcetləri', desc: 'Tək əllə istifadə üçün tənzimlənmiş düymə məsafələri və aydın vizual hallar.' },
            { title: 'Kross-Platforma Yığımı', desc: 'Tək Flutter kod bazasından Android APK və mobil hədəflərə kompilyasiya.' },
          ],
          decisions: [
            'Bal qaydalarını asan genişləndirmək üçün test məntiqi təqdimat vidcetlərindən ayrılıb.',
            'Sürətli hazırlıq sessiyaları üçün yüksək kontrastlı cavab düymələrinə üstünlük verilib.',
          ],
        },
        'Nigar-headhunter': {
          flow: ['Profil və CV Daxiletməsi', 'AI Sorğu və Təhlilçi', 'ATS CV Qurucusu', 'Müsahibə Məşqçisi'],
          layers: [
            { title: 'Strukturlaşdırılmış Forma', desc: 'TypeScript sxemləri iş təcrübəsini, bacarıqları və hədəf vakansiya tələblərini doğrulayır.' },
            { title: 'LLM Orkestrasiya Qatı', desc: 'Rola uyğun maddələr, uyğunluq xalı və müsahibə sualları yaradır.' },
            { title: 'ATS Sənəd Formatlayıcısı', desc: 'Avtomatik işəgötürən sistemləri (ATS) üçün tək sütunlu təmiz CV strukturu çıxarır.' },
            { title: 'React İstemci Örtüyü', desc: 'İxracdan öncə canlı önizləməli addım-addım redaktə interfeysi.' },
          ],
          decisions: [
            'Generasiya olunan bölmələrdə sahə itməsinin qarşısını almaq üçün sərt TypeScript tipləri tətbiq edilib.',
            'Faktiki dəqiqliyi qorumaq üçün AI təklifləri istifadəçi təsdiqi mərhələsi ilə birləşdirilib.',
          ],
        },
        KinoVault: {
          flow: ['Kataloq API / Məlumat', 'Janr və Axtarış Filtri', 'Responsiv Afişa Şəbəkəsi', 'Film Detal Səhifəsi'],
          layers: [
            { title: 'Media Kataloq Mühərriki', desc: 'Janrları, buraxılış məlumatlarını və axtarış sorğularını cəld indeksləyir.' },
            { title: 'Afişa Yönümlü Şəbəkə', desc: 'Mobil ekranlardan geniş monitorlara qədər kart nisbətlərini balanslı saxlayır.' },
            { title: 'Detal Təqdimatçısı', desc: 'Sinopsis, reytinq siqnalları və janr teqlərini səliqəli göstərir.' },
            { title: 'TypeScript UI Məntiqi', desc: 'Aydın filtrləmə və marşrutlama köməkçiləri ilə modul struktur.' },
          ],
          decisions: [
            'Sürətli vizual axtarış üçün kart çərçivələri minimal saxlanılıb.',
            'UI komponentlərini məlumat mənbəyindən ayırmaq üçün tipləşdirilmiş adapterlər qurulub.',
          ],
        },
        FMdataA: {
          flow: ['CSV / Excel Yükləmə', 'Brauzer Cədvəl Təhlili', 'Çarpaz Filtr Mühərriki', 'Qrafik və Xülasələr'],
          layers: [
            { title: 'Fayl Qəbul Boru Kəməri', desc: 'Cədvəl sətirlərini brauzerdə emal edir, sütun tiplərini (rəqəm, tarix, kateqoriya) tanıyır.' },
            { title: 'Çarpaz Filtr Mühərriki', desc: 'Qrafik seçimlərini real vaxtda KPI kartlarına və digər diaqramlara ötürür.' },
            { title: 'Avtomatik Analitika Qaydaları', desc: 'Yükləmədən dərhal sonra cəmləri, kənar göstəriciləri və paylanmanı hesablayır.' },
            { title: 'Responsiv BI Lövhəsi', desc: 'Hər hansı quraşdırma olmadan sürətli cədvəl təhlili üçün təmiz TypeScript paneli.' },
          ],
          decisions: [
            'Sıfır gecikmə və məlumat məxfiliyi üçün emal tam brauzer daxilində aparılıb.',
            'Müxtəlif CSV formatlarında dəqiq hesablama üçün sütun tiplərinin avtomatik tanınması əlavə edilib.',
          ],
        },
      },
      inboxUi: {
        title: 'Əlaqə Gələnlər Qutusu',
        setupTitle: 'Gələnlər Şifrəsi Yaradın',
        setupHint: 'İlk quraşdırma: əlaqə mesajlarını qorumaq üçün 8+ simvollu şifrə seçin. Serverdə təhlükəsiz şəkildə heşlənir.',
        setupInputPh: 'Admin şifrəsi seçin (8+ simvol)',
        setupSubmit: 'Şifrəni saxla və qutunu aç',
        loginTitle: 'Gələnlər Qutusunu Aç',
        loginHint: 'Mesajlara baxmaq və idarə etmək üçün şifrənizi və ya ADMIN_TOKEN daxil edin.',
        loginInputPh: 'Admin şifrəsi və ya token',
        loginSubmit: 'Qutunu aç',
        filters: { all: 'Hamısı', new: 'Yeni', read: 'Oxunub', replied: 'Cavablanıb', archived: 'Arxiv' },
        statuses: { new: 'Yeni', read: 'Oxunub', replied: 'Cavablanıb', archived: 'Arxiv' },
        refresh: 'Yenilə',
        signOut: 'Çıxış',
        reply: 'E-poçtla cavabla',
        del: 'Sil',
        emptyAll: 'Hələ heç bir mesaj yoxdur.',
        totalSuffix: 'cəmi',
      },
    },
    ru: {
      bio: 'Я мобильный разработчик с опытом создания веб-приложений. Работал с Photoshop, Adobe XD, Figma, UI/UX, HTML, CSS, TypeScript, React Native, Node и React, прошёл специализированное обучение full-stack веб-разработке, но больше всего меня вдохновляет мобильная разработка на Flutter и Swift. Посмотрите мои проекты!',
      bullets: [
        '🔭 Сейчас работаю над мобильными приложениями',
        '🌱 Изучаю Flutter для Android и Swift для iOS',
        '💬 Спросите меня о технологиях, сериалах «Флэш» и «Это мы»',
        '⚡ Языки: Swift, React, JavaScript, Flutter',
        '🕵️‍ Ищу и исправляю баги',
      ],
      tabPreview: 'Просмотр',
      tabRaw: 'Raw Markdown',
      rawSaved: 'Сохранённый README.md',
      rawSynced: 'Авто-снимок GitHub',
      rawCopy: 'Копировать Markdown',
      rawDownload: 'Скачать README.md',
      copied: 'Скопировано!',
      copyBio: 'Копировать био',
      savePdf: 'Сохранить PDF',
      installApp: 'Установить',
      inbox: 'Входящие',
      navJump: 'Разделы:',
      navSkills: 'Навыки',
      navProjects: 'Проекты',
      navRepos: 'Репозитории',
      navTimeline: 'Опыт',
      navTestimonials: 'Отзывы',
      navCerts: 'Сертификаты',
      navStats: 'Статистика',
      navActivity: 'Активность',
      hSkills: 'Навыки и уровень',
      hProjects: 'Избранные проекты',
      hRepos: 'Все репозитории GitHub',
      hTimeline: 'Опыт и образование',
      hTestimonials: 'Отзывы коллег и клиентов',
      hCerts: 'Сертификаты и достижения',
      hStats: 'Статистика GitHub и серия',
      hActivity: 'Недавняя активность GitHub',
      filterAll: 'Все',
      filterMobile: 'Мобильные',
      filterWeb: 'Веб',
      searchProjects: 'Поиск проекта по названию или технологии (Swift, Flutter, TypeScript)...',
      searchRepos: 'Поиск по всем публичным репозиториям...',
      projectsEmptyText: 'Проекты по выбранному фильтру не найдены.',
      projectsEmptyReset: 'Сбросить фильтры',
      repoRefresh: 'Обновить',
      repoSourcesOnly: 'Только исходники',
      repoSortUpdated: 'Недавно обновлённые',
      repoSortStars: 'Больше звёзд',
      repoSortName: 'Название (A–Z)',
      caseStudy: 'Кейс',
      liveDemo: 'Демо ↗',
      githubRepo: 'GitHub Repo ↗',
      sendMsg: 'Отправить',
      qrTab: 'QR-код',
      topBtn: 'Наверх',
      skillAdvanced: 'Продвинутый',
      skillLearning: 'Изучаю',
      skillFilterBtn: 'Фильтровать проекты →',
      skillMatches: ['3 подходящих проекта', '1 подходящий проект', '1 подходящий проект', '1 подходящий проект'],
      skillSec: [
        { label: 'JavaScript / HTML / CSS', btn: '(2 проекта)' },
        { label: 'Мобильная разработка (iOS и Android)', btn: '(3 проекта)' },
        { label: 'UI / UX (Figma, Adobe XD, Photoshop)' },
        { label: 'QA (Playwright, Pytest, Postman, SQL)' },
        { label: 'ИТ-инфраструктура (Active Directory, GPO, LAN/WAN)' },
      ],
      timelineFilters: { all: 'Все', experience: 'Опыт', education: 'Образование' },
      certFilters: { all: 'Все', credential: 'Сертификаты', achievement: 'Достижения' },
      activityFilters: { all: 'Все', push: 'Коммиты', pr: 'Pull Request-ы', repo: 'Репозитории' },
      viewAll: 'Показать все',
      carousel: 'Карусель',
      drawerStats: ['Звёзды', 'Форки', 'Обновлено'],
      drawerSections: ['Обзор', 'Задача', 'Решение', 'Ключевые особенности', 'Стек технологий', 'Последний коммит'],
      drawerBtns: { live: 'Демо ↗', repo: 'Открыть на GitHub ↗', share: 'Копировать ссылку', copyRepo: 'URL репозитория' },
      contactModal: {
        title: 'Связаться с Исмаилом Тахмазовым',
        copyEmail: 'Копировать email',
        openMail: 'Почтовый клиент',
        nameLbl: 'Ваше имя',
        emailLbl: 'Ваш email',
        subjectLbl: 'Тема',
        msgLbl: 'Сообщение',
        copyDetails: 'Копировать контакты',
        submit: 'Отправить',
      },
      projects: {
        'ISIPlay-iOS': {
          cardDesc: 'Интерактивный интерфейс iOS и эмулятор приложений для браузера с отзывчивой сенсорной навигацией.',
          role: 'Создатель и Frontend / Mobile UI разработчик',
          summary: 'Интерактивный интерфейс iOS и эмулятор приложений для браузера с отзывчивой сенсорной навигацией.',
          problem: 'Демонстрация сценариев мобильных приложений и паттернов iOS прямо в браузере без установки Xcode или TestFlight.',
          solution: 'Создана лёгкая веб-оболочка iOS с привычной эргономикой домашнего экрана, запуском приложений и плавными переходами.',
          highlights: [
            'Предпросмотр в браузере без установки через GitHub Pages для мгновенного показа рекрутерам.',
            'Воспроизводит пропорции интерфейса iOS, ритм иконок и плавные жестовые переходы.',
            'Чистая реализация на JavaScript, HTML и CSS с минимальным временем загрузки.',
          ],
        },
        'SwiftUI-Weather': {
          cardDesc: 'Нативное приложение прогноза погоды для iOS на декларативном SwiftUI со сменой темы день/ночь и карточками.',
          role: 'iOS-разработчик',
          summary: 'Нативное приложение прогноза погоды для iOS на декларативном SwiftUI со сменой темы день/ночь и карточками.',
          problem: 'Преобразование погодных данных в лаконичные нативные экраны iOS с плавной сменой визуального состояния.',
          solution: 'Построена модульная иерархия SwiftUI-представлений с переиспользуемыми карточками, SF Symbols и переключением дня и ночи.',
          highlights: [
            'Декларативная архитектура SwiftUI, разделяющая карточки погоды, градиенты и переключатели.',
            'Адаптивная дневная и ночная палитра, синхронно обновляющая фон неба и иконки.',
            'Создано в рамках активного трека изучения нативной разработки под iOS.',
          ],
        },
        simpleFlutterExamApp: {
          cardDesc: 'Кроссплатформенное мобильное приложение для викторин и экзаменационных тестов на Flutter с подсчётом баллов.',
          role: 'Flutter-разработчик',
          summary: 'Кроссплатформенное мобильное приложение для викторин и экзаменационных тестов на Flutter с подсчётом баллов.',
          problem: 'Предоставить учащимся сосредоточенный мобильный интерфейс для прохождения тестов и отслеживания прогресса.',
          solution: 'Реализовано приложение на Dart/Flutter с чистым разделением виджетов, реактивным подсчётом очков и мгновенной проверкой ответов.',
          highlights: [
            'Единая кодовая база Dart для кроссплатформенной сборки под Android и мобильные устройства.',
            'Предсказуемые переходы состояний между вопросами, выбором ответа и итоговым отчётом.',
            'Material-виджеты, адаптированные для удобного чтения на компактных экранах смартфонов.',
          ],
        },
        'Nigar-headhunter': {
          cardDesc: 'ИИ-ассистент для поиска работы с генерацией ATS-резюме, подбором вакансий и подготовкой к интервью.',
          role: 'Full-Stack веб-разработчик',
          summary: 'ИИ-ассистент для поиска работы с генерацией ATS-резюме, подбором вакансий и подготовкой к интервью.',
          problem: 'Соискатели тратят часы на переписывание резюме под каждую вакансию и бессистемную подготовку к собеседованиям.',
          solution: 'Создано веб-приложение на TypeScript и React, объединяющее структурированные резюме с ИИ-подбором вакансий и подготовкой к интервью.',
          highlights: [
            'Типизированный React-интерфейс, плавно ведущий от профиля к готовому резюме.',
            'Логика сопоставления ролей, ориентированная на требования ATS и рекрутеров.',
            'Сочетает продуманный UI/UX с современными LLM-сценариями.',
          ],
        },
        KinoVault: {
          cardDesc: 'Онлайн-кинокаталог для просмотра подборки фильмов, фильтрации по жанрам и изучения деталей кинолент.',
          role: 'Frontend / Full-Stack разработчик',
          summary: 'Онлайн-кинокаталог для просмотра подборки фильмов, фильтрации по жанрам и изучения деталей кинолент.',
          problem: 'Быстрый поиск по крупным медиакаталогам требует удобной фильтрации, чёткой иерархии и выразительных карточек фильмов.',
          solution: 'Разработан адаптивный веб-каталог с поиском по жанрам, сеткой постеров и подробными страницами фильмов.',
          highlights: [
            'Адаптивная сетка карточек для мобильных и широкоформатных экранов.',
            'Архитектура на TypeScript и CSS для удобной фильтрации и навигации по каталогу.',
            'Сфокусирован на эргономике просмотра медиаконтента и быстром визуальном восприятии.',
          ],
        },
        FMdataA: {
          cardDesc: 'Лёгкое BI-веб-приложение для анализа данных с импортом CSV/Excel, кросс-фильтрацией графиков и сводками.',
          role: 'Full-Stack веб-разработчик',
          summary: 'Лёгкое BI-веб-приложение для анализа данных с импортом CSV/Excel, кросс-фильтрацией графиков и сводками.',
          problem: 'Анализ таблиц и поиск трендов часто вынуждают команды разворачивать тяжёлые BI-системы для быстрых задач.',
          solution: 'Создан браузерный инструмент аналитики для загрузки таблиц, кросс-фильтрации метрик и автоматических выводов.',
          highlights: [
            'Спроектирован для быстрого перехода от загрузки CSV/Excel к наглядным графикам.',
            'Интерактивная кросс-фильтрация синхронизирует диаграммы и ключевые показатели.',
            'Объединяет обработку данных на TypeScript с лаконичным интерфейсом дашборда.',
          ],
        },
      },
      timeline: [
        {
          role: 'Мобильный разработчик — Flutter и Swift',
          kind: 'Опыт',
          period: '2023 – Настоящее время',
          org: 'Независимые мобильные проекты · @IsmayilOfficial',
          desc: 'Проектирование и разработка кроссплатформенных Android-приложений на Flutter и нативных iOS-интерфейсов на Swift и SwiftUI с упором на адаптивность и локальное состояние.',
        },
        {
          role: 'Фриланс веб-разработчик и QA-инженер',
          kind: 'Опыт',
          period: 'Постоянно',
          org: 'Фриланс · Веб и Full-Stack приложения',
          desc: 'Разработка full-stack приложений на TypeScript, React и Node.js, а также проведение функционального, регрессионного тестирования, проверок прав доступа и точности SQL-данных.',
        },
        {
          role: 'ИТ-специалист',
          kind: 'Опыт',
          period: '2021 – Настоящее время',
          org: 'Efir-az MMC · Баку, Азербайджан',
          desc: 'Администрирование корпоративных рабочих станций, среды Windows, сетей LAN/WAN, Active Directory, групповых политик (GPO) и бизнес-системы 1С.',
        },
        {
          role: 'Специализированное обучение Full-Stack Web & Mobile',
          kind: 'Образование',
          period: '2019 – 2021',
          org: 'Full-Stack веб-инженерия и основы UI/UX',
          desc: 'Профильная программа по прототипированию UI/UX (Photoshop, Adobe XD, Figma), современному frontend/backend JavaScript, React Native и основам Android на Kotlin и Java.',
        },
      ],
      testimonials: [
        {
          text: '«Исмаил сочетает острое чутьё UI с дисциплинированным кодом на TypeScript и React. Он отлавливает граничные случаи до релиза и ясно объясняет технические компромиссы.»',
          name: 'Руководитель продукта',
          role: 'Веб-аналитика и BI-проект',
          pill: 'Качество кода',
        },
        {
          text: '«Работать с Исмаилом над мобильными прототипами легко. Он быстро переводит макеты Figma в отзывчивые экраны на Flutter и SwiftUI, сохраняя чистую архитектуру.»',
          name: 'UI/UX-коллега',
          role: 'Прототипы мобильных приложений',
          pill: 'Мобильные и UI',
        },
        {
          text: '«Надёжен под нагрузкой и методичен в поиске причин сбоев. Будь то внутренняя инфраструктура или проверка потоков данных, он сохраняет спокойствие и чётко документирует выводы.»',
          name: 'Команда эксплуатации',
          role: 'Efir-az MMC',
          pill: 'Надёжность',
        },
        {
          text: '«Его QA-мышление усиливает каждую фичу: вместо проверки только идеального пути он находит баги доступа, тестирует крайние состояния и делает кодовую базу устойчивее.»',
          name: 'Партнёр по Frontend',
          role: 'Совместная Full-Stack разработка',
          pill: 'Командная работа',
        },
      ],
      certs: [
        {
          title: 'Мобильная разработка на Flutter и Dart',
          status: 'Подтверждено',
          issuer: 'Мобильный трек · Кроссплатформенный Android · 2023 – н.в.',
          summary: 'Практическая специализация по адаптивным деревьям виджетов Material, сценариям викторин и модульной архитектуре Dart.',
          link: 'Смотреть проект ↗',
        },
        {
          title: 'Разработка под iOS на Swift и SwiftUI',
          status: 'Подтверждено',
          issuer: 'iOS-трек · Нативная экосистема Apple · 2023 – н.в.',
          summary: 'Декларативные макеты SwiftUI, анимированные индикаторы, погодные компоненты и нативный дизайн взаимодействия iOS.',
          link: 'Смотреть проект ↗',
        },
        {
          title: 'Специализированное обучение Full-Stack Web',
          status: 'Подтверждено',
          issuer: 'Full-Stack Web & Mobile · 2019 – 2021',
          summary: 'Интенсивная программа по HTML5, CSS3, TypeScript, React, React Native, Node.js API и архитектуре состояния.',
          link: 'Профиль LinkedIn ↗',
        },
        {
          title: 'UI / UX и интерактивное прототипирование',
          status: 'Завершено',
          issuer: 'Основы продуктового дизайна · Figma и Adobe XD',
          summary: 'Прототипирование, мобильные дизайн-системы и визуальная полировка в Figma, Adobe XD и Photoshop с переносом в код.',
          link: 'Открыть UI ↗',
        },
        {
          title: 'QA-инженерия и практика поиска багов',
          status: 'Достижение',
          issuer: 'Обеспечение качества · Автоматизированное и ручное тестирование',
          summary: 'Системный поиск дефектов, проверка границ прав доступа и верификация API/SQL с помощью Playwright, Pytest и Postman.',
          link: 'Репозитории ↗',
        },
        {
          title: '140+ репозиториев и серия 30 дней',
          status: 'Рубеж',
          issuer: 'Стабильность на GitHub · 1,625+ вкладов за год',
          summary: 'Регулярная публикация мобильных приложений, веб-инструментов и прототипов в профиле @IsmayilOfficial.',
          link: '@IsmayilOfficial ↗',
        },
      ],
      statsLabels: {
        overview: 'Обзор GitHub',
        streak: 'Серия коммитов',
        pastYear: 'За 12 месяцев',
        repos: 'Репозитории',
        stars: 'Всего звёзд',
        followers: 'Подписчики',
        breakdown: 'Языки программирования',
        contribs: 'Контрибуции',
        currentStreak: 'Текущая серия',
        longestStreak: 'Рекордная серия',
      },
      skipLink: 'Перейти к основному содержанию',
      printAtsRole: 'Мобильный и Full-Stack веб-разработчик (Flutter · Swift · TypeScript · React)',
      ghTipLabels: ['Репозитории', 'Всего звёзд', 'Коммиты за год', 'Текущая серия'],
      ghTipActions: ['Статистика', 'Репозитории', 'Профиль ↗'],
      liTipDesc: 'Мобильный и Full-Stack веб-разработчик · 5+ лет в ИТ и разработке (Flutter, Swift, React, TypeScript)',
      liTipActions: ['Опыт', 'Сертификаты', 'Профиль ↗'],
      gmTipTitle: 'Прямая связь',
      gmTipPlace: 'Баку / Удалённо',
      gmTipDesc: 'tahmazov.ismayil@gmail.com — Открыт к предложениям по мобильной и full-stack разработке.',
      gmTipBtns: ['Написать', 'QR-код', 'Копировать email'],
      igTipDesc: 'Заметки разработчика, UI-эксперименты и будни в Баку.',
      igTipAction: 'Открыть Instagram ↗',
      repoInspectBtn: 'Открыть README',
      repoAllLanguages: 'Все языки',
      repoCountSuffix: 'репозиториев',
      repoShownTpl: 'Показано {shown} из {total}',
      repoLoadingList: 'Загрузка репозиториев...',
      repoEmpty: 'Репозитории по вашему запросу не найдены.',
      repoSyncing: 'Синхронизация публичных репозиториев...',
      repoLoadError: 'Не удалось загрузить репозитории.',
      repoSyncedLive: 'Синхронизировано с GitHub',
      repoSyncedProfile: 'Загружено из публичного профиля GitHub',
      repoUpdatedPrefix: 'Обновлён',
      repoForkBadge: 'Форк',
      repoShowMoreTpl: 'Показать ещё {next} (осталось {remaining})',
      repoDrawerStats: ['Звёзды', 'Форки', 'Ветка', 'Обновлён'],
      repoDrawerRendered: 'Форматированный README',
      repoDrawerRaw: 'Raw Markdown',
      repoNoDesc: 'Публичный репозиторий GitHub.',
      repoNoReadme: 'Файл README.md не найден в этом репозитории.',
      repoLoadingReadme: 'Загрузка README.md из GitHub...',
      repoReadmeError: 'Не удалось загрузить README.md. Откройте репозиторий на GitHub.',
      caseTabs: { overview: 'Кейс', arch: 'Архитектура', readme: 'README.md', preview: 'Живой превью' },
      caseReadmeRendered: 'Форматированный',
      caseReadmeRaw: 'Raw Markdown',
      casePreviewLoad: 'Запустить интерактивный просмотр',
      casePreviewFull: 'На весь экран ↗',
      casePreviewPlaceholder: 'Нажмите «Запустить интерактивный просмотр», чтобы открыть живое демо.',
      archHeadings: ['Поток данных и взаимодействия', 'Основные модули и зоны ответственности', 'Ключевые инженерные решения'],
      projectArchitectures: {
        'ISIPlay-iOS': {
          flow: ['Сенсорный / клик ввод', 'Роутер приложений Springboard', 'Фрейм приложения', 'Анимация дока и состояния'],
          layers: [
            { title: 'Оболочка и рабочий стол', desc: 'Воспроизводит пропорции экрана iOS, строку состояния и адаптивную сетку иконок.' },
            { title: 'Жизненный цикл приложений', desc: 'Управляет запуском, переключением и закрытием мини-приложений с плавным масштабированием.' },
            { title: 'Слой CSS-анимаций', desc: 'Переходы без зависимостей с плавностью 60fps на мобильных и десктопных браузерах.' },
            { title: 'Публикация GitHub Pages', desc: 'Лёгкий статический пакет для мгновенного тестирования рекрутерами без Xcode.' },
          ],
          decisions: [
            'Минимальный стек без сторонних библиотек для моментальной холодной загрузки.',
            'Изолированные DOM-контейнеры для каждого экрана с предсказуемой навигацией назад.',
          ],
        },
        'SwiftUI-Weather': {
          flow: ['Модель прогноза', 'Состояние темы (День/Ночь)', 'Композитные карточки SwiftUI', 'SF Symbols и градиенты'],
          layers: [
            { title: 'Хранилище состояния прогноза', desc: 'Управляет температурой, прогнозом по дням и переключателем дневной/ночной темы.' },
            { title: 'Декларативное дерево View', desc: 'Делит главный экран, строки дней и заголовок на переиспользуемые структуры SwiftUI.' },
            { title: 'Адаптивные SF Symbols', desc: 'Многоцветные иконки Apple SF Symbols и градиенты неба, синхронизированные со временем суток.' },
            { title: 'Превью в Xcode', desc: 'Конфигурации PreviewProvider проверяют вёрстку на компактных и больших экранах iPhone.' },
          ],
          decisions: [
            'Неизменяемые value-типы для строк прогноза ускоряют перерисовку дерева SwiftUI.',
            'Стоп-цвета градиентов объединены в единое состояние для мгновенного переключения темы.',
          ],
        },
        simpleFlutterExamApp: {
          flow: ['Модель банка вопросов', 'Контроллер состояния квиза', 'Карточка Material', 'Мгновенный итог теста'],
          layers: [
            { title: 'Типизированная схема вопросов', desc: 'Неизменяемые Dart-модели для текста вопроса, вариантов и индекса верного ответа.' },
            { title: 'Поток прогресса и баллов', desc: 'Контролирует индекс вопроса, блокировку выбора и подсчёт результата с чистым сбросом.' },
            { title: 'Виджеты Material UI', desc: 'Крупные кнопки и контрастные состояния для комфортного прохождения на смартфоне.' },
            { title: 'Кроссплатформенная сборка', desc: 'Единая кодовая база Flutter для сборки под Android APK и мобильные платформы.' },
          ],
          decisions: [
            'Логика подсчёта баллов отделена от виджетов отображения для простого расширения.',
            'Приоритет отдан высокой контрастности статусов правильного и ошибочного ответа.',
          ],
        },
        'Nigar-headhunter': {
          flow: ['Профиль и ввод резюме', 'ИИ-промпт и парсер', 'Конструктор ATS-резюме', 'Тренер собеседований'],
          layers: [
            { title: 'Структурированная форма', desc: 'Схемы TypeScript валидируют опыт работы, навыки и требования целевой вакансии.' },
            { title: 'Слой оркестрации LLM', desc: 'Формирует релевантные достижения, оценку соответствия и вопросы к интервью.' },
            { title: 'ATS-форматирование документа', desc: 'Генерирует одноколоночную структуру резюме, корректно читаемую системами ATS.' },
            { title: 'Клиентская оболочка React', desc: 'Пошаговый редактор с мгновенным предпросмотром перед экспортом.' },
          ],
          decisions: [
            'Строгая типизация TypeScript гарантирует сохранность всех полей при генерации ИИ.',
            'Рекомендации ИИ сопровождаются этапом ручной проверки для достоверности фактов.',
          ],
        },
        KinoVault: {
          flow: ['Данные каталога', 'Фильтр по жанрам и поиску', 'Сетка постеров', 'Карточка фильма'],
          layers: [
            { title: 'Движок медиакаталога', desc: 'Мгновенная фильтрация по жанрам, годам и поисковым запросам на клиенте.' },
            { title: 'Адаптивная сетка постеров', desc: 'Сохраняет ровные пропорции карточек от экранов смартфонов до широких мониторов.' },
            { title: 'Представление деталей', desc: 'Аккуратно отображает описание, рейтинги и теги жанров без визуального шума.' },
            { title: 'Логика на TypeScript', desc: 'Модульные адаптеры для удобной смены источника данных.' },
          ],
          decisions: [
            'Минимум лишних элементов в карточках для быстрого визуального поиска по постерам.',
            'Типизированные адаптеры изолируют интерфейс от изменений формата метаданных.',
          ],
        },
        FMdataA: {
          flow: ['Импорт CSV / Excel', 'Парсер таблиц в браузере', 'Движок кросс-фильтрации', 'Графики и автосводки'],
          layers: [
            { title: 'Конвейер загрузки файлов', desc: 'Разбирает таблицы на клиенте, определяет числовые, временные и категориальные столбцы.' },
            { title: 'Движок кросс-фильтрации', desc: 'Синхронизирует клики по графикам с KPI-карточками и таблицами в реальном времени.' },
            { title: 'Автоматические инсайты', desc: 'Рассчитывает суммы, выбросы и распределения сразу после импорта файла.' },
            { title: 'Адаптивный BI-холст', desc: 'Лёгкая панель на TypeScript для анализа таблиц прямо в браузере без настройки.' },
          ],
          decisions: [
            'Обработка данных выполняется локально в браузере для приватности и нулевой задержки.',
            'Автоопределение типов столбцов защищает агрегации при работе с неровными CSV.',
          ],
        },
      },
      inboxUi: {
        title: 'Входящие сообщения',
        setupTitle: 'Создайте пароль к входящим',
        setupHint: 'Первый запуск: задайте пароль от 8 символов для защиты входящих сообщений. Он безопасно хешируется на сервере.',
        setupInputPh: 'Пароль администратора (8+ симв.)',
        setupSubmit: 'Сохранить пароль и открыть',
        loginTitle: 'Открыть входящие',
        loginHint: 'Введите пароль администратора или ADMIN_TOKEN для просмотра и разбора обращений.',
        loginInputPh: 'Пароль или токен',
        loginSubmit: 'Войти',
        filters: { all: 'Все', new: 'Новые', read: 'Прочитано', replied: 'Отвечено', archived: 'Архив' },
        statuses: { new: 'Новое', read: 'Прочитано', replied: 'Отвечено', archived: 'Архив' },
        refresh: 'Обновить',
        signOut: 'Выйти',
        reply: 'Ответить по email',
        del: 'Удалить',
        emptyAll: 'Сообщений пока нет.',
        totalSuffix: 'всего',
      },
    },
  };

  const buttons = document.querySelectorAll('.lang-switch-btn');
  if (!buttons.length) return;

  const bioEl = document.getElementById('profile-bio-text');
  const bulletsEl = document.getElementById('profile-bullets');
  const origBio = bioEl ? bioEl.textContent : '';
  const origBullets = bulletsEl
    ? Array.from(bulletsEl.querySelectorAll('li')).map((li) => li.textContent)
    : [];

  // Snapshot original English timeline, testimonials, and certs on startup so EN restores verbatim
  const timelineOriginals = Array.from(document.querySelectorAll('#timeline-list .timeline-item')).map((item) => ({
    role: item.querySelector('.timeline-role')?.textContent || '',
    kind: item.querySelector('.timeline-kind')?.textContent || '',
    period: item.querySelector('.timeline-period')?.textContent || '',
    org: item.querySelector('.timeline-org')?.textContent || '',
    desc: item.querySelector('.timeline-desc')?.textContent || '',
  }));

  const testimonialOriginals = Array.from(document.querySelectorAll('#testimonials-track .testimonial-card')).map((card) => ({
    text: card.querySelector('.testimonial-text')?.textContent || '',
    name: card.querySelector('.testimonial-name')?.textContent || '',
    role: card.querySelector('.testimonial-role')?.textContent || '',
    pill: card.querySelector('.testimonial-pill')?.textContent || '',
  }));

  const certOriginals = Array.from(document.querySelectorAll('#certs-grid .cert-badge-card')).map((card) => ({
    title: card.querySelector('.cert-title')?.textContent || '',
    status: card.querySelector('.cert-verified-pill')?.textContent.trim() || '',
    issuer: card.querySelector('.cert-issuer')?.textContent || '',
    summary: card.querySelector('.cert-summary')?.textContent || '',
    link: card.querySelector('.cert-link')?.textContent || '',
  }));

  let currentLang = 'en';

  function setText(el, val) {
    if (!el || !val) return;
    const anchor = el.querySelector('.heading-anchor');
    if (anchor) {
      el.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) node.textContent = '';
      });
      el.insertBefore(document.createTextNode(`${val} `), anchor);
    } else {
      el.textContent = val;
    }
  }

  function setButtonTextWithOptionalSvg(el, text) {
    if (!el || !text) return;
    const svg = el.querySelector('svg');
    if (!svg) {
      el.textContent = text;
      return;
    }
    el.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) n.remove();
    });
    el.appendChild(document.createTextNode(` ${text}`));
  }

  function syncLangInUrl(code) {
    try {
      const params = new URLSearchParams(window.location.search);
      if (code && code !== 'en') {
        params.set('lang', code);
      } else {
        params.delete('lang');
      }
      const qs = params.toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash || ''}`;
      history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore history errors
    }
  }

  function applyLang(lang, skipUrlSync = false) {
    const code = I18N[lang] ? lang : 'en';
    currentLang = code;
    const t = I18N[code];
    document.documentElement.setAttribute('lang', code);

    try {
      localStorage.setItem('portfolio_lang', code);
    } catch {
      // Ignore storage errors
    }

    if (!skipUrlSync) {
      syncLangInUrl(code);
    }

    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.lang === code ? 'true' : 'false');
    });

    if (bioEl) bioEl.textContent = t.bio || origBio;
    if (bulletsEl) {
      const items = t.bullets || origBullets;
      bulletsEl.querySelectorAll('li').forEach((li, i) => {
        if (items[i] !== undefined) li.textContent = items[i];
      });
    }

    const tabPreview = document.getElementById('tab-preview');
    if (tabPreview) tabPreview.textContent = t.tabPreview;
    const tabRaw = document.getElementById('tab-raw');
    if (tabRaw) tabRaw.textContent = t.tabRaw;

    const rawSavedBtn = document.getElementById('raw-mode-saved');
    if (rawSavedBtn) rawSavedBtn.textContent = t.rawSaved;
    const rawSyncedBtn = document.getElementById('raw-mode-synced');
    if (rawSyncedBtn) rawSyncedBtn.textContent = t.rawSynced;
    const rawCopyBtn = document.getElementById('raw-copy-btn');
    if (rawCopyBtn) {
      rawCopyBtn.textContent = t.rawCopy;
      rawCopyBtn.dataset.defaultLabel = t.rawCopy;
      rawCopyBtn.dataset.copiedLabel = t.copied;
    }
    const rawDownloadBtn = document.getElementById('raw-download-btn');
    if (rawDownloadBtn) rawDownloadBtn.textContent = t.rawDownload;

    const copyBtn = document.getElementById('copy-bio-btn');
    if (copyBtn && !copyBtn.classList.contains('is-copied')) {
      const span = document.getElementById('copy-bio-label');
      if (span) span.textContent = t.copyBio;
    }

    const printBtn = document.getElementById('print-resume-btn');
    if (printBtn) {
      const span = printBtn.querySelector('span');
      if (span) span.textContent = t.savePdf;
    }

    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) {
      const span = installBtn.querySelector('span');
      if (span) span.textContent = t.installApp;
    }

    document.querySelectorAll('[data-open-inbox] span').forEach((el) => {
      el.textContent = t.inbox;
    });

    const navJumpEl = document.querySelector('.section-nav-label');
    if (navJumpEl) navJumpEl.textContent = t.navJump;

    setText(document.querySelector('[data-nav-target="skills-heading"]'), t.navSkills);
    setText(document.querySelector('[data-nav-target="projects-heading"]'), t.navProjects);
    setText(document.querySelector('[data-nav-target="repos-heading"]'), t.navRepos);
    setText(document.querySelector('[data-nav-target="timeline-heading"]'), t.navTimeline);
    setText(document.querySelector('[data-nav-target="testimonials-heading"]'), t.navTestimonials);
    setText(document.querySelector('[data-nav-target="certifications-heading"]'), t.navCerts);
    setText(document.querySelector('[data-nav-target="github-stats-heading"]'), t.navStats);
    setText(document.querySelector('[data-nav-target="github-activity-heading"]'), t.navActivity);

    setText(document.getElementById('skills-heading'), t.hSkills);
    setText(document.getElementById('projects-heading'), t.hProjects);
    setText(document.getElementById('repos-heading'), t.hRepos);
    setText(document.getElementById('timeline-heading'), t.hTimeline);
    setText(document.getElementById('testimonials-heading'), t.hTestimonials);
    setText(document.getElementById('certifications-heading'), t.hCerts);
    setText(document.getElementById('github-stats-heading'), t.hStats);
    setText(document.getElementById('github-activity-heading'), t.hActivity);

    // Skills cards & secondary row
    const skillCards = document.querySelectorAll('.skills-grid .skill-card');
    skillCards.forEach((card, idx) => {
      const lvlEl = card.querySelector('.skill-level');
      if (lvlEl) lvlEl.textContent = idx < 2 ? t.skillAdvanced : t.skillLearning;
      const matchEl = card.querySelector('.skill-card-footer .fg-muted');
      if (matchEl && t.skillMatches[idx]) matchEl.textContent = t.skillMatches[idx];
      const filterBtn = card.querySelector('.skill-link-btn');
      if (filterBtn) filterBtn.textContent = t.skillFilterBtn;
    });
    const secItems = document.querySelectorAll('.skills-secondary-row .skills-secondary-item');
    secItems.forEach((item, idx) => {
      const cfg = t.skillSec[idx];
      if (!cfg) return;
      const firstSpan = item.querySelector('span');
      if (firstSpan) firstSpan.textContent = cfg.label;
      const btn = item.querySelector('.skill-link-btn');
      if (btn && cfg.btn) btn.textContent = cfg.btn;
    });

    // Projects filter & cards
    document.querySelectorAll('.project-filter-btn[data-filter="all"]').forEach((b) => (b.textContent = t.filterAll));
    document.querySelectorAll('.project-filter-btn[data-filter="mobile"]').forEach((b) => (b.textContent = t.filterMobile));
    document.querySelectorAll('.project-filter-btn[data-filter="web"]').forEach((b) => (b.textContent = t.filterWeb));

    const projSearch = document.getElementById('project-search');
    if (projSearch) projSearch.placeholder = t.searchProjects;

    document.querySelectorAll('#projects-grid .project-card').forEach((card) => {
      const pid = card.dataset.projectId || '';
      const pCopy = t.projects[pid];
      const cat = card.dataset.category;
      const kindEl = card.querySelector('.project-kind');
      if (kindEl) kindEl.textContent = cat === 'mobile' ? t.filterMobile : t.filterWeb;
      const descEl = card.querySelector('.project-desc');
      if (descEl && pCopy && pCopy.cardDesc) descEl.textContent = pCopy.cardDesc;
      const caseBtn = card.querySelector('.project-action--case');
      if (caseBtn) caseBtn.textContent = t.caseStudy;
      const liveBtn = card.querySelector('.project-action--primary');
      if (liveBtn) liveBtn.textContent = t.liveDemo;
      const repoBtn = card.querySelector('.project-links a:not(.project-action--primary)');
      if (repoBtn) repoBtn.textContent = t.githubRepo;
    });

    const emptyBox = document.getElementById('projects-empty');
    if (emptyBox) {
      const msgDiv = emptyBox.querySelector('div');
      if (msgDiv) msgDiv.textContent = t.projectsEmptyText;
      const resetBtn = document.getElementById('projects-empty-reset');
      if (resetBtn) resetBtn.textContent = t.projectsEmptyReset;
    }

    // Repo Explorer controls
    const repoSearch = document.getElementById('repo-explorer-search');
    if (repoSearch) repoSearch.placeholder = t.searchRepos;
    const repoRefreshBtn = document.getElementById('repo-explorer-refresh');
    if (repoRefreshBtn) repoRefreshBtn.textContent = t.repoRefresh;
    const repoSourceBtn = document.getElementById('repo-explorer-hide-forks');
    if (repoSourceBtn) repoSourceBtn.textContent = t.repoSourcesOnly;
    const repoSort = document.getElementById('repo-explorer-sort');
    if (repoSort) {
      const optU = repoSort.querySelector('option[value="updated"]');
      const optS = repoSort.querySelector('option[value="stars"]');
      const optN = repoSort.querySelector('option[value="name"]');
      if (optU) optU.textContent = t.repoSortUpdated;
      if (optS) optS.textContent = t.repoSortStars;
      if (optN) optN.textContent = t.repoSortName;
    }

    // Timeline filters & items
    document.querySelectorAll('.timeline-filter-btn').forEach((b) => {
      const k = b.dataset.timelineFilter || 'all';
      if (t.timelineFilters[k]) b.textContent = t.timelineFilters[k];
    });
    const timelineList = t.timeline || timelineOriginals;
    document.querySelectorAll('#timeline-list .timeline-item').forEach((item, idx) => {
      const d = timelineList[idx];
      if (!d) return;
      const roleEl = item.querySelector('.timeline-role');
      const kindEl = item.querySelector('.timeline-kind');
      const periodEl = item.querySelector('.timeline-period');
      const orgEl = item.querySelector('.timeline-org');
      const descEl = item.querySelector('.timeline-desc');
      if (roleEl) roleEl.textContent = d.role;
      if (kindEl) kindEl.textContent = d.kind;
      if (periodEl) periodEl.textContent = d.period;
      if (orgEl) orgEl.textContent = d.org;
      if (descEl) descEl.textContent = d.desc;
    });

    // Testimonials
    const testViewBtn = document.getElementById('testimonial-view-toggle');
    if (testViewBtn) {
      const isGrid = testViewBtn.getAttribute('aria-pressed') === 'true';
      testViewBtn.textContent = isGrid ? t.carousel : t.viewAll;
    }
    const testList = t.testimonials || testimonialOriginals;
    document.querySelectorAll('#testimonials-track .testimonial-card').forEach((card, idx) => {
      const d = testList[idx];
      if (!d) return;
      const textEl = card.querySelector('.testimonial-text');
      const nameEl = card.querySelector('.testimonial-name');
      const roleEl = card.querySelector('.testimonial-role');
      const pillEl = card.querySelector('.testimonial-pill');
      if (textEl) textEl.textContent = d.text;
      if (nameEl) nameEl.textContent = d.name;
      if (roleEl) roleEl.textContent = d.role;
      if (pillEl) pillEl.textContent = d.pill;
    });

    // Certifications & Achievements
    document.querySelectorAll('.cert-filter-btn').forEach((b) => {
      const k = b.dataset.certFilter || 'all';
      if (t.certFilters[k]) b.textContent = t.certFilters[k];
    });
    const certsList = t.certs || certOriginals;
    document.querySelectorAll('#certs-grid .cert-badge-card').forEach((card, idx) => {
      const d = certsList[idx];
      if (!d) return;
      const titleEl = card.querySelector('.cert-title');
      const statusEl = card.querySelector('.cert-verified-pill');
      const issuerEl = card.querySelector('.cert-issuer');
      const sumEl = card.querySelector('.cert-summary');
      const linkEl = card.querySelector('.cert-link');
      if (titleEl) titleEl.textContent = d.title;
      if (statusEl) setButtonTextWithOptionalSvg(statusEl, d.status);
      if (issuerEl) issuerEl.textContent = d.issuer;
      if (sumEl) sumEl.textContent = d.summary;
      if (linkEl) linkEl.textContent = d.link;
    });

    // GitHub Stats & Activity headings & filter tabs
    const ghCards = document.querySelectorAll('.github-grid .gh-card');
    if (ghCards[0]) {
      const titleSpan = ghCards[0].querySelector('.gh-card-title > span');
      if (titleSpan) titleSpan.textContent = t.statsLabels.overview;
      const metricLabels = ghCards[0].querySelectorAll('.gh-metric-label');
      if (metricLabels[0]) metricLabels[0].textContent = t.statsLabels.repos;
      if (metricLabels[1]) metricLabels[1].textContent = t.statsLabels.stars;
      if (metricLabels[2]) metricLabels[2].textContent = t.statsLabels.followers;
      const bdLabel = ghCards[0].querySelector('.lang-breakdown-head > span');
      if (bdLabel) bdLabel.textContent = t.statsLabels.breakdown;
    }
    if (ghCards[1]) {
      const titleSpans = ghCards[1].querySelectorAll('.gh-card-title > span');
      if (titleSpans[0]) titleSpans[0].textContent = t.statsLabels.streak;
      if (titleSpans[1]) titleSpans[1].textContent = t.statsLabels.pastYear;
      const streakLabels = ghCards[1].querySelectorAll('.gh-streak-label');
      if (streakLabels[0]) streakLabels[0].textContent = t.statsLabels.contribs;
      if (streakLabels[1]) streakLabels[1].textContent = t.statsLabels.currentStreak;
      if (streakLabels[2]) streakLabels[2].textContent = t.statsLabels.longestStreak;
    }

    document.querySelectorAll('.activity-filter-btn').forEach((b) => {
      const k = b.dataset.activityFilter || 'all';
      if (t.activityFilters[k]) b.textContent = t.activityFilters[k];
    });
    const actRefresh = document.getElementById('activity-refresh-btn');
    if (actRefresh) {
      const span = actRefresh.querySelector('span');
      if (span) span.textContent = t.repoRefresh;
    }

    // Case-study drawer headings, tabs & buttons
    const dStatLabels = document.querySelectorAll('#case-panel-overview .drawer-stat-label');
    dStatLabels.forEach((el, idx) => {
      if (t.drawerStats[idx]) el.textContent = t.drawerStats[idx];
    });
    const dSections = document.querySelectorAll('#case-panel-overview .drawer-section > h3');
    dSections.forEach((el, idx) => {
      if (t.drawerSections[idx]) el.textContent = t.drawerSections[idx];
    });
    const cTabOv = document.getElementById('case-tab-overview');
    if (cTabOv) cTabOv.textContent = t.caseTabs.overview;
    const cTabArch = document.getElementById('case-tab-arch');
    if (cTabArch) cTabArch.textContent = t.caseTabs.arch;
    const cTabReadme = document.getElementById('case-tab-readme');
    if (cTabReadme) cTabReadme.textContent = t.caseTabs.readme;
    const cTabPreview = document.getElementById('case-tab-preview');
    if (cTabPreview) cTabPreview.textContent = t.caseTabs.preview;
    const cRmRend = document.getElementById('case-readme-mode-rendered');
    if (cRmRend) cRmRend.textContent = t.caseReadmeRendered;
    const cRmRaw = document.getElementById('case-readme-mode-raw');
    if (cRmRaw) cRmRaw.textContent = t.caseReadmeRaw;
    const cRmCopy = document.getElementById('case-readme-copy');
    if (cRmCopy) {
      cRmCopy.textContent = t.rawCopy;
      cRmCopy.dataset.defaultLabel = t.rawCopy;
      cRmCopy.dataset.copiedLabel = t.copied;
    }
    const cPrevLoad = document.getElementById('case-preview-load-btn');
    if (cPrevLoad) cPrevLoad.textContent = t.casePreviewLoad;
    const cPrevFull = document.getElementById('case-preview-ext-link');
    if (cPrevFull) cPrevFull.textContent = t.casePreviewFull;
    const cPrevPh = document.getElementById('case-preview-placeholder');
    if (cPrevPh) cPrevPh.textContent = t.casePreviewPlaceholder;

    // Skip link, ATS Print role & Badge Hovercards
    const skipLinkEl = document.getElementById('skip-to-content');
    if (skipLinkEl) skipLinkEl.textContent = t.skipLink;
    const atsRoleEl = document.querySelector('.print-ats-role');
    if (atsRoleEl) atsRoleEl.textContent = t.printAtsRole;

    document.querySelectorAll('#github-badge-tooltip .gh-tip-label').forEach((el, idx) => {
      if (t.ghTipLabels[idx]) el.textContent = t.ghTipLabels[idx];
    });
    document.querySelectorAll('#github-badge-tooltip .gh-tip-link').forEach((el, idx) => {
      if (t.ghTipActions[idx]) el.textContent = t.ghTipActions[idx];
    });

    const liDesc = document.querySelector('#linkedin-badge-tooltip .badge-tip-desc');
    if (liDesc) liDesc.textContent = t.liTipDesc;
    document.querySelectorAll('#linkedin-badge-tooltip .gh-tip-link').forEach((el, idx) => {
      if (t.liTipActions[idx]) el.textContent = t.liTipActions[idx];
    });

    const gmTitle = document.querySelector('#gmail-badge-tooltip .gh-tip-user span');
    if (gmTitle) gmTitle.textContent = t.gmTipTitle;
    const gmPlace = document.querySelector('#gmail-badge-tooltip .gh-tip-lang');
    if (gmPlace) gmPlace.textContent = t.gmTipPlace;
    const gmDesc = document.querySelector('#gmail-badge-tooltip .badge-tip-desc');
    if (gmDesc) gmDesc.textContent = t.gmTipDesc;
    const gmCompose = document.getElementById('gmail-tip-compose');
    if (gmCompose) gmCompose.textContent = t.gmTipBtns[0];
    const gmQr = document.getElementById('gmail-tip-qr');
    if (gmQr) gmQr.textContent = t.gmTipBtns[1];
    const gmCopy = document.getElementById('gmail-tip-copy');
    if (gmCopy) {
      gmCopy.textContent = t.gmTipBtns[2];
      gmCopy.dataset.defaultLabel = t.gmTipBtns[2];
      gmCopy.dataset.copiedLabel = t.copied;
    }

    const igDesc = document.querySelector('#instagram-badge-tooltip .badge-tip-desc');
    if (igDesc) igDesc.textContent = t.igTipDesc;
    const igAction = document.querySelector('#instagram-badge-tooltip .gh-tip-link');
    if (igAction) igAction.textContent = t.igTipAction;

    // Inbox modal static controls
    const inboxModalTitle = document.getElementById('inbox-modal-title');
    if (inboxModalTitle) inboxModalTitle.textContent = t.inboxUi.title;
    document.querySelectorAll('.inbox-status-filter').forEach((b) => {
      const k = b.dataset.inboxFilter || 'all';
      if (t.inboxUi.filters[k]) b.textContent = t.inboxUi.filters[k];
    });
    const inboxRefreshBtn = document.getElementById('inbox-refresh-btn');
    if (inboxRefreshBtn) inboxRefreshBtn.textContent = t.inboxUi.refresh;
    const inboxLogoutBtn = document.getElementById('inbox-logout-btn');
    if (inboxLogoutBtn) inboxLogoutBtn.textContent = t.inboxUi.signOut;

    const dLive = document.getElementById('drawer-live-link');
    if (dLive) dLive.textContent = t.drawerBtns.live;
    const dRepo = document.getElementById('drawer-repo-link');
    if (dRepo) dRepo.textContent = t.drawerBtns.repo;
    const dShare = document.getElementById('drawer-share-btn');
    if (dShare) {
      dShare.textContent = t.drawerBtns.share;
      dShare.dataset.defaultLabel = t.drawerBtns.share;
      dShare.dataset.copiedLabel = t.copied;
    }
    const dCopyRepo = document.getElementById('drawer-copy-url-btn');
    if (dCopyRepo) {
      dCopyRepo.textContent = t.drawerBtns.copyRepo;
      dCopyRepo.dataset.defaultLabel = t.drawerBtns.copyRepo;
      dCopyRepo.dataset.copiedLabel = t.copied;
    }

    // Contact Modal
    const modalTabMsgSpan = document.querySelector('#modal-tab-message span');
    if (modalTabMsgSpan) modalTabMsgSpan.textContent = t.sendMsg;
    const modalTabQrSpan = document.querySelector('#modal-tab-qr span');
    if (modalTabQrSpan) modalTabQrSpan.textContent = t.qrTab;
    const modalTitle = document.getElementById('contact-modal-title');
    if (modalTitle) setButtonTextWithOptionalSvg(modalTitle, t.contactModal.title);
    const copyEmailBtn = document.getElementById('copy-email-btn');
    if (copyEmailBtn) copyEmailBtn.textContent = t.contactModal.copyEmail;
    const mailtoFallback = document.getElementById('mailto-fallback-link');
    if (mailtoFallback) mailtoFallback.textContent = t.contactModal.openMail;
    const lblName = document.querySelector('label[for="contact-name"]');
    if (lblName) lblName.textContent = t.contactModal.nameLbl;
    const lblEmail = document.querySelector('label[for="contact-email"]');
    if (lblEmail) lblEmail.textContent = t.contactModal.emailLbl;
    const lblSubject = document.querySelector('label[for="contact-subject"]');
    if (lblSubject) lblSubject.textContent = t.contactModal.subjectLbl;
    const lblMsg = document.querySelector('label[for="contact-message"]');
    if (lblMsg) lblMsg.textContent = t.contactModal.msgLbl;
    const copyDetailsBtn = document.getElementById('copy-details-btn');
    if (copyDetailsBtn) copyDetailsBtn.textContent = t.contactModal.copyDetails;
    const submitBtn = document.getElementById('contact-submit-btn');
    if (submitBtn && !submitBtn.disabled) submitBtn.textContent = t.contactModal.submit;

    const backTop = document.getElementById('back-to-top');
    if (backTop) {
      const span = backTop.querySelector('span');
      if (span) span.textContent = t.topBtn;
    }

    window.dispatchEvent(new CustomEvent('portfolio:lang-change', { detail: { lang: code } }));
  }

  window.__portfolioI18n = {
    getLang: () => currentLang,
    getLabel: (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || '',
    getProjectArchitecture: (projectId) => {
      const dict = I18N[currentLang] || I18N.en;
      return dict.projectArchitectures && dict.projectArchitectures[projectId]
        ? dict.projectArchitectures[projectId]
        : null;
    },
    getLocalizedProject: (project) => {
      if (!project) return project;
      const dict = I18N[currentLang] || I18N.en;
      const p = dict.projects && dict.projects[project.id];
      if (!p) return project;
      return {
        ...project,
        role: p.role || project.role,
        summary: p.summary || project.summary,
        problem: p.problem || project.problem,
        solution: p.solution || project.solution,
        highlights: p.highlights || project.highlights,
      };
    },
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLang(btn.dataset.lang || 'en', false);
    });
  });

  // Query string ?lang=az|ru|en takes precedence over localStorage
  let initialLang = 'en';
  let fromUrl = false;
  try {
    const qLang = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
    if (qLang && I18N[qLang]) {
      initialLang = qLang;
      fromUrl = true;
    } else {
      const stored = localStorage.getItem('portfolio_lang') || 'en';
      if (I18N[stored]) initialLang = stored;
    }
  } catch {
    initialLang = 'en';
  }

  if (initialLang !== 'en') {
    applyLang(initialLang, !fromUrl);
  }
})();
