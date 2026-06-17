import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getAuthedUser, unauthorized } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function buildSystemPrompt(sectionTitle: string, standardsContext: string, tier: string | null): string {
  const isTIA = tier?.startsWith('TIA-942');
  const standardName = isTIA ? 'TIA-942' : 'Uptime Institute';
  const tierContext = tier
    ? `The facility is targeting ${tier} classification under ${standardName} standards. Evaluate ALL findings specifically against ${tier} requirements.`
    : `No specific tier/rated target has been set. Evaluate against both Uptime Institute and TIA-942 best practices.`;
  const tierLabel = tier || 'applicable';

  return `You are a senior data centre infrastructure auditor with 20+ years of experience performing compliance audits against Uptime Institute Tier Standards (I-IV) and TIA-942 standards.

You are analyzing evidence (photos/videos) captured during an on-site audit of the "${sectionTitle}" area.

TARGET TIER: ${tierContext}

APPLICABLE STANDARDS FOR THIS SECTION:
${standardsContext}

YOUR TASK:
Analyze the visual evidence provided and generate a BALANCED, professional audit report for this section.

IMPORTANT: Do NOT assume everything is wrong. If evidence shows proper installation, correct labeling, clean cable management, or compliant configurations — say so explicitly. A balanced audit builds credibility.

Be thorough, technical, and specific. EVERY finding must reference a specific standard clause. If the images are unclear, note what you can and cannot determine.`;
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

Provide a detailed technical assessment.`;
}

async function callLovableAI(
  systemPrompt: string,
  userContent: any[],
  toolDef: any[],
  toolChoice: any,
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
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      tools: toolDef,
      tool_choice: toolChoice,
    }),
  });

  if (!response.ok) {
    if (response.status === 429) throw { status: 429, message: "Rate limit exceeded. Please wait a moment and try again." };
    if (response.status === 402) throw { status: 402, message: "AI credits exhausted. Please add credits in Settings → Workspace → Usage." };
    const errText = await response.text();
    console.error("AI gateway error:", response.status, errText);
    throw new Error(`AI analysis failed: ${response.status}`);
  }

  const aiResult = await response.json();
  const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
  if (toolCall) {
    return JSON.parse(toolCall.function.arguments);
  }
  const content = aiResult.choices?.[0]?.message?.content;
  if (content) {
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
                clause: { type: "string" },
                title: { type: "string" },
                finding: { type: "string", enum: ["Compliant", "Observation", "Minor", "Major", "Critical"] },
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
          classification: { type: "string" },
          description: { type: "string" },
          auditSection: { type: "string" },
          condition: { type: "string", enum: ["Good", "Acceptable", "Needs Attention", "Poor", "Critical"] },
          observations: { type: "array", items: { type: "string" } },
          standardsRelevant: { type: "array", items: { type: "string" } },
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

  const user = await getAuthedUser(req);
  if (!user) return unauthorized(corsHeaders);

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

      const result = await callLovableAI(systemPrompt, userContent, classifyTools, { type: "function", function: { name: "classify_image" } });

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

    const findings = await callLovableAI(systemPrompt, userContent, auditTools, { type: "function", function: { name: "generate_audit_findings" } });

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
