import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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

1. "observations": Detailed site observations based on what you can see in the evidence. Be specific about equipment condition, configuration, labeling, cleanliness, cable management, safety compliance, etc. Note BOTH positive findings (good practices, proper installation, compliance) AND any deficiencies. CRITICAL: You MUST cite specific standard clauses for each observation. For example: "Per TIA-942 §5.3.6, the electrical distribution..." or "In accordance with Uptime Tier Standard §2.5...". Reference the exact clause numbers from the applicable standards provided above.

2. "riskAssessment": Provide a balanced risk assessment. First acknowledge areas of COMPLIANCE and GOOD PRACTICE — proper installations, correct configurations, adherence to standards. Then identify any risks and non-conformances against the applicable standards. Rate each finding as Compliant/Observation/Minor/Major/Critical. CITE the specific standard clause for each rating. If everything is properly done, clearly state that the area meets or exceeds the ${tierLabel} requirements with clause references.

3. "shortTermRecommendations": If issues exist, list immediate actions with standard references. If the area is compliant, recommend maintenance best practices and continuous improvement items. Always cite which standard clause drives the recommendation.

4. "longTermRecommendations": Strategic recommendations for maintaining or improving the current standard. Include lifecycle planning, technology refresh, and resilience improvements appropriate for ${tierLabel}. Reference applicable standard clauses.

5. "summary": A concise overall assessment stating the compliance posture. Clearly indicate whether this area PASSES, PARTIALLY PASSES, or FAILS the ${tierLabel} requirements under ${tier ? standardName : 'Uptime/TIA-942'} standards. Acknowledge good practices alongside any gaps.

6. "standardsCited": An array of objects listing each standard clause you referenced, with format: [{"clause": "TIA-942 §5.3.6", "title": "Electrical Design", "finding": "Compliant"}, ...]. This provides a traceable compliance matrix.

IMPORTANT: Do NOT assume everything is wrong. If evidence shows proper installation, correct labeling, clean cable management, or compliant configurations — say so explicitly. A balanced audit builds credibility.

Be thorough, technical, and specific. EVERY finding must reference a specific standard clause. If the images are unclear, note what you can and cannot determine.

RESPOND WITH ONLY THE JSON OBJECT. No markdown, no explanation, no code fences.`;
}

function buildClassifyPrompt(): string {
  return `You are a senior data centre infrastructure expert. You are looking at an image uploaded by an auditor. Your job is to:

1. IDENTIFY what equipment, system, or area is shown in the image
2. CLASSIFY it into the correct audit section from the list below
3. Provide technical details about what you observe

VALID AUDIT SECTION IDs (you MUST use one of these exact values for "auditSection"):
- "site-selection" — Site Selection & Location Assessment
- "perimeter" — Perimeter Security & Fencing
- "overall-site" — Overall Site Layout & Grounds
- "mv-area" — Medium Voltage Switchgear Area
- "transformer" — Electrical Transformer Area
- "avr" — Automatic Voltage Regulator Area
- "generator" — Standby Generator Area
- "fuel" — Fuel Storage & Supply Area
- "mep-water" — Mechanical, Electrical & Plumbing Water Storage
- "fire-water" — Fire Suppression Water Storage
- "water-treatment" — Water Treatment & Filtration
- "outdoor-cooling" — Outdoor Cooling Plant Area
- "condenser-dx" — Condenser & Direct Expansion Cooling Area
- "main-reception" — Main Reception & Access Control
- "passage-ways" — Internal Passage Ways & Corridors
- "data-halls" — Data Hall(s) / Server Rooms
- "data-hall-mechanical" — Data Hall Mechanical & Cooling Area
- "mmr" — Meet-Me Room / Telecommunications Entry
- "delivery" — Delivery & Loading Bay Area
- "staging" — Equipment Staging & Unpacking Area
- "noc" — Network Operations Centre
- "soc" — Security Operations Centre
- "power-distribution" — Power Distribution Board Area(s)
- "ups-rectifier" — Uninterruptible Power Supply / Rectifier Area(s)
- "battery" — Battery Storage Area(s)
- "pre-action" — Pre-Action Fire Suppression Area
- "fire-pump" — Fire Pump House
- "fire-cylinder" — Fire Suppression Cylinder Area
- "distribution-boards-room" — Distribution Boards Room

Respond with a JSON object with these fields:
- "classification": The primary category (e.g., "UPS System", "Generator", "Cooling Unit", "Fire Suppression Panel", etc.)
- "description": A detailed technical description of what you see, including make/model if visible, configuration, condition, and any notable features
- "auditSection": The EXACT section ID from the list above that best matches this equipment/area
- "condition": Overall condition assessment: "Good", "Acceptable", "Needs Attention", "Poor", or "Critical"
- "observations": Key technical observations about the equipment/area (array of strings)
- "standardsRelevant": Which standards apply to this equipment (array of strings like "TIA-942 §5.3.6", "Uptime Tier Standard §2.5", etc.)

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
  return JSON.parse(content);
}

async function callLovableAI(
  systemPrompt: string,
  userContent: any[],
  toolDef?: any[],
  toolChoice?: any,
): Promise<any> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

  const body: any = {
    model: "google/gemini-2.5-flash",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ],
  };

  if (toolDef) {
    body.tools = toolDef;
    body.tool_choice = toolChoice;
  }

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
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
  if (toolCall) {
    return JSON.parse(toolCall.function.arguments);
  }
  // If no tool call, try parsing the content directly
  const content = aiResult.choices?.[0]?.message?.content;
  if (content) {
    // Try to extract JSON from content
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  }
  throw new Error("AI did not return structured findings");
}

const auditTools = [
  {
    type: "function",
    function: {
      name: "generate_audit_findings",
      description: "Generate structured audit findings for a data centre section with standards citations",
      parameters: {
        type: "object",
        properties: {
          observations: { type: "string", description: "Detailed site observations with standard clause citations" },
          riskAssessment: { type: "string", description: "Risk assessment with severity ratings and standard references" },
          shortTermRecommendations: { type: "string", description: "Immediate actions with standard references" },
          longTermRecommendations: { type: "string", description: "Capital or structural improvements with standard references" },
          summary: { type: "string", description: "Overall compliance posture assessment" },
          standardsCited: {
            type: "array",
            description: "List of all standard clauses referenced in findings",
            items: {
              type: "object",
              properties: {
                clause: { type: "string", description: "Standard clause reference e.g. TIA-942 §5.3.6" },
                title: { type: "string", description: "Brief title of the requirement" },
                finding: { type: "string", enum: ["Compliant", "Observation", "Minor", "Major", "Critical"], description: "Compliance finding" },
              },
              required: ["clause", "title", "finding"],
            },
          },
        },
        required: ["observations", "riskAssessment", "shortTermRecommendations", "longTermRecommendations", "summary", "standardsCited"],
        additionalProperties: false,
      },
    },
  },
];

const classifyTools = [
  {
    type: "function",
    function: {
      name: "classify_image",
      description: "Classify and identify data centre equipment or area from an image",
      parameters: {
        type: "object",
        properties: {
          classification: { type: "string", description: "Primary category of equipment/area" },
          description: { type: "string", description: "Detailed technical description" },
          auditSection: { type: "string", description: "Most appropriate audit section ID" },
          condition: { type: "string", enum: ["Good", "Acceptable", "Needs Attention", "Poor", "Critical"] },
          observations: { type: "array", items: { type: "string" }, description: "Key technical observations" },
          standardsRelevant: { type: "array", items: { type: "string" }, description: "Applicable standard clauses" },
        },
        required: ["classification", "description", "auditSection", "condition", "observations", "standardsRelevant"],
        additionalProperties: false,
      },
    },
  },
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { mode } = body;

    // ── CLASSIFY MODE ──
    if (mode === "classify") {
      const { imageUrl } = body;
      if (!imageUrl) {
        return new Response(JSON.stringify({ error: "Missing imageUrl" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const systemPrompt = buildClassifyPrompt();
      const userContent: any[] = [
        { type: "text", text: "Identify and classify the equipment or area shown in this image. Provide a detailed technical assessment." },
        { type: "image_url", image_url: { url: imageUrl } },
      ];

      const aiEndpointUrl = Deno.env.get("AI_ENDPOINT_URL");
      let result: any;

      if (aiEndpointUrl) {
        const b64 = await urlToBase64(imageUrl);
        try {
          result = await callOllama(aiEndpointUrl, systemPrompt, "Identify and classify this equipment.", b64 ? [b64] : [], Deno.env.get("AI_API_KEY"));
        } catch {
          result = await callLovableAI(systemPrompt, userContent, classifyTools, { type: "function", function: { name: "classify_image" } });
        }
      } else {
        result = await callLovableAI(systemPrompt, userContent, classifyTools, { type: "function", function: { name: "classify_image" } });
      }

      return new Response(JSON.stringify({ classification: result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── ANALYZE MODE (default) ──
    const { auditId, sectionId, sectionTitle, standards, evidenceUrls, tier } = body;

    if (!auditId || !sectionId) {
      return new Response(JSON.stringify({ error: "Missing auditId or sectionId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const standardsContext = standards && standards.length > 0
      ? standards.map((s: any) => `- [${s.standard}] ${s.title}: ${s.requirement} (Ref: ${s.reference}${s.tierRelevance ? `, Tier: ${s.tierRelevance}` : ""})`).join("\n")
      : "No specific standards mapped to this section.";

    const systemPrompt = buildSystemPrompt(sectionTitle, standardsContext, tier || null);

    const userText = `Analyze the following evidence captured for the "${sectionTitle}" section of this data centre audit. Provide detailed findings with specific Uptime Institute and TIA-942 standard clause references for every finding.${
      (!evidenceUrls || evidenceUrls.length === 0)
        ? "\n\nNOTE: No visual evidence was provided. Generate a template analysis based on common findings for this section that the auditor can then customize based on their on-site observations."
        : ""
    }`;

    const aiEndpointUrl = Deno.env.get("AI_ENDPOINT_URL");
    let findings: any;

    if (aiEndpointUrl) {
      console.log(`Trying self-hosted AI at: ${aiEndpointUrl}`);
      const aiApiKey = Deno.env.get("AI_API_KEY");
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
        const userContent: any[] = [{ type: "text", text: userText }];
        if (evidenceUrls && evidenceUrls.length > 0) {
          for (const url of evidenceUrls.slice(0, 4)) {
            userContent.push({ type: "image_url", image_url: { url } });
          }
          if (evidenceUrls.length > 4) {
            userContent.push({ type: "text", text: `Note: ${evidenceUrls.length - 4} additional images were captured but not shown here.` });
          }
        }
        if (!evidenceUrls || evidenceUrls.length === 0) {
          userContent.push({ type: "text", text: "No visual evidence provided." });
        }
        findings = await callLovableAI(systemPrompt, userContent, auditTools, { type: "function", function: { name: "generate_audit_findings" } });
      }
    } else {
      console.log("Using Lovable AI gateway");
      const userContent: any[] = [{ type: "text", text: userText }];
      if (evidenceUrls && evidenceUrls.length > 0) {
        for (const url of evidenceUrls.slice(0, 4)) {
          userContent.push({ type: "image_url", image_url: { url } });
        }
        if (evidenceUrls.length > 4) {
          userContent.push({ type: "text", text: `Note: ${evidenceUrls.length - 4} additional images were captured but not shown here. Base your analysis on the representative samples above.` });
        }
      }
      if (!evidenceUrls || evidenceUrls.length === 0) {
        userContent.push({ type: "text", text: "No visual evidence provided." });
      }
      findings = await callLovableAI(systemPrompt, userContent, auditTools, { type: "function", function: { name: "generate_audit_findings" } });
    }

    return new Response(JSON.stringify({ findings }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("analyze-evidence error:", e);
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
