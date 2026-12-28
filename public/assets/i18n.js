(function () {
  const I18N = {
    en: {
      bio: null, // Preserve original English bio verbatim
      bullets: null,
      copyBio: 'Copy Bio',
      savePdf: 'Save PDF',
      installApp: 'Install App',
      inbox: 'Inbox',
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
      caseStudy: 'Case Study',
      sendMsg: 'Send Message',
      qrTab: 'QR Code',
      topBtn: 'Top',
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
      copyBio: 'Bio kopyala',
      savePdf: 'PDF saxla',
      installApp: 'Tətbiqi yüklə',
      inbox: 'Gələnlər',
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
      caseStudy: 'Layihə icmalı',
      sendMsg: 'Mesaj göndər',
      qrTab: 'QR Kod',
      topBtn: 'Yuxarı',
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
      copyBio: 'Копировать био',
      savePdf: 'Сохранить PDF',
      installApp: 'Установить',
      inbox: 'Входящие',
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
      caseStudy: 'Кейс',
      sendMsg: 'Отправить',
      qrTab: 'QR-код',
      topBtn: 'Наверх',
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

  function setText(el, val) {
    if (!el || !val) return;
    // Preserve heading anchor button inside h2 elements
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

  function applyLang(lang) {
    const code = I18N[lang] ? lang : 'en';
    const t = I18N[code];
    document.documentElement.setAttribute('lang', code);

    try {
      localStorage.setItem('portfolio_lang', code);
    } catch {
      // Ignore storage errors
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

    const copyBtn = document.getElementById('copy-bio-btn');
    if (copyBtn && copyBtn.dataset.state !== 'copied') {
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

    document.querySelectorAll('.project-filter-btn[data-filter="all"]').forEach((b) => (b.textContent = t.filterAll));
    document.querySelectorAll('.project-filter-btn[data-filter="mobile"]').forEach((b) => (b.textContent = t.filterMobile));
    document.querySelectorAll('.project-filter-btn[data-filter="web"]').forEach((b) => (b.textContent = t.filterWeb));

    const projSearch = document.getElementById('project-search');
    if (projSearch) projSearch.placeholder = t.searchProjects;
    const repoSearch = document.getElementById('repo-explorer-search');
    if (repoSearch) repoSearch.placeholder = t.searchRepos;

    document.querySelectorAll('.project-action--case').forEach((b) => (b.textContent = t.caseStudy));
    const tabMsg = document.getElementById('contact-tab-message');
    if (tabMsg) tabMsg.textContent = t.sendMsg;
    const tabQr = document.getElementById('contact-tab-qr');
    if (tabQr) tabQr.textContent = t.qrTab;
    const backTop = document.getElementById('back-to-top');
    if (backTop) {
      const span = backTop.querySelector('span');
      if (span) span.textContent = t.topBtn;
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLang(btn.dataset.lang || 'en');
    });
  });

  let savedLang = 'en';
  try {
    savedLang = localStorage.getItem('portfolio_lang') || 'en';
  } catch {
    savedLang = 'en';
  }
  if (savedLang !== 'en') {
    applyLang(savedLang);
  }
})();
