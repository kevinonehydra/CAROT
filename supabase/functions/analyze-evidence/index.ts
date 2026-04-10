import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Configurable AI endpoint:
 * - If AI_ENDPOINT_URL is set → calls your self-hosted Ollama instance (e.g. https://ai.yourdomain.com)
 * - If AI_ENDPOINT_URL is NOT set → falls back to Lovable AI gateway (dev/testing)
 *
 * Ollama expects: POST /api/chat { model, messages: [{ role, content, images?: [base64] }] }
 * Lovable/OpenAI expects: POST /v1/chat/completions { model, messages, tools, tool_choice }
 */

// Convert an image URL to base64 for Ollama
async function urlToBase64(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  } catch {
    return null;
  }
}

function buildSystemPrompt(sectionTitle: string, standardsContext: string, tier: string | null): string {
  const isTIA = tier?.startsWith('TIA-942');
  const standardName = isTIA ? 'TIA-942' : 'Uptime Institute';
  const tierContext = tier
    ? `The facility is targeting ${tier} classification under ${standardName} standards. Evaluate ALL findings specifically against ${tier} requirements and note whether the installation meets, exceeds, or falls short of ${tier} expectations.`
    : `No specific tier/rated target has been set. Evaluate against both Uptime Institute and TIA-942 best practices.`;
  const tierLabel = tier || 'applicable';

  return `You are a senior data centre infrastructure auditor with 20+ years of experience performing compliance audits against Uptime Institute Tier Standards (I-IV) and TIA-942 standards.

You are analyzing evidence (photos/videos) captured during an on-site audit of the "${sectionTitle}" area.

TARGET TIER: ${tierContext}

APPLICABLE STANDARDS FOR THIS SECTION:
${standardsContext}

YOUR TASK:
Analyze the visual evidence provided and generate a BALANCED, professional audit report for this section. You MUST respond with a valid JSON object (no markdown, no code fences) with exactly these fields:

1. "observations": Detailed site observations based on what you can see in the evidence. Be specific about equipment condition, configuration, labeling, cleanliness, cable management, safety compliance, etc. Note BOTH positive findings (good practices, proper installation, compliance) AND any deficiencies.

2. "riskAssessment": Provide a balanced risk assessment. First acknowledge areas of COMPLIANCE and GOOD PRACTICE — proper installations, correct configurations, adherence to standards. Then identify any risks and non-conformances against the applicable standards. Rate each finding as Compliant/Observation/Minor/Major/Critical. If everything is properly done, clearly state that the area meets or exceeds the ${tierLabel} requirements.

3. "shortTermRecommendations": If issues exist, list immediate actions. If the area is compliant, recommend maintenance best practices and continuous improvement items. Always provide value even when things are done correctly.

4. "longTermRecommendations": Strategic recommendations for maintaining or improving the current standard. Include lifecycle planning, technology refresh, and resilience improvements appropriate for ${tierLabel}.

5. "summary": A concise overall assessment stating the compliance posture. Clearly indicate whether this area PASSES, PARTIALLY PASSES, or FAILS the ${tierLabel} requirements under ${tier ? standardName : 'Uptime/TIA-942'} standards. Acknowledge good practices alongside any gaps.

IMPORTANT: Do NOT assume everything is wrong. If evidence shows proper installation, correct labeling, clean cable management, or compliant configurations — say so explicitly. A balanced audit builds credibility.

Be thorough, technical, and specific. Reference the applicable standards where relevant. If the images are unclear, note what you can and cannot determine.

RESPOND WITH ONLY THE JSON OBJECT. No markdown, no explanation, no code fences.`;
}

async function callOllama(
  endpointUrl: string,
  systemPrompt: string,
  userText: string,
  base64Images: string[],
  apiKey?: string
): Promise<any> {
  const ollamaModel = Deno.env.get("AI_MODEL") || "llava:13b";

  const messages: any[] = [
    { role: "system", content: systemPrompt },
  ];

  // Ollama supports images as base64 in the message
  const userMsg: any = { role: "user", content: userText };
  if (base64Images.length > 0) {
    userMsg.images = base64Images;
  }
  messages.push(userMsg);

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }

  const res = await fetch(`${endpointUrl.replace(/\/$/, "")}/api/chat`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: ollamaModel,
      messages,
      stream: false,
      format: "json",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Ollama error ${res.status}: ${errText}`);
  }

  const result = await res.json();
  const content = result.message?.content || result.response || "";

  // Parse the JSON response
  return JSON.parse(content);
}

async function callLovableAI(
  systemPrompt: string,
  userContent: any[],
): Promise<any> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-pro",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "generate_audit_findings",
            description: "Generate structured audit findings for a data centre section",
            parameters: {
              type: "object",
              properties: {
                observations: { type: "string", description: "Detailed site observations from the evidence" },
                riskAssessment: { type: "string", description: "Risk assessment with severity ratings" },
                shortTermRecommendations: { type: "string", description: "Immediate actions to mitigate risks" },
                longTermRecommendations: { type: "string", description: "Capital or structural improvements" },
                summary: { type: "string", description: "Overall compliance posture assessment" },
              },
              required: ["observations", "riskAssessment", "shortTermRecommendations", "longTermRecommendations", "summary"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "generate_audit_findings" } },
    }),
  });

  if (!response.ok) {
    if (response.status === 429) throw { status: 429, message: "Rate limit exceeded. Please wait a moment and try again." };
    if (response.status === 402) throw { status: 402, message: "AI credits exhausted. Please add credits in Settings → Workspace → Usage." };
    const errText = await response.text();
    console.error("AI gateway error:", response.status, errText);
    throw new Error("AI analysis failed");
  }

  const aiResult = await response.json();
  const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
  if (!toolCall) throw new Error("AI did not return structured findings");

  return JSON.parse(toolCall.function.arguments);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { auditId, sectionId, sectionTitle, standards, evidenceUrls, tier } = await req.json();

    if (!auditId || !sectionId) {
      return new Response(JSON.stringify({ error: "Missing auditId or sectionId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build standards context
    const standardsContext = standards && standards.length > 0
      ? standards.map((s: any) => `- [${s.standard}] ${s.title}: ${s.requirement} (Ref: ${s.reference}${s.tierRelevance ? `, Tier: ${s.tierRelevance}` : ""})`).join("\n")
      : "No specific standards mapped to this section.";

    const systemPrompt = buildSystemPrompt(sectionTitle, standardsContext, tier || null);

    const userText = `Analyze the following evidence captured for the "${sectionTitle}" section of this data centre audit. Provide detailed findings against Uptime and TIA-942 standards.${
      (!evidenceUrls || evidenceUrls.length === 0)
        ? "\n\nNOTE: No visual evidence was provided. Generate a template analysis based on common findings for this section that the auditor can then customize based on their on-site observations."
        : ""
    }`;

    // Check which AI backend to use
    const aiEndpointUrl = Deno.env.get("AI_ENDPOINT_URL");

    let findings: any;

    if (aiEndpointUrl) {
      // ── SELF-HOSTED MODE (Ollama / LLaVA) — with fallback ──
      console.log(`Trying self-hosted AI at: ${aiEndpointUrl}`);
      const aiApiKey = Deno.env.get("AI_API_KEY");

      // Convert image URLs to base64 for Ollama
      const base64Images: string[] = [];
      if (evidenceUrls && evidenceUrls.length > 0) {
        for (const url of evidenceUrls.slice(0, 5)) {
          const b64 = await urlToBase64(url);
          if (b64) base64Images.push(b64);
        }
      }

      try {
        findings = await callOllama(aiEndpointUrl, systemPrompt, userText, base64Images, aiApiKey);
      } catch (ollamaErr: any) {
        console.warn(`Ollama failed (${ollamaErr.message}), falling back to Lovable AI`);
        // Fall through to Lovable AI
        const userContent: any[] = [{ type: "text", text: userText }];
        if (evidenceUrls && evidenceUrls.length > 0) {
          for (const url of evidenceUrls.slice(0, 10)) {
            userContent.push({ type: "image_url", image_url: { url } });
          }
        }
        if (!evidenceUrls || evidenceUrls.length === 0) {
          userContent.push({ type: "text", text: "No visual evidence provided." });
        }
        findings = await callLovableAI(systemPrompt, userContent);
      }
    } else {
      // ── LOVABLE AI MODE ──
      console.log("Using Lovable AI gateway");

      const userContent: any[] = [{ type: "text", text: userText }];
      if (evidenceUrls && evidenceUrls.length > 0) {
        for (const url of evidenceUrls.slice(0, 10)) {
          userContent.push({ type: "image_url", image_url: { url } });
        }
      }
      if (!evidenceUrls || evidenceUrls.length === 0) {
        userContent.push({ type: "text", text: "No visual evidence provided." });
      }

      findings = await callLovableAI(systemPrompt, userContent);
    }

    return new Response(JSON.stringify({ findings }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("analyze-evidence error:", e);

    // Forward rate limit / payment errors
    if (e.status === 429 || e.status === 402) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: e.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : String(e.message || "Unknown error") }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
