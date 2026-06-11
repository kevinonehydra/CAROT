import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { TIA942_KB } from "../_shared/tia942-kb.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const TENANT_PROFILES: Record<string, string> = {
  hyperscaler:
    "Hyperscaler (e.g. cloud providers): need very large land parcels for future expansion, abundant low-cost power (often 100+ MW), strong fiber, water for cooling, and want sites with minimal hazard exposure. They typically target Rated-3 equivalent with concurrent maintainability and aggressive sustainability (renewable power, low PUE).",
  enterprise:
    "Enterprise (single-company private DC): moderate footprint, prioritise proximity to corporate operations, reliable utility power, and balanced cost. Typically Rated-2 to Rated-3.",
  colocation:
    "Colocation / multi-tenant: must attract many tenants, so carrier-neutral rich fiber connectivity, redundant power, strong physical security, and certifiable compliance (Rated-3 minimum) are critical. Multi-tenant building rules apply (occupancies must be non-hazardous).",
  edge:
    "Edge: small distributed facilities placed close to end users / population density for low latency. Smaller power, often Rated-1 to Rated-2, but still need clean hazard profile and reliable connectivity.",
  sovereign:
    "Sovereign / government data: data residency and jurisdiction are paramount, extremely high physical security, must be far from foreign embassies, military bases, borders and high-risk targets. Typically Rated-3 to Rated-4 with strict access control and resilience.",
};

async function callLovableAI(systemPrompt: string, userPrompt: string, tools: any[], toolChoice: any) {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      tools,
      tool_choice: toolChoice,
    }),
  });

  if (!response.ok) {
    if (response.status === 429) throw { status: 429, message: "Rate limit exceeded. Please wait a moment and try again." };
    if (response.status === 402) throw { status: 402, message: "AI credits exhausted. Please add credits in Settings." };
    const errText = await response.text();
    console.error("AI gateway error:", response.status, errText);
    throw new Error(`AI request failed: ${response.status}`);
  }

  const aiResult = await response.json();
  const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
  if (toolCall) return JSON.parse(toolCall.function.arguments);
  const content = aiResult.choices?.[0]?.message?.content;
  if (content) {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  }
  throw new Error("AI did not return a structured result");
}

const siteTools = [
  {
    type: "function",
    function: {
      name: "evaluate_site",
      description: "Evaluate a candidate data centre site against TIA-942 and target tenant requirements",
      parameters: {
        type: "object",
        properties: {
          suitabilityScore: { type: "number", description: "Overall site suitability 0-100 for the target tenant type" },
          tenantFitVerdict: { type: "string", enum: ["Excellent Fit", "Good Fit", "Conditional", "Poor Fit", "Disqualified"] },
          verdictSummary: { type: "string", description: "2-3 sentence plain-language verdict explaining the score and whether this site can attract the target tenant" },
          recommendedRating: { type: "string", description: "The TIA-942 Rated level this site can realistically support (e.g. 'Rated-3')" },
          disqualifiers: {
            type: "array",
            description: "Hard red flags that block the target tenant or violate TIA-942 site rules",
            items: {
              type: "object",
              properties: {
                issue: { type: "string" },
                standard: { type: "string", description: "TIA-942 clause / annex reference" },
                impact: { type: "string", description: "Why this disqualifies or harms tenant attraction (e.g. fire risk, security risk)" },
              },
              required: ["issue", "impact"],
            },
          },
          strengths: { type: "array", items: { type: "string" } },
          recommendations: {
            type: "array",
            description: "Actions the builder can take to improve the site or unlock the target tenant",
            items: {
              type: "object",
              properties: {
                action: { type: "string" },
                priority: { type: "string", enum: ["Critical", "High", "Medium", "Low"] },
              },
              required: ["action", "priority"],
            },
          },
        },
        required: ["suitabilityScore", "tenantFitVerdict", "verdictSummary", "recommendedRating", "disqualifiers", "strengths", "recommendations"],
        additionalProperties: false,
      },
    },
  },
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { tenantType, site } = await req.json();
    if (!tenantType || !site) {
      return new Response(JSON.stringify({ error: "Missing tenantType or site data" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tenantProfile = TENANT_PROFILES[tenantType] || "General data centre tenant.";

    const systemPrompt = `You are a senior data centre site-selection consultant and TIA-942-B expert advising a builder/developer who wants to attract a specific tenant type.

USE THE FOLLOWING TIA-942-B KNOWLEDGE BASE AS THE AUTHORITATIVE SOURCE. Cite specific rules/thresholds where relevant.
${TIA942_KB}

TARGET TENANT PROFILE:
${tenantProfile}

YOUR TASK:
Evaluate the candidate site below. Be rigorous and honest. Identify HARD DISQUALIFIERS using TIA-942 Annex E site rules (e.g. flood plain, airport flight path, proximity to chemical plants/fuel stations/military/nuclear/embassy, parking garage proximity). For example, a fuel station immediately adjacent is a fire-load and explosion hazard that will deter colocation/hyperscale tenants. Map the site to the realistic TIA-942 Rated level it can support, and explain whether the target tenant would land here. Give concrete, prioritised recommendations.`;

    const userPrompt = `Target tenant type: ${tenantType}\n\nCandidate site details (JSON):\n${JSON.stringify(site, null, 2)}`;

    const result = await callLovableAI(systemPrompt, userPrompt, siteTools, { type: "function", function: { name: "evaluate_site" } });

    return new Response(JSON.stringify(result), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err: any) {
    const status = err?.status || 500;
    return new Response(JSON.stringify({ error: err?.message || "Site evaluation failed" }), {
      status, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
