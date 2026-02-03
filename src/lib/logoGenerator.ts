import { supabase } from "@/integrations/supabase/client";

export interface LogoGenerationParams {
  companyName: string;
  description: string;
  keywords: string[];
  style?: "modern" | "minimal" | "bold" | "elegant" | "playful" | "tech";
  colorPalette?: string;
  variationCount?: number;
}

export interface LogoGenerationResult {
  success: boolean;
  images?: string[];
  prompts?: string[];
  generatedCount?: number;
  error?: string;
}

export async function generateLogos(params: LogoGenerationParams): Promise<LogoGenerationResult> {
  try {
    const { data, error } = await supabase.functions.invoke("generate-logo", {
      body: {
        ...params,
        variationCount: params.variationCount || 6,
      },
    });

    if (error) {
      console.error("Edge function error:", error);
      return {
        success: false,
        error: error.message || "Failed to generate logos",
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
      images: data.images,
      prompts: data.prompts,
      generatedCount: data.generatedCount,
    };
  } catch (err) {
    console.error("Logo generation error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error occurred",
    };
  }
}

export async function saveLogoToHistory(params: {
  companyName: string;
  description: string;
  keywords: string[];
  style: string;
  colorPalette?: string;
  imageUrl: string;
  prompt?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const { error } = await supabase.from("logo_history").insert({
      user_id: user.id,
      company_name: params.companyName,
      description: params.description,
      keywords: params.keywords,
      style: params.style,
      color_palette: params.colorPalette || null,
      image_url: params.imageUrl,
      prompt: params.prompt || null,
    });

    if (error) {
      console.error("Failed to save logo:", error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error("Save logo error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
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
