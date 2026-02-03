import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface ColorPaletteOption {
  value: string;
  label: string;
  colors: string[];
  description: string;
}

export const COLOR_PALETTES: ColorPaletteOption[] = [
  {
    value: "auto",
    label: "AI Choice",
    colors: ["#6366f1", "#ec4899", "#10b981", "#f59e0b"],
    description: "Let AI pick the best colors",
  },
  {
    value: "blue-corporate",
    label: "Corporate Blue",
    colors: ["#1e40af", "#3b82f6", "#60a5fa"],
    description: "Professional, trustworthy",
  },
  {
    value: "green-nature",
    label: "Nature Green",
    colors: ["#166534", "#22c55e", "#86efac"],
    description: "Organic, sustainable",
  },
  {
    value: "purple-creative",
    label: "Creative Purple",
    colors: ["#7c3aed", "#a855f7", "#c4b5fd"],
    description: "Innovative, artistic",
  },
  {
    value: "red-bold",
    label: "Bold Red",
    colors: ["#b91c1c", "#ef4444", "#fca5a5"],
    description: "Energetic, powerful",
  },
  {
    value: "orange-warm",
    label: "Warm Orange",
    colors: ["#c2410c", "#f97316", "#fdba74"],
    description: "Friendly, approachable",
  },
  {
    value: "teal-modern",
    label: "Modern Teal",
    colors: ["#0d9488", "#14b8a6", "#5eead4"],
    description: "Fresh, contemporary",
  },
  {
    value: "monochrome",
    label: "Monochrome",
    colors: ["#18181b", "#52525b", "#a1a1aa"],
    description: "Classic, timeless",
  },
  {
    value: "gradient-sunset",
    label: "Sunset Gradient",
    colors: ["#f97316", "#ec4899", "#8b5cf6"],
    description: "Vibrant, modern",
  },
];

interface ColorPaletteProps {
  selected: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
}

export function ColorPalette({ selected, onSelect, disabled }: ColorPaletteProps) {
  return (
    <div className="space-y-2">
      <Label>Color Palette</Label>
      <div className="grid grid-cols-3 gap-2">
        {COLOR_PALETTES.map((palette) => (
          <button
            key={palette.value}
            type="button"
            onClick={() => onSelect(palette.value)}
            disabled={disabled}
            className={cn(
              "p-2 rounded-lg border text-left transition-all",
              selected === palette.value
                ? "border-primary bg-primary/10"
                : "border-border hover:border-primary/50 hover:bg-accent/50"
            )}
          >
            <div className="flex gap-1 mb-1.5">
              {palette.colors.map((color, i) => (
                <div
                  key={i}
                  className="h-4 w-4 rounded-full border border-border/50"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="text-xs font-medium truncate">{palette.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function getColorPrompt(palette: string): string {
  const found = COLOR_PALETTES.find((p) => p.value === palette);
  if (!found || palette === "auto") return "";

  const colorNames: Record<string, string> = {
    "blue-corporate": "blue color scheme, corporate blue tones",
    "green-nature": "green color scheme, natural green tones",
    "purple-creative": "purple color scheme, creative violet tones",
    "red-bold": "red color scheme, bold crimson tones",
    "orange-warm": "orange color scheme, warm amber tones",
    "teal-modern": "teal color scheme, modern cyan tones",
    "monochrome": "black and white, monochrome, grayscale",
    "gradient-sunset": "gradient colors from orange to pink to purple",
  };

  return colorNames[palette] || "";
}
