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
  colorPalette?: string;
  variationCount?: number;
}

const colorPrompts: Record<string, string> = {
  "blue-corporate": "blue color scheme, corporate blue tones",
  "green-nature": "green color scheme, natural green tones",
  "purple-creative": "purple color scheme, creative violet tones",
  "red-bold": "red color scheme, bold crimson tones",
  "orange-warm": "orange color scheme, warm amber tones",
  "teal-modern": "teal color scheme, modern cyan tones",
  "monochrome": "black and white, monochrome, grayscale",
  "gradient-sunset": "gradient colors from orange to pink to purple",
};

function buildLogoPrompt(input: LogoRequest, variationIndex: number): string {
  const styleDescriptions: Record<string, string> = {
    modern: "modern, contemporary, sleek, clean lines",
    minimal: "minimalist, simple, clean, essential, sparse",
    bold: "bold, strong, impactful, high contrast, striking",
    elegant: "elegant, sophisticated, refined, luxurious, premium",
    playful: "playful, fun, colorful, friendly, approachable",
    tech: "tech, futuristic, digital, innovative, cutting-edge",
  };

  const variationHints = [
    "abstract geometric shapes",
    "letter-based monogram design",
    "symbolic icon representing the brand",
    "negative space creative design",
    "circular or badge style",
    "angular sharp modern design",
  ];

  const style = input.style || "modern";
  const styleDesc = styleDescriptions[style];
  const keywordsStr = input.keywords.length > 0 ? input.keywords.join(", ") : "";
  const colorDesc = input.colorPalette && input.colorPalette !== "auto" 
    ? colorPrompts[input.colorPalette] || "" 
    : "";
  const variationHint = variationHints[variationIndex % variationHints.length];

  const prompt = `Professional company logo design for "${input.companyName}". ${input.description ? `Company: ${input.description}.` : ""} Style: ${styleDesc}, ${variationHint}. ${keywordsStr ? `Keywords: ${keywordsStr}.` : ""} ${colorDesc ? `Colors: ${colorDesc}.` : ""} Requirements: flat vector design, clean minimal aesthetic, scalable icon, white or transparent background, no text, no 3D effects, no gradients unless subtle, professional brand mark, high contrast, simple geometric shapes, suitable for app icon and print. Single centered logo mark only.`;

  return prompt;
}

async function generateSingleLogo(
  prompt: string,
  apiKey: string
): Promise<string | null> {
  try {
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image",
        messages: [{ role: "user", content: prompt }],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      console.error("AI Gateway error:", response.status);
      return null;
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.images?.[0]?.image_url?.url || null;
  } catch (error) {
    console.error("Error generating logo:", error);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const input: LogoRequest = await req.json();

    if (!input.companyName || input.companyName.trim() === "") {
      return new Response(
        JSON.stringify({ error: "Company name is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const variationCount = input.variationCount || 6;
    const prompts = Array.from({ length: variationCount }, (_, i) => 
      buildLogoPrompt(input, i)
    );

    console.log(`Generating ${variationCount} logo variations...`);

    // Generate all variations in parallel
    const results = await Promise.all(
      prompts.map((prompt) => generateSingleLogo(prompt, LOVABLE_API_KEY))
    );

    const successfulImages = results.filter((r): r is string => r !== null);

    if (successfulImages.length === 0) {
      throw new Error("Failed to generate any logos");
    }

    console.log(`Successfully generated ${successfulImages.length}/${variationCount} logos`);

    return new Response(
      JSON.stringify({
        success: true,
        images: successfulImages,
        prompts: prompts,
        generatedCount: successfulImages.length,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error generating logos:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
