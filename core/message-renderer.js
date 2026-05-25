(function (window) {
  function appendMessage(chatBox, text, className) {
    if (!chatBox) {
      return null;
    }

    const msgDiv = document.createElement("div");
    const id = "msg-" + Date.now() + "-" + Math.random().toString(36).slice(2);

    msgDiv.id = id;
    msgDiv.className = className;
    msgDiv.innerText = text;

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    return id;
  }

  window.AskTempMessageRenderer = {
    appendMessage
  };
})(window);
