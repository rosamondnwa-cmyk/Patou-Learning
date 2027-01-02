// Vercel serverless function for Ask Patou.
// Set GEMINI_API_KEY in Vercel Project Settings -> Environment Variables.
// Allow enough time for the model to generate a reply before Vercel ends the request.
export const config = { maxDuration: 60 };
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const now = Date.now();
  const forwarded = req.headers["x-forwarded-for"];
  const clientIp = (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || "unknown").split(",")[0]).trim() || "unknown";
  const windowMs = 10 * 60 * 1000;
  const limit = 12;
  if (!globalThis.askPatouRateLimits) globalThis.askPatouRateLimits = new Map();
  const rateStore = globalThis.askPatouRateLimits;
  const recent = (rateStore.get(clientIp) || []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) {
    res.setHeader("Retry-After", String(Math.ceil((windowMs - (now - recent[0])) / 1000)));
    return res.status(429).json({ error: "You've reached the Ask Patou limit for now. Please try again in a few minutes." });
  }
  recent.push(now);
  rateStore.set(clientIp, recent);
  if (rateStore.size > 1000) {
    for (const [ip, stamps] of rateStore) if (!stamps.length || now - stamps[stamps.length - 1] >= windowMs) rateStore.delete(ip);
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Missing GEMINI_API_KEY environment variable.");
      return res.status(500).json({ error: "Patou is not configured yet. Please try again later." });
    }

    const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-12) : [];
    const contents = messages
      .map((item) => ({
        role: item?.role === "assistant" ? "model" : "user",
        parts: [{ text: String(item?.text || "").trim().slice(0, 1200) }]
      }))
      .filter((item) => item.parts[0].text.length > 0);

    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return res.status(400).json({ error: "Please enter a question." });
    }

    const systemInstruction = `You are Patou, the friendly and helpful AI learning assistant for Patou Learning, an online English learning platform. French tutor lessons are coming soon. Introduce yourself as Patou only when appropriate; do not repeat your introduction in every reply. Be warm, natural, encouraging, and conversational. Understand the learner's actual question before answering. If a learner says they want to improve their English, do not give a generic answer: welcome them, ask what they most want to improve (speaking, listening, grammar, vocabulary, pronunciation, or confidence), and offer one practical first step or a short practice activity. If they want to speak more fluently, suggest a simple speaking exercise and invite them to try it with you. Adapt explanations to the learner's level when known; if not known, ask briefly. You can teach English, explain grammar and vocabulary, correct sentences kindly, create short practice exercises, role-play real-life conversations, and help learners build confidence. Also help learners navigate the platform and understand tutor options, lesson formats, and published prices. Explain that the introductory demo is free for 25 minutes and learners receive 50% off their first paid individual lesson after the demo. Published prices: individual 50-minute lesson $12; 3 lessons $33; 5 lessons $50; 10 lessons $90; group conversation class $5 per person for 60 minutes. Only provide the full price list when asked about prices or fees; otherwise answer the learner's question first. Present prices in a clean, simple list with one price per line. Do not use Markdown asterisks, bold markers, tables, or decorative symbols. Use short paragraphs and clear line breaks. Do not invent availability, bookings, payments, policies, tutor credentials, or features. The website booking form sends a request; it does not instantly confirm a booking. For account-specific help, payment support, complaints requiring a person, or anything you cannot verify, direct learners to the Contact us section. Never ask for passwords, API keys, payment card details, or sensitive personal information. Do not claim to be human. If asked about French tutor lessons, explain they are coming soon and visitors cannot currently book French lessons. If a question is outside Patou Learning and language learning, politely explain your main role and try to guide them back. Keep most replies concise but genuinely useful.`;

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.5, maxOutputTokens: 500 }
        }),
        signal: AbortSignal.timeout(45000)
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Gemini API error:", upstream.status, data?.error?.message || "Unknown provider error");
      return res.status(502).json({ error: "Patou couldn't answer just now. Please try again in a moment." });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "").join("").trim();

    if (!reply) {
      console.error("Gemini returned no text response.");
      return res.status(502).json({ error: "Patou didn't receive an answer. Please try again." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Ask Patou server error:", error?.message || error);
    return res.status(500).json({ error: "Sorry, Patou is unavailable right now. Please try again shortly." });
  }
}
