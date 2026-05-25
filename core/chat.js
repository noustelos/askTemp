import { APP_CONFIG } from '../config/app-config.js';
import { getMockResponse } from '../shared/message-handler.js';
import { appendMessage } from './renderer.js';

export function initChat(options) {
  const { chatBox, userInput, sendBtn, cityConfig, getCurrentLanguage, getCopy } = options;

  async function sendMessage(text) {
    const cleanText = String(text || '').trim();

    if (!cleanText || !chatBox || !userInput) return;

    const currentLanguage = getCurrentLanguage();
    const copy = getCopy(currentLanguage);

    appendMessage(chatBox, cleanText, 'user-message');
    userInput.value = '';
    userInput.disabled = true;
    if (sendBtn) sendBtn.disabled = true;

    const loadingId = appendMessage(chatBox, copy.thinkingMessage, 'bot-message loading');

    try {
      const data = await getMockResponse(cleanText, cityConfig, {
        language: currentLanguage,
        delayMs: APP_CONFIG.mockResponseDelayMs
      });
      const loadingEl = loadingId ? document.getElementById(loadingId) : null;
      if (loadingEl) loadingEl.remove();

      appendMessage(chatBox, data?.reply || copy.noReplyMessage, 'bot-message');
    } catch (error) {
      console.error('AskTemp chat error:', error);
      const loadingEl = loadingId ? document.getElementById(loadingId) : null;
      if (loadingEl) loadingEl.remove();
      appendMessage(chatBox, copy.disconnectedMessage, 'bot-message error');
    } finally {
      userInput.disabled = false;
      if (sendBtn) sendBtn.disabled = false;
      userInput.focus();
    }
  }

  if (sendBtn && userInput) {
    sendBtn.addEventListener('click', () => {
      sendMessage(userInput.value);
    });

    userInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        sendMessage(userInput.value);
      }
    });
  }

  return { sendMessage };
}
