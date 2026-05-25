(function (window) {
  const sampleReplies = {
    en: {
      sunset: "For a reusable template reply: suggest one iconic option, one calmer option, and remind the traveler to confirm timing locally.",
      beach: "A useful beach answer can compare comfort, access, wind exposure, and the traveler's mood for the day.",
      food: "For food questions, recommend local dishes, ask for budget or area, and avoid pretending to know live availability.",
      transport: "Transport replies should explain the main options, note that schedules change, and suggest confirming before departure.",
      default: "This is a local mock AI reply. Replace `mock/mock-bot.js` with your backend adapter when you are ready to connect live responses."
    },
    el: {
      sunset: "Για απάντηση template: πρότεινε ένα κλασικό σημείο, μία πιο ήρεμη επιλογή και υπενθύμισε επιβεβαίωση της ώρας τοπικά.",
      beach: "Μια χρήσιμη απάντηση για παραλίες συγκρίνει άνεση, πρόσβαση, αέρα και τη διάθεση του ταξιδιώτη.",
      food: "Για φαγητό, πρότεινε τοπικά πιάτα, ρώτησε περιοχή ή budget και μην υποθέτεις live διαθεσιμότητα.",
      transport: "Για μετακινήσεις, εξήγησε τις βασικές επιλογές, σημείωσε ότι τα δρομολόγια αλλάζουν και πρότεινε επιβεβαίωση πριν την αναχώρηση.",
      default: "Αυτή είναι τοπική mock AI απάντηση. Αντικατάστησε το `mock/mock-bot.js` με backend adapter όταν θελήσεις live απαντήσεις."
    }
  };

  const keywordMap = [
    { key: "sunset", terms: ["sunset", "ηλιοβασ"] },
    { key: "beach", terms: ["beach", "παραλ"] },
    { key: "food", terms: ["food", "eat", "restaurant", "φαγη", "εστια"] },
    { key: "transport", terms: ["bus", "taxi", "transfer", "transport", "oia", "λεωφο", "ταξ", "μεταφορ", "οία"] }
  ];

  function pickReply(message, language) {
    const normalizedLanguage = language === "el" ? "el" : "en";
    const normalizedMessage = String(message || "").toLowerCase();
    const match = keywordMap.find(({ terms }) => terms.some((term) => normalizedMessage.includes(term)));

    return sampleReplies[normalizedLanguage][match?.key || "default"];
  }

  function getMockReply(message, options = {}) {
    const delay = window.AskTempConfig?.mockResponseDelayMs ?? 650;
    const language = options.language || "en";

    return new Promise((resolve) => {
      window.setTimeout(() => {
        resolve({
          reply: pickReply(message, language)
        });
      }, delay);
    });
  }

  window.AskTempMockBot = {
    getMockReply
  };
})(window);
