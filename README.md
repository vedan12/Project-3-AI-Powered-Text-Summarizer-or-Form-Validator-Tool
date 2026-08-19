# Signal — AI-Powered Text Summarizer & Real-Time Form Validator

Two tools in one page: a signup form that validates itself as you type using
regex, and a text summarizer that calls a real AI API (or runs fully offline).

## Files

- `index.html` — page structure (validator panel + summarizer panel)
- `style.css` — design system as CSS variables
- `script.js` — regex validation, async `fetch`/POST calls, loading & error states

## Run it

Open `index.html` in a browser — no build step, no server required. The
summarizer runs in **Offline demo** mode by default, so it works immediately
with no API key.

To try a real AI model:

1. Click the "Mode: Offline demo" bar to expand settings.
2. Choose **OpenAI** or **Gemini**.
3. Paste your own API key (get one from platform.openai.com or
   aistudio.google.com — this project never ships a key of its own).
4. Optionally check "Remember this key in this browser" to save it to
   `localStorage` for next time.

**Security note (also shown in the UI):** calling an AI API directly from
client-side JavaScript exposes your key to anyone who opens dev tools. That's
fine for a personal demo like this one, but a real product should proxy the
request through a backend so the key never reaches the browser.

## What it demonstrates

- **Regex-driven validation** — username, email, password strength, and
  confirm-password checks, all live on `input`/`blur`, no page reload
- **A visible field-status system** — a small status dot + border color per
  field, driven entirely by validation state
- **`fetch()` + `async/await` with `POST`** — JSON bodies and `Authorization`
  headers built per-provider (OpenAI vs. Gemini use different request shapes)
- **Loading and error UI states** — button disables and shows a spinner while
  a request is in flight; `try/catch` distinguishes network failures, invalid
  keys (401), and rate limits (429) with different messages
- **A working fallback** — an offline extractive summarizer (word-frequency
  sentence scoring) so the feature is demoable without any external service

## Interview pitch (short version)

"I built a tool that combines real-time regex-based form validation with an
AI summarization feature. Field validity is checked live against regex
patterns with immediate visual feedback. For the AI piece, I integrated
OpenAI's and Gemini's REST APIs with `fetch`/`async`/`await`, handling POST
requests, JSON payloads, auth headers, loading states, and error handling for
network failures and rate limits — plus an offline fallback so the demo
doesn't depend on a live API key."
