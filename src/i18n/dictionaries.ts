import type { AdminLocale, PublicLocale } from "./config";

export const PUBLIC_DICTIONARY: Record<
  PublicLocale,
  {
    nav: {
      main: string;
      about: string;
      services: string;
      portfolio: string;
      contacts: string;
      signIn: string;
      signOut: string;
      portal: string;
    };
  }
> = {
  en: {
    nav: {
      main: "Main",
      about: "About me",
      services: "My services",
      portfolio: "My works",
      contacts: "Contacts",
      signIn: "Sign In",
      signOut: "Sign Out",
      portal: "Go to Portal",
    },
  },
  uk: {
    nav: {
      main: "Головна",
      about: "Про мене",
      services: "Послуги",
      portfolio: "Мої роботи",
      contacts: "Контакти",
      signIn: "Увійти",
      signOut: "Вийти",
      portal: "Кабінет",
    },
  },
  pl: {
    nav: {
      main: "Główna",
      about: "O mnie",
      services: "Usługi",
      portfolio: "Moje prace",
      contacts: "Kontakt",
      signIn: "Zaloguj się",
      signOut: "Wyloguj",
      portal: "Panel",
    },
  },
  ru: {
    nav: {
      main: "Главная",
      about: "Обо мне",
      services: "Услуги",
      portfolio: "Мои работы",
      contacts: "Контакты",
      signIn: "Войти",
      signOut: "Выйти",
      portal: "Кабинет",
    },
  },
};

export const ADMIN_DICTIONARY: Record<
  AdminLocale,
  {
    pillars: {
      website: string;
      school: string;
      store: string;
    };
    websitePages: {
      sectionTitle: string;
      main: string;
      about: string;
      services: string;
      portfolio: string;
      contacts: string;
      managerTitle: string;
      managerHint: string;
      publicRoute: string;
      cmsReady: string;
    };
    school: {
      sectionTitle: string;
      lessons: string;
      homework: string;
      directory: string;
      lessonType: string;
      individual: string;
      group: string;
      status: string;
      pending: string;
      scheduled: string;
      past: string;
      canceled: string;
      launchGroup: string;
      allActiveLessons: string;
      studentsCount: string;
      active: string;
      total: string;
      markSeen: string;
    };
    store: {
      title: string;
      description: string;
    };
    welcome: {
      title: string;
      description: string;
      unreadInSchool: string;
    };
    common: {
      saveChanges: string;
      publishing: string;
      discardChanges: string;
      openLivePage: string;
      colorGuidesOn: string;
      colorGuidesOff: string;
      // magicHelper: string;
    };
    mainEditor: {
      livePreview: string;
      defaultHintTitle: string;
      defaultHintText: string;
      contentLanguage: string;
      notTranslatedTooltip: string;
      mainHeader: string;
      mainHeaderHint: string;
      subHeader: string;
      subHeaderHint: string;
      button: string;
      buttonLabel: string;
      buttonLabelHint: string;
      opensPage: string;
      opensPageHint: string;
      seoToggle: string;
      seoTitle: string;
      seoTitleHint: string;
      seoDesc: string;
      seoDescHint: string;
      backgroundArtwork: string;
      useDefaultPhoto: string;
      uploadTitle: string;
      uploadChecking: string;
      uploadSubtitle: string;
      uploadHint: string;
      retinaReady: string;
      hdQuality: string;
      passedCheck: string;
      overlayTint: string;
      overlayTintHint: string;
      cropFocus: string;
      cropFocusHint: string;
      top: string;
      center: string;
      bottom: string;
      publishedTitle: string;
      publishedMsg: string;
      saveFailedTitle: string;
      uploadErrorTitle: string;
      imageRejectedTitle: string;
    };
  }
> = {
  en: {
    pillars: {
      website: "Website",
      school: "School",
      store: "Store",
    },
    websitePages: {
      sectionTitle: "Website Pages",
      main: "Main",
      about: "About Me",
      services: "My Services",
      portfolio: "My Works",
      contacts: "Contacts",
      managerTitle: "Website Content Manager",
      managerHint:
        "Select a public page from the left column to edit its text, artwork, and contact details.",
      publicRoute: "Public route:",
      cmsReady: "CMS Ready",
    },
    school: {
      sectionTitle: "School",
      lessons: "Lessons",
      homework: "Homework",
      directory: "Student Directory",
      lessonType: "Lesson Type",
      individual: "Individual",
      group: "Group",
      status: "Status",
      pending: "Pending",
      scheduled: "Scheduled",
      past: "Past",
      canceled: "Canceled",
      launchGroup: "Launch New Group",
      allActiveLessons: "All Active Lessons",
      studentsCount: "Students",
      active: "Active",
      total: "Total",
      markSeen: "Mark seen",
    },
    store: {
      title: "Online Store",
      description:
        "Product listings, custom portrait commissions, paint-by-numbers kits, analytics, and order tracking will live here.",
    },
    welcome: {
      title: "Welcome to Admin Panel",
      description:
        "Choose a tab above — Website, School, or Store — to manage Luromart Studio.",
      unreadInSchool: "unread updates in School",
    },
    common: {
      saveChanges: "Save Changes",
      publishing: "Publishing...",
      discardChanges: "Discard Changes",
      openLivePage: "Open Live Page",
      colorGuidesOn: "Color Guides: ON",
      colorGuidesOff: "Color Guides: OFF",
      // magicHelper: "AI Helper",
    },
    mainEditor: {
      livePreview: "Live Preview",
      defaultHintTitle: "Main Page Editor",
      defaultHintText:
        "Switch between EN / UA / PL / RU tabs to edit each language. Empty tabs automatically fall back to English.",
      contentLanguage: "Content Language",
      notTranslatedTooltip: "Not translated yet (falls back to EN)",
      mainHeader: "Main Header",
      mainHeaderHint:
        "The large centerpiece headline displayed in the middle of the homepage.",
      subHeader: "Sub-Header",
      subHeaderHint:
        "Short line right underneath the main headline (e.g., Painter. Artist. Designer.).",
      button: "Button",
      buttonLabel: "Button Label",
      buttonLabelHint:
        "Short call-to-action label shown on the main homepage button.",
      opensPage: "Opens Page",
      opensPageHint:
        "Which page opens when a visitor clicks the main button (shared across all languages).",
      seoToggle: "Google Search (SEO)",
      seoTitle: "Search Title (leave blank for automatic)",
      seoTitleHint:
        "Optional browser tab & Google search title. Leave blank to auto-generate from your Main Header.",
      seoDesc: "Search Description (leave blank for automatic)",
      seoDescHint:
        "Short summary shown under your link in Google search results (aim for ~140–155 characters).",
      backgroundArtwork: "Background Artwork",
      useDefaultPhoto: "Use Default Photo",
      uploadTitle: "Click or drop a wide high-res photo",
      uploadChecking: "Checking & optimizing for Retina...",
      uploadSubtitle:
        "Landscape only • Min 1600 × 900px • Auto-optimized to WebP",
      uploadHint:
        "Only wide, high-resolution photos (at least 1600 × 900px) are accepted for the homepage so brushwork stays razor-sharp.",
      retinaReady: "2K / Retina Ready",
      hdQuality: "HD Quality",
      passedCheck: "Passed quality check. Click Save Changes below to publish.",
      overlayTint: "Overlay Tint",
      overlayTintHint:
        "Darkens the background photo slightly so the white headline always stays easy to read.",
      cropFocus: "Crop Focus",
      cropFocusHint:
        "Controls which part of the painting stays centered on tall phones and wide desktop screens.",
      top: "Top",
      center: "Center",
      bottom: "Bottom",
      publishedTitle: "Main Page Published",
      publishedMsg:
        "Your homepage content and background artwork are now live.",
      saveFailedTitle: "Save Failed",
      uploadErrorTitle: "Upload Error",
      imageRejectedTitle: "Image Not Accepted",
    },
  },
  uk: {
    pillars: {
      website: "Сайт",
      school: "Школа",
      store: "Магазин",
    },
    websitePages: {
      sectionTitle: "Сторінки сайту",
      main: "Головна",
      about: "Про мене",
      services: "Послуги",
      portfolio: "Мої роботи",
      contacts: "Контакти",
      managerTitle: "Керування контентом сайту",
      managerHint:
        "Оберіть сторінку зліва, щоб редагувати тексти, картини та контакти.",
      publicRoute: "Публічна адреса:",
      cmsReady: "CMS готова",
    },
    school: {
      sectionTitle: "Школа",
      lessons: "Уроки",
      homework: "Домашні завдання",
      directory: "Учні",
      lessonType: "Тип уроку",
      individual: "Індивідуальні",
      group: "Групові",
      status: "Статус",
      pending: "Очікують",
      scheduled: "Заплановані",
      past: "Минулі",
      canceled: "Скасовані",
      launchGroup: "Створити групу",
      allActiveLessons: "Усі активні уроки",
      studentsCount: "Учнів",
      active: "Активних",
      total: "Всього",
      markSeen: "Прочитано",
    },
    store: {
      title: "Онлайн-магазин",
      description:
        "Тут будуть товари, замовлення портретів, набори «Картини за номерами», аналітика та відстеження замовлень.",
    },
    welcome: {
      title: "Ласкаво просимо до Адмін-панелі",
      description:
        "Оберіть вкладку зверху — Сайт, Школа або Магазин — для керування Luromart Studio.",
      unreadInSchool: "нових сповіщень у Школі",
    },
    common: {
      saveChanges: "Зберегти зміни",
      publishing: "Публікація...",
      discardChanges: "Скасувати зміни",
      openLivePage: "Відкрити сторінку",
      colorGuidesOn: "Кольорові підказки: УВІМК",
      colorGuidesOff: "Кольорові підказки: ВИМК",
      // magicHelper: "AI помічник",
    },
    mainEditor: {
      livePreview: "Попередній перегляд",
      defaultHintTitle: "Редактор Головної сторінки",
      defaultHintText:
        "Перемикайте вкладки EN / UA / PL / RU, щоб редагувати кожну мову. Порожні поля автоматично показують англійську версію.",
      contentLanguage: "Мова контенту",
      notTranslatedTooltip: "Ще не перекладено (показує EN)",
      mainHeader: "Головний заголовок",
      mainHeaderHint:
        "Великий центральний заголовок посередині головної сторінки.",
      subHeader: "Підзаголовок",
      subHeaderHint:
        "Короткий рядок одразу під головним заголовком (наприклад: Художниця. Дизайнерка.).",
      button: "Кнопка",
      buttonLabel: "Текст кнопки",
      buttonLabelHint: "Короткий напис на головній кнопці сторінки.",
      opensPage: "Відкриває сторінку",
      opensPageHint:
        "Яка сторінка відкриється при натисканні на кнопку (спільна для всіх мов).",
      seoToggle: "Пошук Google (SEO)",
      seoTitle: "Заголовок для пошуку (залиште порожнім для авто)",
      seoTitleHint:
        "Необов'язковий заголовок для вкладки браузера та Google. Якщо порожньо — генерується автоматично.",
      seoDesc: "Опис для пошуку (залиште порожнім для авто)",
      seoDescHint:
        "Короткий опис під посиланням у Google (оптимально 140–155 символів).",
      backgroundArtwork: "Фонове зображення",
      useDefaultPhoto: "Стандартне фото",
      uploadTitle: "Натисніть або перетягніть широке якісне фото",
      uploadChecking: "Перевірка та оптимізація...",
      uploadSubtitle:
        "Лише горизонтальні • Мін. 1600 × 900px • Авто-оптимізація у WebP",
      uploadHint:
        "Для фону приймаються лише широкі фото високої якості (від 1600 × 900px), щоб картина виглядала чітко.",
      retinaReady: "2K / Retina якість",
      hdQuality: "HD якість",
      passedCheck:
        "Перевірку пройдено. Натисніть «Зберегти зміни», щоб опублікувати.",
      overlayTint: "Затемнення фону",
      overlayTintHint:
        "Злегка затемнює фонову картину, щоб білий текст завжди легко читався.",
      cropFocus: "Фокус кадру",
      cropFocusHint:
        "Визначає, яка частина картини залишається в центрі на телефонах та широких екранах.",
      top: "Верх",
      center: "Центр",
      bottom: "Низ",
      publishedTitle: "Головну сторінку оновлено",
      publishedMsg: "Контент сторінки та фонове зображення вже на сайті.",
      saveFailedTitle: "Помилка збереження",
      uploadErrorTitle: "Помилка завантаження",
      imageRejectedTitle: "Зображення відхилено",
    },
  },
};
