# askTemp

Config-driven frontend engine for AI travel chat products.

The core code is destination-agnostic. City behavior lives in config modules only, so a new travel assistant can be launched by adding one config file and choosing it with `?city=city-key` or `APP_CONFIG.defaultCity`.

## Structure

- `core/ui.js` - page behavior, SEO application, navigation, CTA wiring
- `core/chat.js` - chat input and send flow
- `core/voice.js` - browser speech input
- `core/renderer.js` - message rendering
- `shared/system-engine.js` - config loading, SEO/schema/link helpers
- `shared/message-handler.js` - config-driven mock response handling
- `config/*.config.js` - city configs for brand, SEO, UI text, prompts, CTA prefills and mock replies

## City Configs

Each city config exports:

```js
export const CITY_CONFIG = {
  cityName: "Example",
  brandName: "AskExample.ai",
  seo: {
    title: "",
    description: "",
    ogTitle: "",
    ogDescription: ""
  },
  systemPrompt: `
    You are an AI travel assistant for {CITY}.
    Answer only within context of {CITY}.
  `,
  ui: {
    primaryColor: "",
    accentColor: "",
    heroTitle: "",
    placeholderText: ""
  }
};
```

Included configs:

- `config/santorini.config.js`
- `config/paros.config.js`
- `config/london.config.js`
- `config/sydney.config.js`

## Run

Use a static server:

```bash
python3 -m http.server 8787
```

Then open:

```text
http://localhost:8787/?city=santorini
http://localhost:8787/?city=paros
http://localhost:8787/?city=london
http://localhost:8787/?city=sydney
```

## Backend

No backend is required. The current chat flow is:

```text
Frontend -> shared/message-handler.js -> config-driven mock reply
```

There are no Worker URLs, API keys, model-provider calls, or backend `fetch` calls in the frontend.
