# askTemp

Reusable frontend template for AI travel chat projects.

This repository was refactored from AskSantorini.ai into a backend-agnostic static template. It preserves the existing frontend UI and chat experience while replacing live backend calls with a local mock response layer.

## Project Structure

- `index.html` - page structure, SEO metadata, content sections, chat markup
- `styles.css` / `styles.min.css` - original responsive styling and visual system
- `styles-override.css` - original frontend overrides and interaction styling
- `config/app-config.js` - frontend-only settings, with no API keys or endpoints
- `core/chat-ui.js` - page behavior, translations, navigation, modals, chat wiring
- `core/input-handler.js` - chat input, send behavior, and browser speech input
- `core/message-renderer.js` - local DOM message rendering
- `mock/mock-bot.js` - offline mock AI replies
- `knowledge/` - optional sample destination content for future integrations

## Local Use

Open `index.html` directly in a browser. The chat works offline with mock responses and makes no backend requests.

You can also serve the folder with any static server:

```bash
python3 -m http.server 8787
```

Then visit:

```text
http://localhost:8787
```

## Chat Architecture

Current template flow:

```text
Frontend -> mock/mock-bot.js -> local dummy reply
```

There are no Worker URLs, API keys, Gemini calls, or backend `fetch` calls in the frontend.

To connect a real backend later, replace or wrap `mock/mock-bot.js` with an adapter that returns:

```json
{ "reply": "..." }
```

Keep backend URLs and secrets outside this template unless a specific project intentionally adds them.

## Deployment

This is a static frontend and can be deployed on any static host. No build step is required.
