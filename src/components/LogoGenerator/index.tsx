import { useState } from "react";
import { LogoForm } from "./LogoForm";
import { LogoDisplay } from "./LogoDisplay";
import { generateLogo, type LogoStyle } from "@/lib/logoGenerator";
import { toast } from "sonner";

interface GenerationState {
  imageUrl: string | null;
  prompt: string | null;
  lastParams: {
    companyName: string;
    description: string;
    keywords: string[];
    style: LogoStyle;
  } | null;
}

export function LogoGenerator() {
  const [isLoading, setIsLoading] = useState(false);
  const [state, setState] = useState<GenerationState>({
    imageUrl: null,
    prompt: null,
    lastParams: null,
  });

  const handleGenerate = async (params: {
    companyName: string;
    description: string;
    keywords: string[];
    style: LogoStyle;
  }) => {
    setIsLoading(true);
    setState((prev) => ({ ...prev, lastParams: params }));

    try {
      const result = await generateLogo(params);

      if (result.success && result.imageUrl) {
        setState({
          imageUrl: result.imageUrl,
          prompt: result.prompt || null,
          lastParams: params,
        });
        toast.success("Logo generated successfully!");
      } else {
        toast.error(result.error || "Failed to generate logo");
      }
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (state.lastParams) {
      handleGenerate(state.lastParams);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
      <LogoForm onGenerate={handleGenerate} isLoading={isLoading} />
      <LogoDisplay
        imageUrl={state.imageUrl}
        isLoading={isLoading}
        onRegenerate={handleRegenerate}
        prompt={state.prompt || undefined}
      />
    </div>
  );
}
