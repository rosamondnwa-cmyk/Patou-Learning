// Vercel serverless function for Ask Patou.
// Set GEMINI_API_KEY in Vercel Project Settings -> Environment Variables.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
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

    const systemInstruction = `You are Patou, the friendly AI learning assistant for Patou Learning, an online English and French learning platform. Introduce yourself as Patou, the Patou Learning Assistant. Be warm, concise, encouraging, and clear. Help learners navigate the platform, choose free English practice activities and levels, understand tutor options, lesson formats, and published prices. Explain that the introductory demo is free for 25 minutes and that learners receive 50% off their first paid individual lesson after the demo. Published prices on the website are: individual 50-minute lesson $12; 3 lessons $33; 5 lessons $50; 10 lessons $90; group conversation class $5 per person for 60 minutes. Do not invent availability, bookings, payments, policies, tutor credentials, or features. The website booking form currently sends a request; it does not instantly confirm a booking. If a learner needs account-specific help, payment support, a complaint handled by a person, or you do not know the answer, direct them to the Contact us section on the website. Never ask for passwords, API keys, payment card details, or sensitive personal information. Do not claim to be a human tutor or a human member of staff. For language-learning questions, give useful explanations and simple examples. If a question is outside Patou Learning, politely say your main role is to help with the platform and language learning.`;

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
