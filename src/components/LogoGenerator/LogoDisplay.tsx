import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, RefreshCw, Image as ImageIcon } from "lucide-react";

interface LogoDisplayProps {
  imageUrl: string | null;
  isLoading: boolean;
  onRegenerate: () => void;
  prompt?: string;
}

export function LogoDisplay({ imageUrl, isLoading, onRegenerate, prompt }: LogoDisplayProps) {
  const handleDownload = async () => {
    if (!imageUrl) return;

    try {
      // Handle base64 data URLs
      if (imageUrl.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = imageUrl;
        link.download = `logo-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Handle regular URLs
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `logo-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-primary" />
          Generated Logo
        </CardTitle>
        <CardDescription>
          Your AI-generated logo preview
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Logo Preview Area */}
        <div className="relative aspect-square w-full max-w-md mx-auto rounded-xl border-2 border-dashed border-border bg-background/80 flex items-center justify-center overflow-hidden">
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <Skeleton className="h-48 w-48 rounded-xl" />
              <p className="text-sm text-muted-foreground animate-pulse">
                Creating your logo...
              </p>
            </div>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt="Generated logo"
              className="w-full h-full object-contain p-4"
            />
          ) : (
            <div className="flex flex-col items-center gap-3 text-muted-foreground p-8 text-center">
              <ImageIcon className="h-16 w-16 opacity-30" />
              <p className="text-sm">
                Fill in the form and click "Generate Logo" to create your unique logo
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        {imageUrl && !isLoading && (
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onRegenerate}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Regenerate
            </Button>
            <Button onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Download PNG
            </Button>
          </div>
        )}

        {/* Prompt Display */}
        {prompt && !isLoading && (
          <details className="mt-4">
            <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
              View generation prompt
            </summary>
            <p className="mt-2 text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
              {prompt}
            </p>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
