/* ==========================================================
   Signal — Real-time Form Validator + AI Text Summarizer
   Vanilla JS: regex validation, fetch + async/await,
   POST requests with JSON bodies, loading/error UI states.
   ========================================================== */

/* =========================================================
   PART 1 — REAL-TIME FORM VALIDATION
   ========================================================= */

const PATTERNS = {
  username: /^[a-zA-Z0-9_]{3,20}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  // 8+ chars, at least one lowercase, one uppercase, one digit, one symbol
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
};

const fields = {
  username: { el: document.getElementById("username"), valid: false },
  email: { el: document.getElementById("email"), valid: false },
  password: { el: document.getElementById("password"), valid: false },
  confirm: { el: document.getElementById("confirm"), valid: false }
};

const form = document.getElementById("signupForm");
const submitBtn = document.getElementById("submitBtn");
const strengthBar = document.getElementById("strengthBar");
const formNote = document.getElementById("formNote");

function setFieldState(name, isValid) {
  fields[name].valid = isValid;
  const wrapper = document.querySelector(`.field[data-field="${name}"]`);
  wrapper.dataset.valid = isValid ? "true" : "false";
}

function clearFieldState(name) {
  fields[name].valid = false;
  const wrapper = document.querySelector(`.field[data-field="${name}"]`);
  delete wrapper.dataset.valid;
}

function validateUsername() {
  const value = fields.username.el.value.trim();
  if (value === "") return clearFieldState("username");
  setFieldState("username", PATTERNS.username.test(value));
}

function validateEmail() {
  const value = fields.email.el.value.trim();
  if (value === "") return clearFieldState("email");
  setFieldState("email", PATTERNS.email.test(value));
}

function passwordStrengthScore(value) {
  let score = 0;
  if (value.length >= 8) score++;
  if (/[a-z]/.test(value)) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return score; // 0–5
}

function validatePassword() {
  const value = fields.password.el.value;

  const score = passwordStrengthScore(value);
  const pct = (score / 5) * 100;
  strengthBar.style.width = `${pct}%`;
  strengthBar.style.background =
    score <= 2 ? "var(--danger)" : score <= 4 ? "var(--warn)" : "var(--accent)";

  if (value === "") {
    clearFieldState("password");
  } else {
    setFieldState("password", PATTERNS.password.test(value));
  }
  validateConfirm(); // confirm depends on password
}

function validateConfirm() {
  const value = fields.confirm.el.value;
  if (value === "") return clearFieldState("confirm");
  setFieldState("confirm", value === fields.password.el.value && value.length > 0);
}

function updateSubmitState() {
  const allValid = Object.values(fields).every((f) => f.valid);
  submitBtn.disabled = !allValid;
}

fields.username.el.addEventListener("input", () => { validateUsername(); updateSubmitState(); });
fields.email.el.addEventListener("input", () => { validateEmail(); updateSubmitState(); });
fields.password.el.addEventListener("input", () => { validatePassword(); updateSubmitState(); });
fields.confirm.el.addEventListener("input", () => { validateConfirm(); updateSubmitState(); });

// also validate on blur, in case a field is left empty/untouched
["username", "email", "password", "confirm"].forEach((name) => {
  fields[name].el.addEventListener("blur", updateSubmitState);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const allValid = Object.values(fields).every((f) => f.valid);
  if (!allValid) return;

  formNote.textContent = "Looks good client-side — a real backend still has to re-check and persist this.";
  formNote.style.color = "var(--accent)";
  submitBtn.textContent = "Account details valid ✓";
  submitBtn.disabled = true;
});

/* =========================================================
   PART 2 — AI TEXT SUMMARIZER
   ========================================================= */

const settingsToggle = document.getElementById("settingsToggle");
const settingsToggleLabel = document.getElementById("settingsToggleLabel");
const settingsPanel = document.getElementById("settingsPanel");
const providerSelect = document.getElementById("providerSelect");
const apiKeyRow = document.getElementById("apiKeyRow");
const apiKeyInput = document.getElementById("apiKey");
const modelRow = document.getElementById("modelRow");
const modelInput = document.getElementById("modelInput");
const rememberRow = document.getElementById("rememberRow");
const rememberKeyBox = document.getElementById("rememberKey");
const settingsWarning = document.getElementById("settingsWarning");

const sourceText = document.getElementById("sourceText");
const charCount = document.getElementById("charCount");
const summarizeBtn = document.getElementById("summarizeBtn");
const summarizeLabel = document.getElementById("summarizeLabel");
const summarizeSpinner = document.getElementById("summarizeSpinner");
const summaryError = document.getElementById("summaryError");
const summaryResult = document.getElementById("summaryResult");
const summaryText = document.getElementById("summaryText");

const KEY_STORAGE = "signal-api-key-v1";

const DEFAULT_MODELS = {
  openai: "gpt-4o-mini",
  gemini: "gemini-1.5-flash"
};

// ---- settings panel open/close ----
settingsToggle.addEventListener("click", () => {
  const isOpen = settingsPanel.hidden === false;
  settingsPanel.hidden = isOpen;
  settingsToggle.setAttribute("aria-expanded", String(!isOpen));
});

providerSelect.addEventListener("change", () => {
  const provider = providerSelect.value;
  const needsKey = provider !== "demo";

  apiKeyRow.hidden = !needsKey;
  modelRow.hidden = !needsKey;
  rememberRow.hidden = !needsKey;
  settingsWarning.hidden = !needsKey;

  if (needsKey && !modelInput.value) {
    modelInput.value = DEFAULT_MODELS[provider] || "";
  }

  settingsToggleLabel.textContent =
    provider === "demo" ? "Mode: Offline demo" : `Mode: ${provider === "openai" ? "OpenAI" : "Gemini"} (live)`;
});

// restore a remembered key, if the user opted in previously
(function restoreKey() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_STORAGE) || "null");
    if (saved && saved.provider && saved.key) {
      providerSelect.value = saved.provider;
      providerSelect.dispatchEvent(new Event("change"));
      apiKeyInput.value = saved.key;
      modelInput.value = saved.model || DEFAULT_MODELS[saved.provider] || "";
      rememberKeyBox.checked = true;
    }
  } catch (err) {
    console.warn("Could not restore saved key:", err);
  }
})();

rememberKeyBox?.addEventListener("change", () => {
  if (!rememberKeyBox.checked) localStorage.removeItem(KEY_STORAGE);
});

// ---- character count ----
sourceText.addEventListener("input", () => {
  charCount.textContent = `${sourceText.value.length} characters`;
});

// ---- offline extractive summarizer (no API needed) ----
// Scores sentences by frequency of their significant words, picks the
// top N highest-scoring sentences, and returns them in original order.
function extractiveSummary(text, maxSentences = 3) {
  const sentences = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 0);

  if (sentences.length <= maxSentences) return sentences.join(" ");

  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "is", "are", "was", "were", "be",
    "to", "of", "in", "on", "for", "with", "as", "at", "by", "this", "that",
    "it", "its", "from", "which", "into", "such", "can", "will", "not"
  ]);

  const wordFreq = {};
  sentences.forEach((sentence) => {
    sentence
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .forEach((word) => {
        if (word.length < 3 || stopWords.has(word)) return;
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      });
  });

  const scored = sentences.map((sentence, index) => {
    const words = sentence.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
    const score = words.reduce((sum, w) => sum + (wordFreq[w] || 0), 0) / (words.length || 1);
    return { sentence, index, score };
  });

  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index);

  return top.map((s) => s.sentence).join(" ");
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---- live API calls ----
async function summarizeWithOpenAI(text, apiKey, model) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || DEFAULT_MODELS.openai,
      messages: [
        { role: "system", content: "Summarize the user's text in 2-3 concise sentences." },
        { role: "user", content: text }
      ],
      max_tokens: 200
    })
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "(No summary returned.)";
}

async function summarizeWithGemini(text, apiKey, model) {
  const modelName = model || DEFAULT_MODELS.gemini;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        { parts: [{ text: `Summarize the following text in 2-3 concise sentences:\n\n${text}` }] }
      ]
    })
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "(No summary returned.)";
}

async function buildApiError(response) {
  let detail = "";
  try {
    const body = await response.json();
    detail = body.error?.message || "";
  } catch (_) { /* response wasn't JSON, ignore */ }

  if (response.status === 401) return new Error("That API key was rejected. Double-check it and try again.");
  if (response.status === 429) return new Error("Rate limit hit on the API — wait a moment and try again.");
  return new Error(detail || `The API returned an error (status ${response.status}).`);
}

// ---- main summarize handler ----
summarizeBtn.addEventListener("click", async () => {
  const text = sourceText.value.trim();
  summaryError.hidden = true;
  summaryResult.hidden = true;

  if (text.length < 20) {
    summaryError.textContent = "Add a bit more text — at least a few sentences — for a meaningful summary.";
    summaryError.hidden = false;
    return;
  }

  const provider = providerSelect.value;
  const apiKey = apiKeyInput.value.trim();
  const model = modelInput.value.trim();

  if (provider !== "demo" && !apiKey) {
    summaryError.textContent = "Add an API key in settings, or switch to Offline demo mode.";
    summaryError.hidden = false;
    return;
  }

  // remember key locally, only if the user opted in
  if (provider !== "demo" && rememberKeyBox.checked) {
    localStorage.setItem(KEY_STORAGE, JSON.stringify({ provider, key: apiKey, model }));
  }

  setLoading(true);
  try {
    let result;
    if (provider === "openai") {
      result = await summarizeWithOpenAI(text, apiKey, model);
    } else if (provider === "gemini") {
      result = await summarizeWithGemini(text, apiKey, model);
    } else {
      await wait(500); // small delay so the loading state is visible for the demo path too
      result = extractiveSummary(text, 3);
    }
    summaryText.textContent = result;
    summaryResult.hidden = false;
  } catch (err) {
    console.error("Summarize failed:", err);
    summaryError.textContent =
      err instanceof TypeError
        ? "Network request failed — check your connection and try again."
        : err.message || "Something went wrong generating the summary.";
    summaryError.hidden = false;
  } finally {
    setLoading(false);
  }
});

function setLoading(isLoading) {
  summarizeBtn.disabled = isLoading;
  summarizeSpinner.hidden = !isLoading;
  summarizeLabel.textContent = isLoading ? "Summarizing…" : "Summarize";
}
