import { supabase } from "@/integrations/supabase/client";

export interface LogoGenerationParams {
  companyName: string;
  description: string;
  keywords: string[];
  style?: "modern" | "minimal" | "bold" | "elegant" | "playful" | "tech";
}

export interface LogoGenerationResult {
  success: boolean;
  imageUrl?: string;
  prompt?: string;
  error?: string;
}

export async function generateLogo(params: LogoGenerationParams): Promise<LogoGenerationResult> {
  try {
    const { data, error } = await supabase.functions.invoke("generate-logo", {
      body: params,
    });

    if (error) {
      console.error("Edge function error:", error);
      return {
        success: false,
        error: error.message || "Failed to generate logo",
      };
    }

    if (data.error) {
      return {
        success: false,
        error: data.error,
      };
    }

    return {
      success: true,
      imageUrl: data.imageUrl,
      prompt: data.prompt,
    };
  } catch (err) {
    console.error("Logo generation error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error occurred",
    };
  }
}

export const LOGO_STYLES = [
  { value: "modern", label: "Modern", description: "Clean, contemporary design" },
  { value: "minimal", label: "Minimal", description: "Simple, essential elements" },
  { value: "bold", label: "Bold", description: "Strong, impactful presence" },
  { value: "elegant", label: "Elegant", description: "Sophisticated, refined look" },
  { value: "playful", label: "Playful", description: "Fun, friendly aesthetic" },
  { value: "tech", label: "Tech", description: "Futuristic, innovative feel" },
] as const;

export type LogoStyle = typeof LOGO_STYLES[number]["value"];
