import { useState } from "react";
import { LogoForm } from "./LogoForm";
import { VariationsDisplay } from "./VariationsDisplay";
import { LogoHistory } from "./LogoHistory";
import { generateLogos, saveLogoToHistory, type LogoStyle } from "@/lib/logoGenerator";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface GenerationParams {
  companyName: string;
  description: string;
  keywords: string[];
  style: LogoStyle;
  colorPalette: string;
}

export function LogoGenerator() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [variations, setVariations] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [lastParams, setLastParams] = useState<GenerationParams | null>(null);
  const [historyRefresh, setHistoryRefresh] = useState(0);

  const handleGenerate = async (params: GenerationParams) => {
    setIsLoading(true);
    setVariations([]);
    setSelectedIndex(null);
    setLastParams(params);

    try {
      const result = await generateLogos({
        ...params,
        variationCount: 6,
      });

      if (result.success && result.images && result.images.length > 0) {
        setVariations(result.images);
        toast.success(`Generated ${result.images.length} logo variations!`);
      } else {
        toast.error(result.error || "Failed to generate logos");
      }
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (lastParams) {
      handleGenerate(lastParams);
    }
  };

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `${lastParams?.companyName || "logo"}-variation-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Logo downloaded!");
  };

  const handleSave = async (imageUrl: string) => {
    if (!user) {
      toast.error("Please sign in to save logos");
      return;
    }

    if (!lastParams) return;

    const result = await saveLogoToHistory({
      companyName: lastParams.companyName,
      description: lastParams.description,
      keywords: lastParams.keywords,
      style: lastParams.style,
      colorPalette: lastParams.colorPalette,
      imageUrl,
    });

    if (result.success) {
      toast.success("Logo saved to history!");
      setHistoryRefresh((prev) => prev + 1);
    } else {
      toast.error(result.error || "Failed to save logo");
    }
  };

  const handleHistorySelect = (imageUrl: string) => {
    // Download the selected historical logo
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = "logo.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Logo downloaded!");
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <LogoForm onGenerate={handleGenerate} isLoading={isLoading} />
        <div className="space-y-6">
          <VariationsDisplay
            variations={variations}
            isLoading={isLoading}
            selectedIndex={selectedIndex}
            onSelect={setSelectedIndex}
            onRegenerate={handleRegenerate}
            onDownload={handleDownload}
            onSave={handleSave}
          />
          <LogoHistory onSelect={handleHistorySelect} refreshTrigger={historyRefresh} />
        </div>
      </div>
    </div>
  );
}
