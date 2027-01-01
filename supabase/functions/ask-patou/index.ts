// Supabase Edge Function: Ask Patou (Gemini Developer API)
const allowedOrigins = [
  "https://patoulearning-6o17.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:5500"
];

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  const corsOrigin = allowedOrigins.includes(origin) ? origin : allowedOrigins[0];
  const corsHeaders = {
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin"
  };

  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("The assistant is not configured yet.");

    const body = await req.json();
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    if (!messages.length) {
      return new Response(JSON.stringify({ error: "Please enter a question." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const contents = messages.map((item: { role: string; text: string }) => {
      const role = item.role === "assistant" ? "model" : "user";
      const text = String(item.text || "").trim().slice(0, 1200);
      return { role, parts: [{ text }] };
    }).filter((item: { parts: { text: string }[] }) => item.parts[0].text.length > 0);

    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return new Response(JSON.stringify({ error: "Please send a new question." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const systemInstruction = `You are Patou, the friendly AI learning assistant for Patou Learning, an online English and French learning platform. Introduce yourself as Patou, the Patou Learning Assistant. Be warm, concise, encouraging, and clear. Help learners navigate the platform, choose free English practice activities and levels, understand tutor options, lesson formats, and published prices. Explain that the introductory demo is free for 25 minutes and that learners receive 50% off their first paid individual lesson after the demo. Published prices on the website are: individual 50-minute lesson $12; 3 lessons $33; 5 lessons $50; 10 lessons $90; group conversation class $5 per person for 60 minutes. Do not invent availability, bookings, payments, policies, tutor credentials, or features. The website booking form currently sends a request; it does not instantly confirm a booking. If a learner needs account-specific help, payment support, a complaint handled by a person, or you do not know the answer, direct them to the Contact us section on the website. Never ask for passwords, API keys, payment card details, or sensitive personal information. Do not claim to be a human tutor or a human member of staff. For language-learning questions, give useful explanations and simple examples. If a question is outside Patou Learning, politely say your main role is to help with the platform and language learning.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=" + encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.5, maxOutputTokens: 500 }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini API error:", data);
      return new Response(JSON.stringify({ error: "Patou couldn't answer just now. Please try again in a moment." }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const answer = data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim();
    if (!answer) throw new Error("Gemini returned an empty response.");

    return new Response(JSON.stringify({ reply: answer }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Ask Patou error:", error);
    return new Response(JSON.stringify({ error: "Sorry, Patou is unavailable right now. Please try again shortly." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
