import { useState } from "react";

const OBJECTIVES = ["Engagement", "Promotion", "Awareness", "Product Launch", "Community Building"];
const INDUSTRIES = ["Fashion & Apparel", "Food & Beverage", "Technology", "Fitness & Wellness", "Beauty & Skincare", "Finance & Fintech", "Travel & Hospitality", "Gaming", "Education", "Retail / E-commerce", "Other"];

const SAMPLE_BRANDS = [
  { name: "Zomato", industry: "Food & Beverage", objective: "Engagement", description: "India's leading food delivery platform known for its savage, relatable, and meme-driven social presence. Delivers food from thousands of restaurants." },
  { name: "Nike", industry: "Fitness & Wellness", objective: "Awareness", description: "Global sportswear giant. Sells shoes, apparel, and equipment. Known for bold, motivational messaging and celebrating athletes." },
];

export default function App() {
  const [step, setStep] = useState("form"); // form | loading | result
  const [form, setForm] = useState({ name: "", industry: "", objective: "", description: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loadingMsg, setLoadingMsg] = useState("");

  const fill = (brand) => setForm(brand);

  const generate = async () => {
    if (!form.objective || !form.description.trim()) {
      setError("Please fill in at least Campaign Objective and Brand Description.");
      return;
    }
    setError("");
    setStep("loading");

    const messages = [
      { role: "user", content: buildPrompt(form) }
    ];

    const loadingMessages = [
      "Analysing brand voice...",
      "Inferring tone and personality...",
      "Crafting tweet styles...",
      "Generating 10 on-brand tweets...",
      "Polishing content...",
    ];
    let i = 0;
    setLoadingMsg(loadingMessages[0]);
    const ticker = setInterval(() => {
      i = (i + 1) % loadingMessages.length;
      setLoadingMsg(loadingMessages[i]);
    }, 1800);

    try {
      const PROXY = "https://corsproxy.io/?url=https://api.anthropic.com/v1/messages";
      const API_KEY = process.env.REACT_APP_ANTHROPIC_KEY || "";
      const res = await fetch(PROXY, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 1000,
          messages,
        }),
      });
      clearInterval(ticker);
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("\n") || "";
      const parsed = parseOutput(text);
      setResult({ ...parsed, brand: form });
      setStep("result");
    } catch (e) {
      clearInterval(ticker);
      setError("Something went wrong. Please try again.");
      setStep("form");
    }
  };

  const reset = () => { setStep("form"); setResult(null); setForm({ name: "", industry: "", objective: "", description: "" }); };

  return (
    <div style={styles.root}>
      {/* BG noise overlay */}
      <div style={styles.bgNoise} />

      <header style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>✦</span>
          <span style={styles.logoText}>TweetForge</span>
        </div>
        <p style={styles.tagline}>AI-powered brand voice & tweet generation</p>
      </header>

      <main style={styles.main}>
        {step === "form" && <FormStep form={form} setForm={setForm} fill={fill} generate={generate} error={error} />}
        {step === "loading" && <LoadingStep msg={loadingMsg} brand={form.name} />}
        {step === "result" && result && <ResultStep result={result} reset={reset} />}
      </main>

      <footer style={styles.footer}>
        Built for assignment · Powered by Claude AI
      </footer>
    </div>
  );
}

function FormStep({ form, setForm, fill, generate, error }) {
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <h2 style={styles.cardTitle}>Brand Input Form</h2>
        <p style={styles.cardSub}>Fill in your brand details — the more you share, the better the tweets.</p>
      </div>

      <div style={styles.sampleRow}>
        <span style={styles.sampleLabel}>Try a sample:</span>
        {SAMPLE_BRANDS.map(b => (
          <button key={b.name} style={styles.sampleBtn} onClick={() => fill(b)}>{b.name}</button>
        ))}
      </div>

      <div style={styles.divider} />

      <div style={styles.fieldGrid}>
        <Field label="Brand Name" optional>
          <input style={styles.input} placeholder="e.g. Nike, Zomato, Notion…" value={form.name} onChange={set("name")} />
        </Field>

        <Field label="Industry / Category" optional>
          <select style={styles.input} value={form.industry} onChange={set("industry")}>
            <option value="">Select industry</option>
            {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
          </select>
        </Field>

        <Field label="Campaign Objective" required>
          <div style={styles.pillRow}>
            {OBJECTIVES.map(o => (
              <button
                key={o}
                style={{ ...styles.pill, ...(form.objective === o ? styles.pillActive : {}) }}
                onClick={() => setForm(f => ({ ...f, objective: o }))}
              >{o}</button>
            ))}
          </div>
        </Field>

        <Field label="Brand / Product Description" required>
          <textarea
            style={{ ...styles.input, height: 100, resize: "vertical" }}
            placeholder="Tell us about the brand: what it sells, its vibe, who it speaks to…"
            value={form.description}
            onChange={set("description")}
          />
        </Field>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      <button style={styles.generateBtn} onClick={generate}>
        <span>Generate Tweets</span>
        <span style={{ fontSize: 18 }}>→</span>
      </button>
    </div>
  );
}

function Field({ label, children, required, optional }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>
        {label}
        {required && <span style={styles.req}> *</span>}
        {optional && <span style={styles.opt}> (optional)</span>}
      </label>
      {children}
    </div>
  );
}

function LoadingStep({ msg, brand }) {
  return (
    <div style={{ ...styles.card, textAlign: "center", padding: "60px 40px" }}>
      <div style={styles.spinner} />
      <p style={styles.loadingBrand}>{brand || "Your brand"}</p>
      <p style={styles.loadingMsg}>{msg}</p>
      <div style={styles.dots}>
        {[0,1,2].map(i => <span key={i} style={{ ...styles.dot, animationDelay: `${i * 0.3}s` }} />)}
      </div>
    </div>
  );
}

function ResultStep({ result, reset }) {
  const [copied, setCopied] = useState(null);

  const copyTweet = (t, i) => {
    navigator.clipboard?.writeText(t);
    setCopied(i);
    setTimeout(() => setCopied(null), 1800);
  };

  const styleTags = {
    "Engaging / Conversational": { bg: "#e8f4fd", color: "#1a6fa8" },
    "Promotional": { bg: "#fde8f0", color: "#a81a55" },
    "Witty / Meme-style": { bg: "#fdf5e8", color: "#a87c1a" },
    "Informative / Value-driven": { bg: "#e8fdf0", color: "#1aa855" },
  };

  return (
    <div style={styles.resultWrap}>
      {/* Brand Voice Summary */}
      <div style={styles.card}>
        <div style={styles.resultHeader}>
          <div>
            <h2 style={styles.cardTitle}>
              {result.brand.name ? `${result.brand.name} — ` : ""}Brand Voice Summary
            </h2>
            <p style={styles.cardSub}>{result.brand.industry} · {result.brand.objective}</p>
          </div>
          <button style={styles.resetBtn} onClick={reset}>← New Brand</button>
        </div>

        <div style={styles.voiceGrid}>
          {result.voice.map((v, i) => (
            <div key={i} style={styles.voiceItem}>
              <span style={styles.voiceDot}>◆</span>
              <span style={styles.voiceText}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tweets */}
      <div style={styles.card}>
        <h2 style={{ ...styles.cardTitle, marginBottom: 4 }}>10 Generated Tweets</h2>
        <p style={styles.cardSub}>Click any tweet to copy it to clipboard.</p>

        <div style={styles.tweetList}>
          {result.tweets.map((t, i) => {
            const tag = t.style || "Engaging / Conversational";
            const tagStyle = styleTags[tag] || styleTags["Engaging / Conversational"];
            return (
              <div key={i} style={styles.tweetCard} onClick={() => copyTweet(t.text, i)}>
                <div style={styles.tweetTop}>
                  <span style={{ ...styles.tweetTag, background: tagStyle.bg, color: tagStyle.color }}>{tag}</span>
                  <span style={styles.tweetNum}>#{i + 1}</span>
                </div>
                <p style={styles.tweetText}>{t.text}</p>
                <div style={styles.tweetBottom}>
                  <span style={styles.charCount}>{t.text.length}/280 chars</span>
                  <span style={styles.copyHint}>{copied === i ? "✓ Copied!" : "Click to copy"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// --- Prompt builder ---
function buildPrompt(form) {
  return `You are a social media strategist and brand voice expert.

Brand Details:
- Brand Name: ${form.name || "Not specified"}
- Industry: ${form.industry || "Not specified"}
- Campaign Objective: ${form.objective}
- Description: ${form.description}

Your task is to:

STEP 1 — Brand Voice Analysis
Identify the brand voice. Output EXACTLY 4 bullet points (no more, no less) labelled as VOICE_BULLETS. Each bullet should be a short, crisp insight about the brand's tone, audience, personality, or content themes.

Format:
VOICE_BULLETS
• [bullet 1]
• [bullet 2]
• [bullet 3]
• [bullet 4]

STEP 2 — Tweet Generation
Generate exactly 10 tweets that match the brand's tone. Use a mix of styles across the tweets:
- Engaging / Conversational
- Promotional
- Witty / Meme-style
- Informative / Value-driven

For each tweet, output it in this exact format:
TWEET_START
STYLE: [one of: Engaging / Conversational | Promotional | Witty / Meme-style | Informative / Value-driven]
TEXT: [the tweet text, under 280 characters, with emojis and hashtags where appropriate]
TWEET_END

Rules:
- Keep every tweet under 280 characters
- Vary structure and opening lines — no two tweets should feel the same
- Use emojis and hashtags naturally, not forcibly
- Make tweets feel authentic to the brand, not generic

Output only the structured format above. No extra commentary.`;
}

// --- Output parser ---
function parseOutput(text) {
  // Parse voice bullets
  const voiceMatch = text.match(/VOICE_BULLETS\s*([\s\S]*?)(?=TWEET_START|$)/);
  const voiceRaw = voiceMatch ? voiceMatch[1] : "";
  const voice = voiceRaw
    .split("\n")
    .map(l => l.replace(/^[•\-\*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 4);

  // Parse tweets
  const tweetBlocks = [...text.matchAll(/TWEET_START([\s\S]*?)TWEET_END/g)];
  const tweets = tweetBlocks.map(m => {
    const block = m[1];
    const styleMatch = block.match(/STYLE:\s*(.+)/);
    const textMatch = block.match(/TEXT:\s*([\s\S]+?)(?=\n[A-Z_]+:|$)/);
    return {
      style: styleMatch ? styleMatch[1].trim() : "Engaging / Conversational",
      text: textMatch ? textMatch[1].trim() : block.trim(),
    };
  }).filter(t => t.text.length > 0).slice(0, 10);

  return { voice, tweets };
}

// --- Styles ---
const styles = {
  root: {
    minHeight: "100vh",
    background: "#0a0a0f",
    fontFamily: "'Georgia', 'Times New Roman', serif",
    color: "#f0ede8",
    position: "relative",
    overflowX: "hidden",
  },
  bgNoise: {
    position: "fixed",
    inset: 0,
    background: "radial-gradient(ellipse at 20% 50%, rgba(255,180,0,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(255,80,120,0.05) 0%, transparent 50%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  header: {
    textAlign: "center",
    padding: "52px 24px 32px",
    position: "relative",
    zIndex: 1,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 10,
  },
  logoIcon: {
    fontSize: 28,
    color: "#f5c842",
    lineHeight: 1,
  },
  logoText: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: "-0.5px",
    color: "#fff",
    fontFamily: "'Georgia', serif",
  },
  tagline: {
    fontSize: 14,
    color: "#888",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    margin: 0,
  },
  main: {
    maxWidth: 720,
    margin: "0 auto",
    padding: "0 20px 60px",
    position: "relative",
    zIndex: 1,
  },
  card: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 16,
    padding: "36px 40px",
    marginBottom: 20,
    backdropFilter: "blur(8px)",
  },
  cardHeader: { marginBottom: 28 },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    margin: "0 0 6px",
    letterSpacing: "-0.3px",
  },
  cardSub: { fontSize: 14, color: "#888", margin: 0 },
  sampleRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    flexWrap: "wrap",
  },
  sampleLabel: { fontSize: 13, color: "#666" },
  sampleBtn: {
    background: "rgba(245,200,66,0.1)",
    border: "1px solid rgba(245,200,66,0.3)",
    color: "#f5c842",
    borderRadius: 20,
    padding: "5px 14px",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "all 0.15s",
  },
  divider: {
    height: 1,
    background: "rgba(255,255,255,0.07)",
    marginBottom: 24,
  },
  fieldGrid: { display: "flex", flexDirection: "column", gap: 22 },
  field: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 13, fontWeight: "600", color: "#ccc", letterSpacing: "0.03em" },
  req: { color: "#f5c842" },
  opt: { color: "#555", fontWeight: "400" },
  input: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10,
    padding: "12px 14px",
    fontSize: 14,
    color: "#f0ede8",
    fontFamily: "inherit",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  pillRow: { display: "flex", gap: 8, flexWrap: "wrap" },
  pill: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 20,
    padding: "8px 18px",
    fontSize: 13,
    color: "#aaa",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "all 0.15s",
  },
  pillActive: {
    background: "rgba(245,200,66,0.15)",
    border: "1px solid rgba(245,200,66,0.5)",
    color: "#f5c842",
  },
  error: {
    color: "#ff6b6b",
    fontSize: 13,
    margin: "16px 0 0",
    padding: "10px 14px",
    background: "rgba(255,107,107,0.1)",
    borderRadius: 8,
    border: "1px solid rgba(255,107,107,0.2)",
  },
  generateBtn: {
    marginTop: 28,
    width: "100%",
    padding: "16px",
    background: "linear-gradient(135deg, #f5c842, #ff6b35)",
    border: "none",
    borderRadius: 12,
    color: "#000",
    fontSize: 16,
    fontWeight: "700",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    letterSpacing: "0.02em",
    transition: "opacity 0.2s",
  },
  // Loading
  spinner: {
    width: 48,
    height: 48,
    border: "3px solid rgba(245,200,66,0.2)",
    borderTop: "3px solid #f5c842",
    borderRadius: "50%",
    margin: "0 auto 28px",
    animation: "spin 1s linear infinite",
  },
  loadingBrand: { fontSize: 20, fontWeight: "700", color: "#fff", margin: "0 0 8px" },
  loadingMsg: { fontSize: 14, color: "#888", margin: "0 0 24px" },
  dots: { display: "flex", justifyContent: "center", gap: 8 },
  dot: {
    width: 8,
    height: 8,
    background: "#f5c842",
    borderRadius: "50%",
    animation: "pulse 0.9s ease-in-out infinite alternate",
    display: "inline-block",
  },
  // Result
  resultWrap: {},
  resultHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    gap: 16,
  },
  resetBtn: {
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#aaa",
    borderRadius: 8,
    padding: "8px 16px",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "inherit",
    whiteSpace: "nowrap",
  },
  voiceGrid: { display: "flex", flexDirection: "column", gap: 14 },
  voiceItem: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    padding: "14px 18px",
    background: "rgba(245,200,66,0.05)",
    borderRadius: 10,
    border: "1px solid rgba(245,200,66,0.12)",
  },
  voiceDot: { color: "#f5c842", fontSize: 10, marginTop: 4, flexShrink: 0 },
  voiceText: { fontSize: 14, color: "#ddd", lineHeight: 1.6 },
  tweetList: { display: "flex", flexDirection: "column", gap: 12, marginTop: 20 },
  tweetCard: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: "18px 20px",
    cursor: "pointer",
    transition: "all 0.15s",
  },
  tweetTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  tweetTag: {
    fontSize: 11,
    fontWeight: "700",
    borderRadius: 20,
    padding: "3px 10px",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  tweetNum: { fontSize: 13, color: "#444" },
  tweetText: { fontSize: 15, color: "#eee", lineHeight: 1.65, margin: "0 0 12px", fontFamily: "'Georgia', serif" },
  tweetBottom: { display: "flex", justifyContent: "space-between" },
  charCount: { fontSize: 12, color: "#555" },
  copyHint: { fontSize: 12, color: "#666" },
  footer: {
    textAlign: "center",
    padding: "24px",
    fontSize: 12,
    color: "#444",
    position: "relative",
    zIndex: 1,
  },
};

// inject keyframe animations
const styleTag = document.createElement("style");
styleTag.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse { from { opacity: 0.3; transform: scale(0.8); } to { opacity: 1; transform: scale(1.2); } }
  select option { background: #1a1a2e; color: #f0ede8; }
`;
document.head.appendChild(styleTag);
