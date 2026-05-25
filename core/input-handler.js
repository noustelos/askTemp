(function (window) {
  function init(options) {
    const {
      chatBox,
      userInput,
      sendBtn,
      micBtn,
      getCurrentLanguage,
      getCopy,
      getStoredValue,
      languageStorageKey
    } = options;
    const renderer = window.AskTempMessageRenderer;
    const mockBot = window.AskTempMockBot;

    if (!renderer || !mockBot) {
      return;
    }

    const appendMessage = (text, className) => renderer.appendMessage(chatBox, text, className);

    async function sendMessage(text) {
      const cleanText = String(text || "").trim();

      if (!cleanText) return;
      if (!chatBox || !userInput) return;

      const currentLanguage = getCurrentLanguage();
      const copy = getCopy(currentLanguage);

      appendMessage(cleanText, "user-message");
      userInput.value = "";
      userInput.disabled = true;
      if (sendBtn) sendBtn.disabled = true;

      const loadingId = appendMessage(copy.thinkingMessage, "bot-message loading");

      try {
        const data = await mockBot.getMockReply(cleanText, { language: currentLanguage });
        const loadingEl = loadingId ? document.getElementById(loadingId) : null;
        if (loadingEl) loadingEl.remove();

        appendMessage(data?.reply || copy.noReplyMessage, "bot-message");
      } catch (error) {
        console.error("AskTemp mock chat error:", error);

        const loadingEl = loadingId ? document.getElementById(loadingId) : null;
        if (loadingEl) loadingEl.remove();

        appendMessage(copy.disconnectedMessage, "bot-message error");
      } finally {
        userInput.disabled = false;
        if (sendBtn) sendBtn.disabled = false;
        userInput.focus();
      }
    }

    if (sendBtn && userInput) {
      sendBtn.addEventListener("click", () => {
        sendMessage(userInput.value);
      });

      userInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          sendMessage(userInput.value);
        }
      });
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (micBtn && userInput && SpeechRecognition) {
      const micStatus = document.getElementById("mic-status");
      const STATE = { idle: 0, listening: 1, processing: 2 };
      let state = STATE.idle;
      let recognition = null;
      let autoRestartTimeout = null;
      let lastStableTranscript = "";

      function setMicStatus(stateValue) {
        if (!micStatus) return;

        const copy = getCopy(getCurrentLanguage());
        let txt = "";

        if (stateValue === STATE.listening) txt = copy.listeningAria || "Listening...";
        else if (stateValue === STATE.processing) txt = "Processing...";
        else txt = "Ready";

        micStatus.textContent = txt;
        micStatus.className = "mic-status mic-status-" + (stateValue === STATE.listening ? "listening" : stateValue === STATE.processing ? "processing" : "ready");
      }

      function getCurrentSpeechLanguage() {
        const htmlLang = document.documentElement.lang || "en";
        const savedLang =
          getStoredValue(languageStorageKey) ||
          getStoredValue("askSantoriniLang") ||
          getStoredValue("language") ||
          "";
        const currentLang = (htmlLang || savedLang || "en").toLowerCase();
        if (currentLang.startsWith("el")) return "el-GR";
        return "en-US";
      }

      function setState(newState) {
        state = newState;
      }

      function resetMicButton() {
        setMicStatus(STATE.idle);
        const copy = getCopy(getCurrentLanguage());
        micBtn.classList.remove("recording");
        micBtn.setAttribute("aria-label", copy.micAria);
        micBtn.textContent = "🎤";
      }

      function setMicListening() {
        const copy = getCopy(getCurrentLanguage());
        setMicStatus(STATE.listening);
        micBtn.classList.add("recording");
        micBtn.setAttribute("aria-label", copy.listeningAria);
        micBtn.textContent = "■";
      }

      function stopRecognition() {
        if (autoRestartTimeout) {
          window.clearTimeout(autoRestartTimeout);
          autoRestartTimeout = null;
        }

        if (recognition) {
          try { recognition.stop(); } catch {}
        }
      }

      function startRecognition() {
        let recognitionHadResult = false;

        if (recognition) {
          recognition.onend = null;
          recognition.onerror = null;
          recognition.onresult = null;
          recognition.onaudioend = null;
          recognition.onnomatch = null;
          try { recognition.stop(); } catch {}
        }

        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.lang = getCurrentSpeechLanguage();

        let finalTranscript = "";

        recognition.onstart = () => {
          setState(STATE.listening);
          setMicListening();
          lastStableTranscript = userInput.value;
        };

        recognition.onresult = (event) => {
          recognitionHadResult = true;
          let interim = "";
          finalTranscript = "";

          for (let i = 0; i < event.results.length; ++i) {
            const res = event.results[i];
            if (res.isFinal) {
              finalTranscript += res[0].transcript;
            } else {
              interim += res[0].transcript;
            }
          }

          userInput.value = (finalTranscript + interim).trim();

          if (userInput.value.trim()) {
            lastStableTranscript = userInput.value;
          }
        };

        recognition.onend = () => {
          setState(STATE.processing);
          setMicStatus(STATE.processing);
          resetMicButton();

          const isGreek = recognition && recognition.lang && recognition.lang.startsWith("el");
          if (!recognitionHadResult && isGreek) {
            userInput.value = lastStableTranscript;
          } else if (userInput.value.trim()) {
            lastStableTranscript = userInput.value;
          }

          if (state !== STATE.idle) {
            autoRestartTimeout = window.setTimeout(() => {
              if (state !== STATE.idle) startRecognition();
            }, 350);
          }
        };

        recognition.onerror = () => {
          setState(STATE.processing);
          setMicStatus(STATE.processing);
          resetMicButton();

          const isGreek = recognition && recognition.lang && recognition.lang.startsWith("el");
          if (isGreek && userInput.value.trim() === "") {
            userInput.value = lastStableTranscript;
          }

          if (state !== STATE.idle) {
            autoRestartTimeout = window.setTimeout(() => {
              if (state !== STATE.idle) startRecognition();
            }, 350);
          }
        };

        recognition.onspeechend = () => {
          setState(STATE.processing);
          setMicStatus(STATE.processing);
          stopRecognition();
          resetMicButton();

          if (userInput.value.trim()) {
            lastStableTranscript = userInput.value;
          }
        };
      }

      micBtn.addEventListener("click", () => {
        if (state === STATE.idle) {
          setState(STATE.listening);
          setMicListening();
          setMicStatus(STATE.listening);
          startRecognition();
        } else {
          setState(STATE.idle);
          setMicStatus(STATE.idle);
          stopRecognition();
          resetMicButton();

          if (userInput.value.trim()) {
            lastStableTranscript = userInput.value;
          }
        }
      });

      userInput.addEventListener("input", () => {
        if (state !== STATE.idle) {
          setState(STATE.idle);
          setMicStatus(STATE.idle);
          stopRecognition();
          resetMicButton();
        }
      });

      window.addEventListener("beforeunload", () => {
        stopRecognition();
      });
    } else if (micBtn) {
      micBtn.style.display = "none";
    }
  }

  window.AskTempInputHandler = {
    init
  };
})(window);
