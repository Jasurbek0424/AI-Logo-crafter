import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LOGO_STYLES, type LogoStyle } from "@/lib/logoGenerator";
import { ColorPalette } from "./ColorPalette";
import { Loader2, Plus, X, Sparkles } from "lucide-react";

interface LogoFormProps {
  onGenerate: (data: {
    companyName: string;
    description: string;
    keywords: string[];
    style: LogoStyle;
    colorPalette: string;
  }) => void;
  isLoading: boolean;
}

export function LogoForm({ onGenerate, isLoading }: LogoFormProps) {
  const [companyName, setCompanyName] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [selectedStyle, setSelectedStyle] = useState<LogoStyle>("modern");
  const [selectedPalette, setSelectedPalette] = useState("auto");

  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim().toLowerCase();
    if (trimmed && !keywords.includes(trimmed) && keywords.length < 8) {
      setKeywords([...keywords, trimmed]);
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    
    onGenerate({
      companyName: companyName.trim(),
      description: description.trim(),
      keywords,
      style: selectedStyle,
      colorPalette: selectedPalette,
    });
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Logo Details
        </CardTitle>
        <CardDescription>
          Enter your company information to generate 6 unique logo variations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Company Name */}
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name *</Label>
            <Input
              id="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., TechFlow, Bloom Health, Nova Finance"
              disabled={isLoading}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Company Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what your company does..."
              rows={2}
              disabled={isLoading}
            />
          </div>

          {/* Keywords */}
          <div className="space-y-2">
            <Label htmlFor="keywords">Style Keywords</Label>
            <div className="flex gap-2">
              <Input
                id="keywords"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add keywords (press Enter)"
                disabled={isLoading || keywords.length >= 8}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleAddKeyword}
                disabled={isLoading || !keywordInput.trim() || keywords.length >= 8}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {keywords.map((keyword) => (
                  <Badge key={keyword} variant="secondary" className="pl-2 pr-1 py-1">
                    {keyword}
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(keyword)}
                      className="ml-1 hover:text-destructive"
                      disabled={isLoading}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Color Palette */}
          <ColorPalette
            selected={selectedPalette}
            onSelect={setSelectedPalette}
            disabled={isLoading}
          />

          {/* Style Selection */}
          <div className="space-y-2">
            <Label>Logo Style</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {LOGO_STYLES.map((style) => (
                <button
                  key={style.value}
                  type="button"
                  onClick={() => setSelectedStyle(style.value)}
                  disabled={isLoading}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedStyle === style.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/50 hover:bg-accent/50"
                  }`}
                >
                  <div className="font-medium text-sm">{style.label}</div>
                  <div className="text-xs text-muted-foreground">{style.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isLoading || !companyName.trim()}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating 6 Logos...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate 6 Variations
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
