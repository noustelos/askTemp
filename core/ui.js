import { APP_CONFIG } from '../config/app-config.js';
import { getActiveCityKey, getSeoForLanguage, loadConfig, updateLinkHref, updateManagedLinks, updateStructuredData } from '../shared/system-engine.js';
import { initChat } from './chat.js';
import { initVoice } from './voice.js';

const appSettings = APP_CONFIG;
const activeCity = await loadConfig(getActiveCityKey(appSettings));
const translations = activeCity.translations;

const formatMailBody = (copy, email) => {
  if (typeof copy.mailBody === 'function') {
    return copy.mailBody(email);
  }

  return String(copy.mailBodyTemplate || 'Email: {EMAIL}').replace('{EMAIL}', email).replace('{BRAND}', activeCity.brandName);
};

const applyBranding = () => {
  document.documentElement.style.setProperty('--navy', activeCity.ui?.primaryColor || '#0F3D78');
  document.documentElement.style.setProperty('--teal', activeCity.ui?.accentColor || '#4F8F8A');
  document.querySelectorAll('[data-brand-text]').forEach((element) => {
    element.textContent = activeCity.brandName;
  });
  document.querySelectorAll('[data-city-text]').forEach((element) => {
    element.textContent = activeCity.cityName;
  });

  const logo = document.querySelector('.site-logo img');
  const logoSource = document.querySelector('.site-logo source');
  if (logo && activeCity.assets?.logoPng) {
    logo.src = activeCity.assets.logoPng;
    logo.alt = activeCity.brandName;
  }
  if (logoSource && activeCity.assets?.logoWebp) {
    logoSource.srcset = activeCity.assets.logoWebp;
  }

  document.querySelectorAll('[data-brand-attr]').forEach((element) => {
    const [attribute, template] = element.dataset.brandAttr.split(':');
    if (attribute && template) {
      element.setAttribute(attribute.trim(), template.trim().replace('{BRAND}', activeCity.brandName).replace('{CITY}', activeCity.cityName));
    }
  });

  updateManagedLinks(activeCity);
  renderNetworkDestinations();
};

const renderNetworkDestinations = () => {
  const destinationList = document.querySelector(".network-destinations");
  if (!destinationList || !Array.isArray(activeCity.networkDestinations)) {
    return;
  }

  destinationList.textContent = "";

  activeCity.networkDestinations.forEach((destination) => {
    const isLive = destination.status === "live";
    const item = document.createElement(isLive ? "a" : "div");
    const label = document.createElement("span");
    const badge = document.createElement("span");

    item.className = `network-destination${isLive ? " is-live" : ""}`;
    if (isLive) {
      item.setAttribute("href", destination.href || "#");
    }

    label.textContent = destination.label;
    badge.className = "network-badge";
    badge.textContent = isLive
      ? translations[currentLanguage]?.networkLiveBadge || "Live"
      : translations[currentLanguage]?.networkSoonBadge || "Coming soon";

    item.append(label, badge);
    destinationList.appendChild(item);
  });
};

const preview = document.querySelector("#answer-preview");
const previewQuestion = document.querySelector("#preview-question");
const previewAnswer = document.querySelector("#preview-answer");
const questionCards = document.querySelectorAll(".question-card");
const notifyForm = document.querySelector("#notify-form");
const modalButtons = document.querySelectorAll("[data-modal]");
const closeButtons = document.querySelectorAll("[data-close]");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const currentYear = document.querySelector("#current-year");
const formStatus = document.querySelector("#form-status");
const cookieBanner = document.querySelector("#cookie-banner");
const acceptCookies = document.querySelector("#accept-cookies");
const essentialCookies = document.querySelector("#essential-cookies");
const languageButtons = document.querySelectorAll("[data-language]");
const languageToggle = document.querySelector(".language-toggle");
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const micBtn = document.getElementById("mic-btn");
const cookieStorageKey = appSettings.cookieStorageKey;
const languageStorageKey = appSettings.languageStorageKey;
let currentLanguage = appSettings.defaultLanguage;

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

const getStoredValue = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const setStoredValue = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return;
  }
};

const getCookiePreference = () => getStoredValue(cookieStorageKey);
const setCookiePreference = (value) => setStoredValue(cookieStorageKey, value);

const hideCookieBanner = () => {
  if (!cookieBanner) {
    return;
  }

  cookieBanner.classList.add("is-hidden");
};

const getMeta = (selector) => document.querySelector(selector);

const updateMetaContent = (selector, content) => {
  const meta = getMeta(selector);

  if (meta) {
    meta.setAttribute("content", content);
  }
};

const updateLanguageUrl = (language) => {
  const url = new URL(window.location.href);
  url.searchParams.set("lang", language);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
};

const getInitialLanguage = () => {
  const urlLanguage = new URLSearchParams(window.location.search).get("lang");

  if (urlLanguage === "en" || urlLanguage === "el") {
    return urlLanguage;
  }

  const storedLanguage = getStoredValue(languageStorageKey);

  if (storedLanguage === "en" || storedLanguage === "el") {
    return storedLanguage;
  }

  return "en";
};

const applyTranslations = (language) => {
  const copy = translations[language];

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;

    if (typeof copy[key] === "string") {
      element.textContent = copy[key];
    }
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((element) => {
    element.dataset.i18nAttr.split(",").forEach((pair) => {
      const [attribute, key] = pair.split(":").map((value) => value.trim());

      if (attribute && typeof copy[key] === "string") {
        element.setAttribute(attribute, copy[key]);
      }
    });
  });
};

const updateSeo = (language) => {
  const copy = translations[language] || translations[appSettings.defaultLanguage];
  const seo = getSeoForLanguage(activeCity, language);

  document.documentElement.lang = language;
  document.title = seo.title || copy.pageTitle || activeCity.brandName;
  updateMetaContent('meta[name="description"]', seo.description || copy.metaDescription || '');
  updateMetaContent('meta[property="og:title"]', seo.ogTitle || seo.title || '');
  updateMetaContent('meta[property="og:description"]', seo.ogDescription || seo.description || '');
  updateMetaContent('meta[property="og:site_name"]', activeCity.brandName);
  updateMetaContent('meta[property="og:url"]', seo.canonicalUrl || window.location.href);
  updateMetaContent('meta[property="og:image"]', seo.ogImage || '');
  updateMetaContent('meta[property="og:image:alt"]', seo.ogImageAlt || activeCity.brandName);
  updateMetaContent('meta[property="og:locale"]', language === 'el' ? 'el_GR' : 'en_US');
  updateMetaContent('meta[name="twitter:title"]', seo.ogTitle || seo.title || '');
  updateMetaContent('meta[name="twitter:description"]', seo.twitterDescription || seo.description || '');
  updateMetaContent('meta[name="twitter:image"]', seo.ogImage || '');
  updateLinkHref('link[rel="canonical"]', seo.canonicalUrl || window.location.href);
  updateStructuredData(activeCity, seo);
};

const updateLanguageToggle = (language) => {
  languageToggle?.setAttribute("aria-label", translations[language].languageToggleLabel);

  languageButtons.forEach((button) => {
    const isActive = button.dataset.language === language;
    button.setAttribute("aria-pressed", String(isActive));

    if (isActive) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  });
};

const updateQuestionCards = (language) => {
  const copy = translations[language];

  questionCards.forEach((card) => {
    const questionKey = card.dataset.questionKey;
    const questionText = card.querySelector("[data-question-text]");

    if (!questionKey || !copy.questions[questionKey]) {
      return;
    }

    card.dataset.question = copy.questions[questionKey];
    card.dataset.actionLabel = copy.questionAction;

    if (questionText) {
      questionText.textContent = copy.questions[questionKey];
    }
  });
};

const updateActivePreview = (language) => {
  const activeCard = document.querySelector(".question-card.is-active") || questionCards[0];

  if (activeCard) {
    showAnswerPreview(activeCard, false);
  }
};

const updateChatControls = (language) => {
  const copy = translations[language];

  if (userInput) {
    userInput.setAttribute("placeholder", copy.chatPlaceholder);
  }

  if (micBtn) {
    micBtn.setAttribute("title", copy.micAria);
    micBtn.setAttribute("aria-label", copy.micAria);
  }
};

const updateMenuLabel = () => {
  if (!menuToggle) {
    return;
  }

  const copy = translations[currentLanguage];
  const isOpen = siteHeader?.classList.contains("is-menu-open");
  menuToggle.setAttribute("aria-label", isOpen ? copy.menuClose : copy.menuOpen);
};

const setLanguage = (language, options = {}) => {
  const normalizedLanguage = appSettings.supportedLanguages.includes(language) ? language : appSettings.defaultLanguage;

  currentLanguage = normalizedLanguage;
  applyTranslations(normalizedLanguage);
  updateSeo(normalizedLanguage);
  updateLanguageToggle(normalizedLanguage);
  updateQuestionCards(normalizedLanguage);
  updateActivePreview(normalizedLanguage);
  updateChatControls(normalizedLanguage);
  renderNetworkDestinations();
  updateMenuLabel();
  setStoredValue(languageStorageKey, normalizedLanguage);

  if (options.updateUrl) {
    updateLanguageUrl(normalizedLanguage);
  }
};

if (cookieBanner && !getCookiePreference()) {
  cookieBanner.classList.remove("is-hidden");
}

acceptCookies?.addEventListener("click", () => {
  setCookiePreference("all");
  hideCookieBanner();
});

essentialCookies?.addEventListener("click", () => {
  setCookiePreference("necessary");
  hideCookieBanner();
});

const closeMenu = () => {
  if (!siteHeader || !menuToggle) {
    return;
  }

  siteHeader.classList.remove("is-menu-open");
  menuToggle.setAttribute("aria-expanded", "false");
  updateMenuLabel();
};

if (menuToggle && siteHeader && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteHeader.classList.toggle("is-menu-open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    updateMenuLabel();
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.language, { updateUrl: true });
  });
});

document.querySelectorAll('a[href="#top"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    closeMenu();

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (window.location.hash !== "#top") {
      window.history.pushState(null, "", "#top");
    }
  });
});

const askAiHash = "#ask-ai";

const getAskAiLink = (target) => target?.closest?.(`a[href="${askAiHash}"], a[href$="${askAiHash}"]`);

const getAskAiScrollTop = (target) => {
  const scrollMargin = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
  return Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - scrollMargin);
};

const scrollToAskAi = (link) => {
  const chatTarget = document.getElementById("ask-ai");

  if (!chatTarget) {
    return false;
  }

  closeMenu();

  const prefillKey = link?.dataset.prefillKey;
  const prefill = prefillKey ? activeCity.ctaPrefills?.[prefillKey]?.[currentLanguage] : "";

  if (prefill && userInput) {
    userInput.value = prefill;
  }

  const targetTop = getAskAiScrollTop(chatTarget);
  window.scrollTo({ top: targetTop, behavior: "smooth" });

  window.setTimeout(() => {
    const distance = Math.abs(chatTarget.getBoundingClientRect().top);

    if (distance > 140) {
      window.scrollTo({ top: getAskAiScrollTop(chatTarget), behavior: "auto" });
    }
  }, 520);

  if (window.location.hash !== askAiHash) {
    window.history.pushState(null, "", askAiHash);
  }

  if (userInput && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.setTimeout(() => userInput.focus({ preventScroll: true }), 560);
  }

  return true;
};

document.addEventListener("click", (event) => {
  const link = getAskAiLink(event.target);

  if (!link) {
    return;
  }

  if (!scrollToAskAi(link)) {
    return;
  }

  event.preventDefault();
});

function showAnswerPreview(card, shouldScroll = true) {
  if (!preview || !previewQuestion || !previewAnswer) {
    return;
  }

  const copy = translations[currentLanguage];
  const questionKey = card.dataset.questionKey;
  const question = copy.questions[questionKey];
  const answer = copy.answers[questionKey];

  if (!questionKey || !question || !answer) {
    return;
  }

  questionCards.forEach((item) => {
    item.classList.remove("is-active");
    item.setAttribute("aria-pressed", "false");
  });

  card.classList.add("is-active");
  card.setAttribute("aria-pressed", "true");

  previewQuestion.textContent = question;
  previewAnswer.textContent = answer;

  if (shouldScroll) {
    preview.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

questionCards.forEach((card, index) => {
  card.setAttribute("aria-pressed", "false");

  card.addEventListener("click", () => {
    showAnswerPreview(card);
  });

  if (index === 0) {
    card.classList.add("is-active");
    card.setAttribute("aria-pressed", "true");
  }
});

if (notifyForm) {
  const emailInput = notifyForm.querySelector("#email");

  emailInput?.addEventListener("input", () => {
    emailInput.setAttribute("aria-invalid", "false");

    if (formStatus) {
      formStatus.textContent = "";
    }
  });

  notifyForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const copy = translations[currentLanguage];
    const formData = new FormData(notifyForm);
    const email = String(formData.get("email") || "").trim();
    const honeypot = String(formData.get("company") || "").trim();

    if (honeypot) {
      return;
    }

    if (!emailInput || !emailInput.checkValidity()) {
      emailInput?.setAttribute("aria-invalid", "true");

      if (formStatus) {
        formStatus.textContent = copy.invalidEmail;
      }

      emailInput?.focus();
      return;
    }

    emailInput.setAttribute("aria-invalid", "false");

    if (formStatus) {
      formStatus.textContent = copy.openingEmail;
    }

    const subject = encodeURIComponent(copy.mailSubject || activeCity.brandName);
    const body = encodeURIComponent(formatMailBody(copy, email));
    const contactEmail = activeCity.contact?.email || '';

    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  });
}

modalButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();

    const modal = document.getElementById(button.dataset.modal);

    if (!modal) {
      return;
    }

    if (typeof modal.showModal === "function") {
      modal.showModal();
      document.body.classList.add("modal-open");
      return;
    }

    modal.setAttribute("open", "");
    document.body.classList.add("modal-open");
  });
});

closeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const modal = button.closest("dialog");

    if (!modal) {
      return;
    }

    if (typeof modal.close === "function") {
      modal.close();
    } else {
      modal.removeAttribute("open");
    }

    document.body.classList.remove("modal-open");
  });
});

document.querySelectorAll("dialog").forEach((modal) => {
  modal.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
  });
});



applyBranding();
setLanguage(getInitialLanguage());

const chatApi = initChat({
  chatBox,
  userInput,
  sendBtn,
  cityConfig: activeCity,
  getCurrentLanguage: () => currentLanguage,
  getCopy: (language = currentLanguage) => translations[language] || translations[appSettings.defaultLanguage]
});

initVoice({
  userInput,
  micBtn,
  getCurrentLanguage: () => currentLanguage,
  getCopy: (language = currentLanguage) => translations[language] || translations[appSettings.defaultLanguage],
  getStoredValue,
  languageStorageKey
});

window.AskTempEngine = {
  activeCity,
  sendMessage: chatApi?.sendMessage,
  setLanguage
};
