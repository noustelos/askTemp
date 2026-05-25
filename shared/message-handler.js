const normalize = (value) => String(value || '').trim();

const keywordMap = [
  { key: 'sunset', terms: ['sunset', 'view', 'ηλιοβασ'] },
  { key: 'food', terms: ['food', 'eat', 'restaurant', 'drink', 'φαγη', 'ποτό', 'εστια'] },
  { key: 'beach', terms: ['beach', 'near me', 'place', 'παραλ', 'κοντά'] },
  { key: 'oia', terms: ['bus', 'taxi', 'transfer', 'transport', 'how to get', 'λεωφο', 'ταξ', 'μεταφορ'] },
  { key: 'catamaran', terms: ['boat', 'water', 'cruise', 'catamaran', 'σκάφος', 'καταμαράν'] },
  { key: 'family', terms: ['family', 'kids', 'children', 'οικογέν', 'παιδ'] }
];

export function buildSystemPrompt(cityConfig) {
  return normalize(cityConfig.systemPrompt).replaceAll('{CITY}', cityConfig.cityName);
}

export async function getMockResponse(message, cityConfig, options = {}) {
  const delay = options.delayMs ?? 650;
  const language = options.language || 'en';
  const text = normalize(message).toLowerCase();
  const match = keywordMap.find(({ terms }) => terms.some((term) => text.includes(term)));
  const translations = cityConfig.translations?.[language] || cityConfig.translations?.en || {};
  const answers = translations.answers || cityConfig.mockResponses || {};
  const fallback = language === 'el'
    ? `Αυτή είναι τοπική mock απάντηση για ${cityConfig.cityName}. Το πραγματικό backend μπορεί να συνδεθεί αργότερα χωρίς αλλαγές στο UI.`
    : `This is a local mock reply for ${cityConfig.cityName}. A real backend can be connected later without changing the UI.`;

  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        reply: answers[match?.key] || answers.default || fallback,
        systemPrompt: buildSystemPrompt(cityConfig)
      });
    }, delay);
  });
}
