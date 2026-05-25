export function getActiveCityKey(appConfig) {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('city');
  const fromDataset = document.documentElement.dataset.city;
  return normalizeCityKey(fromUrl || fromDataset || appConfig.defaultCity);
}

export async function loadConfig(cityKey) {
  const normalized = normalizeCityKey(cityKey);
  const module = await import(`../config/${normalized}.config.js`);
  return module.CITY_CONFIG;
}

export function normalizeCityKey(value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
}

export function fillTemplate(value, cityConfig) {
  return String(value || '')
    .replaceAll('{CITY}', cityConfig.cityName)
    .replaceAll('{BRAND}', cityConfig.brandName);
}

export function getSeoForLanguage(cityConfig, language) {
  const seo = cityConfig.seo || {};
  const translations = cityConfig.translations?.[language] || cityConfig.translations?.en || {};

  return {
    title: translations.pageTitle || fillTemplate(seo.title, cityConfig),
    description: translations.metaDescription || fillTemplate(seo.description, cityConfig),
    ogTitle: translations.ogTitle || fillTemplate(seo.ogTitle, cityConfig),
    ogDescription: translations.ogDescription || fillTemplate(seo.ogDescription, cityConfig),
    twitterDescription: translations.twitterDescription || fillTemplate(seo.twitterDescription || seo.description, cityConfig),
    canonicalUrl: seo.canonicalUrl,
    ogImage: seo.ogImage,
    ogImageAlt: fillTemplate(seo.ogImageAlt || cityConfig.brandName, cityConfig),
    areaServed: fillTemplate(seo.areaServed || cityConfig.cityName, cityConfig)
  };
}

export function updateLinkHref(selector, href) {
  const link = document.querySelector(selector);
  if (link && href) {
    link.setAttribute('href', href);
  }
}

export function updateManagedLinks(cityConfig) {
  const contactEmail = cityConfig.contact?.email || '';
  const partnerEmail = cityConfig.contact?.partnerEmail || contactEmail;

  document.querySelectorAll('[data-contact-link]').forEach((link) => {
    link.setAttribute('href', contactEmail ? `mailto:${contactEmail}` : '#');
    link.textContent = contactEmail || link.textContent;
  });

  document.querySelectorAll('[data-partner-link]').forEach((link) => {
    const subject = encodeURIComponent(`${cityConfig.brandName} Partnership`);
    link.setAttribute('href', partnerEmail ? `mailto:${partnerEmail}?subject=${subject}` : '#');
  });

  document.querySelectorAll('[data-instagram-link]').forEach((link) => {
    link.setAttribute('href', cityConfig.contact?.instagramUrl || '#');
  });

  document.querySelectorAll('[data-credit-link]').forEach((link) => {
    link.setAttribute('href', cityConfig.contact?.creditUrl || '#');
    link.textContent = cityConfig.contact?.creditLabel || link.textContent;
  });
}

export function updateStructuredData(cityConfig, seo) {
  const script = document.getElementById('structured-data');
  if (!script) return;

  const url = seo.canonicalUrl || window.location.href;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${url}#website`,
        name: cityConfig.brandName,
        url,
        description: seo.description,
        inLanguage: ['en', 'el'],
        potentialAction: {
          '@type': 'SearchAction',
          target: `${url}#ask-ai`,
          'query-input': 'required name=travel_question'
        }
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${url}#ai-travel-assistant`,
        name: cityConfig.brandName,
        url,
        applicationCategory: 'TravelApplication',
        operatingSystem: 'Web',
        isAccessibleForFree: true,
        description: seo.description,
        areaServed: {
          '@type': 'Place',
          name: seo.areaServed || cityConfig.cityName
        }
      }
    ]
  };

  script.textContent = JSON.stringify(graph);
}
