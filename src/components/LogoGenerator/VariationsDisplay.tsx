import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, RefreshCw, Check, Images } from "lucide-react";
import { cn } from "@/lib/utils";

interface VariationsDisplayProps {
  variations: string[];
  isLoading: boolean;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  onRegenerate: () => void;
  onDownload: (imageUrl: string, index: number) => void;
  onSave: (imageUrl: string) => void;
}

export function VariationsDisplay({
  variations,
  isLoading,
  selectedIndex,
  onSelect,
  onRegenerate,
  onDownload,
  onSave,
}: VariationsDisplayProps) {
  const hasVariations = variations.length > 0;

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Images className="h-4 w-4 text-primary" />
          Generated Logos
        </CardTitle>
        {hasVariations && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRegenerate}
            disabled={isLoading}
          >
            <RefreshCw className={cn("h-3.5 w-3.5 mr-1", isLoading && "animate-spin")} />
            Regenerate
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-square relative">
                <Skeleton className="w-full h-full rounded-lg" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-xs text-muted-foreground">
                    {i + 1}/6
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : !hasVariations ? (
          <div className="aspect-[2/1] rounded-lg border-2 border-dashed border-border flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <Images className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Fill in the form and generate logos</p>
              <p className="text-xs mt-1">6 unique variations will appear here</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {variations.map((imageUrl, index) => (
                <div
                  key={index}
                  className={cn(
                    "group relative aspect-square rounded-lg border-2 overflow-hidden bg-muted/30 cursor-pointer transition-all",
                    selectedIndex === index
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border/50 hover:border-primary/50"
                  )}
                  onClick={() => onSelect(index)}
                >
                  <img
                    src={imageUrl}
                    alt={`Logo variation ${index + 1}`}
                    className="w-full h-full object-contain"
                  />
                  {selectedIndex === index && (
                    <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex justify-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 text-xs px-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownload(imageUrl, index);
                      }}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                  </div>
                  <div className="absolute top-2 left-2 text-xs font-medium bg-background/80 px-1.5 py-0.5 rounded">
                    #{index + 1}
                  </div>
                </div>
              ))}
            </div>

            {selectedIndex !== null && (
              <div className="mt-4 flex justify-center">
                <Button onClick={() => onSave(variations[selectedIndex])}>
                  <Check className="h-4 w-4 mr-2" />
                  Save Selected Logo
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
