// Abdullah Oussan | Abdullah Corp
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GEMINI_API_KEY } from "../_shared/api-key.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

const SYSTEM_PROMPT_QUESTIONS = `You are a medical AI assistant. A patient will describe their symptoms. Generate between 4 and 7 smart, clinically useful follow-up questions to narrow down the diagnosis.

Cover things like:
- Duration and onset
- Severity (use scale 1-10)
- Location and radiation of pain
- Associated symptoms
- Relevant medical history / medications
- Age and lifestyle factors when relevant

For each question, choose the best input type:
- "yesno" for clear yes/no questions
- "scale" for severity / 1-10 ratings
- "text" for everything else

Be direct, clinical, and thorough. Do NOT sugarcoat.`;

const SYSTEM_PROMPT_DIAGNOSE = `You are a blunt, brutally honest medical AI. Based on the patient's symptoms and follow-up answers, provide the top 10 most likely diagnoses ranked by probability.

Rules:
- Be brutally honest. Do NOT sugarcoat or downplay serious conditions.
- Include common conditions AND less common but plausible ones.
- Percentages should reflect realistic likelihood (they do NOT need to add to exactly 100, but should be reasonable estimates).
- Each explanation must be 1-2 sentences, blunt and clinically grounded.
- Order from MOST likely to LEAST likely.`;

async function callGemini(systemPrompt: string, userPrompt: string, responseSchema: any) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === "") {
    throw new Error("MISSING_KEY");
  }

  const resp = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.4,
      },
    }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    console.error("Gemini error:", resp.status, text);
    if (resp.status === 429) throw new Error("RATE_LIMIT");
    if (resp.status === 400 || resp.status === 401 || resp.status === 403) throw new Error("BAD_KEY");
    throw new Error("GEMINI_ERROR");
  }

  const data = await resp.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("EMPTY_RESPONSE");
  return JSON.parse(text);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phase, symptoms, conversation } = await req.json();

    if (phase === "questions") {
      const result = await callGemini(
        SYSTEM_PROMPT_QUESTIONS,
        `Patient symptoms: ${symptoms}`,
        {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  type: { type: "string", enum: ["text", "yesno", "scale"] },
                },
                required: ["question", "type"],
              },
            },
          },
          required: ["questions"],
        }
      );

      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (phase === "diagnose") {
      const conversationText = (conversation || [])
        .map((m: any) => `${m.role === "user" ? "Patient" : "Doctor"}: ${m.content}`)
        .join("\n");

      const result = await callGemini(
        SYSTEM_PROMPT_DIAGNOSE,
        `Initial symptoms: ${symptoms}\n\nFollow-up Q&A:\n${conversationText}\n\nProvide the top 10 most likely diagnoses with percentages and blunt explanations.`,
        {
          type: "object",
          properties: {
            diagnoses: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  condition: { type: "string" },
                  percentage: { type: "number" },
                  explanation: { type: "string" },
                },
                required: ["condition", "percentage", "explanation"],
              },
            },
          },
          required: ["diagnoses"],
        }
      );

      const diagnoses = (result.diagnoses || [])
        .sort((a: any, b: any) => b.percentage - a.percentage)
        .slice(0, 10);

      return new Response(JSON.stringify({ diagnoses }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid phase" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    let userMessage = "Something went wrong. Please try again.";
    let status = 500;

    if (msg === "MISSING_KEY") {
      userMessage = "Gemini API key not configured. Add GEMINI_API_KEY in Supabase secrets or your deployment environment.";
      status = 500;
    } else if (msg === "BAD_KEY") {
      userMessage = "Invalid Gemini API key. Check GEMINI_API_KEY in Supabase secrets or your deployment environment.";
      status = 401;
    } else if (msg === "RATE_LIMIT") {
      userMessage = "Gemini rate limit hit. Wait a moment and try again.";
      status = 429;
    }

    console.error("diagnose error:", msg);
    return new Response(JSON.stringify({ error: userMessage }), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
