import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { TIA942_KB } from "../_shared/tia942-kb.ts";
import { getAuthedUser, unauthorized } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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

function summariseSections(sections: any[]): string {
  return sections
    .filter((s) => !s.notRequired)
    .map((s) => {
      const sub = (t: string) => s.subsections?.find((x: any) => x.type === t)?.content?.trim() || "";
      const obs = sub("observations");
      const risk = sub("risk-assessment");
      if (!obs && !risk) return null;
      return `### ${s.number ?? ""} ${s.title}\nObservations: ${obs || "(none)"}\nRisk: ${risk || "(none)"}\nStandards cited: ${(s.standardsCited || []).map((c: any) => c.clause).join(", ") || "(none)"}`;
    })
    .filter(Boolean)
    .join("\n\n");
}

const capexTools = [
  {
    type: "function",
    function: {
      name: "capex_risk_report",
      description: "Identify TIA-942 rating failures with CAPEX impact",
      parameters: {
        type: "object",
        properties: {
          targetRating: { type: "string" },
          willPass: { type: "boolean", description: "Whether the design as observed would pass the target rating" },
          headline: { type: "string", description: "e.g. 'This design will FAIL Rated-3 because of single-path electrical distribution'" },
          findings: {
            type: "array",
            items: {
              type: "object",
              properties: {
                subsystem: { type: "string", enum: ["Telecommunications", "Architectural", "Electrical", "Mechanical", "Other"] },
                requirement: { type: "string", description: "The TIA-942 requirement not met" },
                standard: { type: "string", description: "TIA-942 clause / table reference" },
                gap: { type: "string", description: "What is missing or non-compliant" },
                severity: { type: "string", enum: ["Critical", "Major", "Minor"] },
                capexImpact: { type: "string", description: "Description of the capital expenditure needed to remediate" },
                estimatedCostBand: { type: "string", enum: ["$", "$$", "$$$", "$$$$"], description: "$ <50k, $$ 50-250k, $$$ 250k-1M, $$$$ >1M (USD, indicative)" },
              },
              required: ["subsystem", "requirement", "gap", "severity", "capexImpact", "estimatedCostBand"],
            },
          },
        },
        required: ["targetRating", "willPass", "headline", "findings"],
        additionalProperties: false,
      },
    },
  },
];

const simTools = [
  {
    type: "function",
    function: {
      name: "audit_simulation_report",
      description: "Simulate a formal certification audit and predict the outcome",
      parameters: {
        type: "object",
        properties: {
          targetRating: { type: "string" },
          overallScore: { type: "number", description: "Audit readiness score 0-100" },
          failureProbability: { type: "number", description: "Probability (0-100) the facility FAILS a real certification audit at the target rating" },
          predictedOutcome: { type: "string", enum: ["Likely Pass", "Borderline", "Likely Fail"] },
          executiveSummary: { type: "string" },
          categoryScores: {
            type: "array",
            items: {
              type: "object",
              properties: {
                category: { type: "string", enum: ["Telecommunications", "Architectural", "Electrical", "Mechanical", "Security", "Operations"] },
                score: { type: "number" },
                verdict: { type: "string", enum: ["Pass", "At Risk", "Fail"] },
                keyGap: { type: "string" },
              },
              required: ["category", "score", "verdict", "keyGap"],
            },
          },
          topBlockers: { type: "array", items: { type: "string" }, description: "The issues most likely to fail the audit" },
        },
        required: ["targetRating", "overallScore", "failureProbability", "predictedOutcome", "executiveSummary", "categoryScores", "topBlockers"],
        additionalProperties: false,
      },
    },
  },
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const user = await getAuthedUser(req);
  if (!user) return unauthorized(corsHeaders);

  try {
    const { mode, sections, tier, dcName } = await req.json();
    if (!sections || !Array.isArray(sections)) {
      return new Response(JSON.stringify({ error: "Missing sections data" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const summary = summariseSections(sections);
    if (!summary) {
      return new Response(JSON.stringify({ error: "No audit findings to analyse yet. Add observations first." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const target = tier || "Rated-3 (TIA-942)";
    const baseContext = `You are a senior data centre certification auditor and TIA-942-B expert.

AUTHORITATIVE TIA-942-B KNOWLEDGE BASE (cite specific rows/thresholds):
${TIA942_KB}

FACILITY: ${dcName || "Subject facility"}
TARGET RATING: ${target}

AUDIT FINDINGS COLLECTED ON SITE:
${summary}`;

    let result;
    if (mode === "simulation") {
      const systemPrompt = `${baseContext}\n\nYOUR TASK: Simulate a formal ${target} certification audit. Score readiness, estimate the probability the facility would FAIL a real audit, break the score down by category, and list the top blockers. Be realistic and evidence-driven — base the score strictly on the findings versus the rated requirements.`;
      result = await callLovableAI(systemPrompt, "Run the audit simulation now.", simTools, { type: "function", function: { name: "audit_simulation_report" } });
    } else {
      const systemPrompt = `${baseContext}\n\nYOUR TASK: Act as a CAPEX Risk Engine. Determine whether this design/build would PASS or FAIL the target rating, and for every gap state plainly why it fails (e.g. "This design will fail Rated-3 because of X"), the TIA-942 requirement, and the capital expenditure required to remediate with an indicative cost band.`;
      result = await callLovableAI(systemPrompt, "Run the CAPEX risk analysis now.", capexTools, { type: "function", function: { name: "capex_risk_report" } });
    }

    return new Response(JSON.stringify(result), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err: any) {
    const status = err?.status || 500;
    return new Response(JSON.stringify({ error: err?.message || "Analysis failed" }), {
      status, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
