import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface LogoRequest {
  companyName: string;
  description: string;
  keywords: string[];
  style?: "modern" | "minimal" | "bold" | "elegant" | "playful" | "tech";
}

function buildLogoPrompt(input: LogoRequest): string {
  const styleDescriptions: Record<string, string> = {
    modern: "modern, contemporary, sleek, clean lines",
    minimal: "minimalist, simple, clean, essential, sparse",
    bold: "bold, strong, impactful, high contrast, striking",
    elegant: "elegant, sophisticated, refined, luxurious, premium",
    playful: "playful, fun, colorful, friendly, approachable",
    tech: "tech, futuristic, digital, innovative, cutting-edge",
  };

  const style = input.style || "modern";
  const styleDesc = styleDescriptions[style];
  const keywordsStr = input.keywords.length > 0 ? input.keywords.join(", ") : "";

  // Build optimized prompt for logo generation
  const prompt = `Professional company logo design for "${input.companyName}". ${input.description ? `Company: ${input.description}.` : ""} Style: ${styleDesc}. ${keywordsStr ? `Keywords: ${keywordsStr}.` : ""} Requirements: flat vector design, clean minimal aesthetic, scalable icon, white or transparent background, no text, no 3D effects, no gradients unless subtle, professional brand mark, high contrast, simple geometric shapes, suitable for app icon and print. Single centered logo mark only.`;

  return prompt;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const input: LogoRequest = await req.json();

    // Validate input
    if (!input.companyName || input.companyName.trim() === "") {
      return new Response(
        JSON.stringify({ error: "Company name is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const prompt = buildLogoPrompt(input);
    console.log("Generated prompt:", prompt);

    // Call Lovable AI Gateway with image generation model
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      throw new Error(`AI Gateway error [${response.status}]: ${errorText}`);
    }

    const data = await response.json();
    console.log("AI Gateway response received");

    // Extract image from response
    const imageData = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!imageData) {
      console.error("No image in response:", JSON.stringify(data));
      throw new Error("No image generated in response");
    }

    return new Response(
      JSON.stringify({
        success: true,
        imageUrl: imageData,
        prompt: prompt,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error generating logo:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
