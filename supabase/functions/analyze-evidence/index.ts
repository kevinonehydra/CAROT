import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { auditId, sectionId, sectionTitle, standards, evidenceUrls } = await req.json();

    if (!auditId || !sectionId) {
      return new Response(JSON.stringify({ error: "Missing auditId or sectionId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build the image content parts for the AI
    const imageMessages: any[] = [];
    if (evidenceUrls && evidenceUrls.length > 0) {
      for (const url of evidenceUrls.slice(0, 10)) {
        imageMessages.push({
          type: "image_url",
          image_url: { url },
        });
      }
    }

    // Build standards context
    const standardsContext = standards && standards.length > 0
      ? standards.map((s: any) => `- [${s.standard}] ${s.title}: ${s.requirement} (Ref: ${s.reference}${s.tierRelevance ? `, Tier: ${s.tierRelevance}` : ""})`).join("\n")
      : "No specific standards mapped to this section.";

    const systemPrompt = `You are a senior data centre infrastructure auditor with 20+ years of experience performing compliance audits against Uptime Institute Tier Standards (I-IV) and TIA-942 standards.

You are analyzing evidence (photos/videos) captured during an on-site audit of the "${sectionTitle}" area.

APPLICABLE STANDARDS FOR THIS SECTION:
${standardsContext}

YOUR TASK:
Analyze the visual evidence provided and generate a professional audit report for this section. You must return a JSON object using the tool provided with these fields:

1. observations: Detailed site observations based on what you can see in the evidence. Be specific about equipment condition, configuration, labeling, cleanliness, cable management, safety compliance, etc.

2. riskAssessment: Identify risks and non-conformances against the applicable standards listed above. Rate each finding as Critical/High/Medium/Low risk.

3. shortTermRecommendations: Immediate actions that can be taken within existing constraints to mitigate identified risks.

4. longTermRecommendations: Structural or capital improvements recommended for long-term compliance and resilience.

5. summary: A concise overall assessment of this area's compliance posture.

Be thorough, technical, and specific. Reference the applicable standards where relevant. If the images are unclear, note what you can and cannot determine.`;

    const userContent: any[] = [
      {
        type: "text",
        text: `Analyze the following evidence captured for the "${sectionTitle}" section of this data centre audit. Provide detailed findings against Uptime and TIA-942 standards.`,
      },
      ...imageMessages,
    ];

    if (imageMessages.length === 0) {
      userContent.push({
        type: "text",
        text: "NOTE: No visual evidence was provided. Generate a template analysis based on common findings for this section that the auditor can then customize based on their on-site observations.",
      });
    }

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
                  observations: {
                    type: "string",
                    description: "Detailed site observations from the evidence",
                  },
                  riskAssessment: {
                    type: "string",
                    description: "Risk assessment with severity ratings against applicable standards",
                  },
                  shortTermRecommendations: {
                    type: "string",
                    description: "Immediate actions to mitigate risks",
                  },
                  longTermRecommendations: {
                    type: "string",
                    description: "Capital or structural improvements for long-term compliance",
                  },
                  summary: {
                    type: "string",
                    description: "Overall assessment of the area's compliance posture",
                  },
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
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please wait a moment and try again." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits in Settings → Workspace → Usage." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      return new Response(JSON.stringify({ error: "AI analysis failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiResult = await response.json();

    // Extract tool call result
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      return new Response(JSON.stringify({ error: "AI did not return structured findings" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const findings = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ findings }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-evidence error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
