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
      main: string;
      about: string;
      services: string;
      portfolio: string;
      contacts: string;
    };
    common: {
      saveChanges: string;
      publishing: string;
      discardChanges: string;
      openLivePage: string;
      colorGuidesOn: string;
      colorGuidesOff: string;
      magicHelper: string;
      brainstorm: string;
      polishTranslate: string;
      regenerate: string;
      clickToApply: string;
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
      main: "Main",
      about: "About Me",
      services: "My Services",
      portfolio: "My Works",
      contacts: "Contacts",
    },
    common: {
      saveChanges: "Save Changes",
      publishing: "Publishing...",
      discardChanges: "Discard Changes",
      openLivePage: "Open Live Page",
      colorGuidesOn: "Color Guides: ON",
      colorGuidesOff: "Color Guides: OFF",
      magicHelper: "Magic Writing Helper",
      brainstorm: "Brainstorm",
      polishTranslate: "Polish / Translate",
      regenerate: "Regenerate",
      clickToApply: "Click any option to apply",
    },
  },
  uk: {
    pillars: {
      website: "Сайт",
      school: "Школа",
      store: "Магазин",
    },
    websitePages: {
      main: "Головна",
      about: "Про мене",
      services: "Послуги",
      portfolio: "Мої роботи",
      contacts: "Контакти",
    },
    common: {
      saveChanges: "Зберегти зміни",
      publishing: "Публікація...",
      discardChanges: "Скасувати зміни",
      openLivePage: "Відкрити сторінку",
      colorGuidesOn: "Кольорові підказки: УВІМК",
      colorGuidesOff: "Кольорові підказки: ВИМК",
      magicHelper: "AI Помічник",
      brainstorm: "Ідеї",
      polishTranslate: "Покращити / Перекласти",
      regenerate: "Ще варіанти",
      clickToApply: "Натисніть на варіант, щоб застосувати",
    },
  },
};
