import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getAuthedUser, unauthorized } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const user = await getAuthedUser(req);
  if (!user) return unauthorized(corsHeaders);

  try {
    const { sections, tier, dcName, projectNumber } = await req.json();

    if (!sections || !Array.isArray(sections)) {
      return new Response(JSON.stringify({ error: "Missing sections data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Extract all findings across sections
    const findingsSummary = sections
      .filter((s: any) => !s.notRequired && s.subsections?.some((sub: any) => sub.content?.trim()))
      .map((s: any) => {
        const obs = s.subsections?.find((sub: any) => sub.type === 'observations')?.content || '';
        const risk = s.subsections?.find((sub: any) => sub.type === 'risk-assessment')?.content || '';
        const shortTerm = s.subsections?.find((sub: any) => sub.type === 'short-term')?.content || '';
        const longTerm = s.subsections?.find((sub: any) => sub.type === 'long-term')?.content || '';
        const standards = s.standardsCited || [];
        return {
          sectionId: s.id,
          sectionTitle: s.title,
          sectionNumber: s.number,
          observations: obs,
          riskAssessment: risk,
          shortTermRecommendations: shortTerm,
          longTermRecommendations: longTerm,
          standardsCited: standards,
        };
      });

    if (findingsSummary.length === 0) {
      return new Response(JSON.stringify({ error: "No sections with content found" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are a senior data centre remediation consultant. You are reviewing the complete audit findings for a data centre facility${dcName ? ` ("${dcName}")` : ''}${tier ? ` targeting ${tier} classification` : ''}.

Your task is to produce a comprehensive, actionable REMEDIATION PLAN based on all audit findings. This plan will be issued to the data centre operator so they can purchase materials and fix every identified issue.

For each non-compliant or at-risk finding, you must provide:
1. A clear description of the issue
2. The affected area/section
3. Severity (Critical, Major, Minor, Observation)
4. The standard clause that requires remediation
5. Specific remediation action required
6. Equipment/materials needed with REALISTIC product suggestions (brand, model, specification)
7. Estimated quantity needed
8. A spare parts recommendation (always recommend purchasing spares)
9. Estimated cost range (USD) for budgeting
10. Priority timeline (Immediate / 30 days / 90 days / 6 months)
11. Suggested suppliers or procurement channels (e.g., "Schneider Electric authorized distributor", "Vertiv direct sales", "Eaton power solutions")

IMPORTANT:
- Only include items that NEED remediation (non-compliant, minor, major, critical findings)
- Compliant items should NOT appear in the remediation plan
- Be specific with product recommendations — use real brands and models common in data centre infrastructure
- Always include spare parts recommendations
- Group items by priority (Critical first, then Major, Minor, Observation)
- Include a total estimated budget summary at the end`;

    const findingsText = findingsSummary.map(f => 
      `### Section ${f.sectionNumber}: ${f.sectionTitle}
Observations: ${f.observations}
Risk Assessment: ${f.riskAssessment}
Short-Term Recommendations: ${f.shortTermRecommendations}
Long-Term Recommendations: ${f.longTermRecommendations}
Standards Cited: ${JSON.stringify(f.standardsCited)}`
    ).join('\n\n');

    const remediationTools = [
      {
        type: "function",
        function: {
          name: "generate_remediation_plan",
          description: "Generate a structured remediation plan with procurement recommendations",
          parameters: {
            type: "object",
            properties: {
              summary: { type: "string", description: "Executive summary of the remediation plan" },
              totalEstimatedBudget: { type: "string", description: "Total estimated budget range for all remediations" },
              criticalCount: { type: "number", description: "Number of critical items" },
              majorCount: { type: "number", description: "Number of major items" },
              minorCount: { type: "number", description: "Number of minor items" },
              observationCount: { type: "number", description: "Number of observation items" },
              items: {
                type: "array",
                description: "All remediation line items",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string", description: "Unique item ID like REM-001" },
                    section: { type: "string", description: "Audit section name" },
                    sectionId: { type: "string", description: "Audit section ID" },
                    issue: { type: "string", description: "Clear description of the issue found" },
                    severity: { type: "string", enum: ["Critical", "Major", "Minor", "Observation"] },
                    standardClause: { type: "string", description: "Standard clause requiring remediation" },
                    remediationAction: { type: "string", description: "Specific action to resolve the issue" },
                    equipment: { type: "string", description: "Equipment/material needed with brand and model" },
                    specification: { type: "string", description: "Technical specification of the equipment" },
                    quantity: { type: "number", description: "Quantity needed" },
                    spareRecommendation: { type: "string", description: "Spare parts recommendation with quantity" },
                    estimatedCostUSD: { type: "string", description: "Estimated cost range in USD" },
                    priority: { type: "string", enum: ["Immediate", "30 Days", "90 Days", "6 Months"] },
                    supplier: { type: "string", description: "Suggested supplier or procurement channel" },
                  },
                  required: ["id", "section", "sectionId", "issue", "severity", "standardClause", "remediationAction", "equipment", "specification", "quantity", "spareRecommendation", "estimatedCostUSD", "priority", "supplier"],
                },
              },
            },
            required: ["summary", "totalEstimatedBudget", "criticalCount", "majorCount", "minorCount", "observationCount", "items"],
            additionalProperties: false,
          },
        },
      },
    ];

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
          { role: "user", content: `Here are the complete audit findings for ${projectNumber || 'this facility'}. Generate a comprehensive remediation plan:\n\n${findingsText}` },
        ],
        tools: remediationTools,
        tool_choice: { type: "function", function: { name: "generate_remediation_plan" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please wait and try again." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error("Remediation generation failed");
    }

    const aiResult = await response.json();
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
    let remediation;
    if (toolCall) {
      remediation = JSON.parse(toolCall.function.arguments);
    } else {
      const content = aiResult.choices?.[0]?.message?.content;
      if (content) {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) remediation = JSON.parse(jsonMatch[0]);
      }
    }

    if (!remediation) throw new Error("AI did not return remediation plan");

    return new Response(JSON.stringify({ remediation }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("generate-remediation error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : String(e.message || "Unknown error") }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
