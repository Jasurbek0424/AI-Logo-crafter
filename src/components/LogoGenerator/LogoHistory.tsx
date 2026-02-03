import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { History, Trash2, Download } from "lucide-react";
import { toast } from "sonner";

interface LogoHistoryItem {
  id: string;
  company_name: string;
  style: string;
  color_palette: string | null;
  image_url: string;
  created_at: string;
}

interface LogoHistoryProps {
  onSelect?: (imageUrl: string) => void;
  refreshTrigger?: number;
}

export function LogoHistory({ onSelect, refreshTrigger }: LogoHistoryProps) {
  const { user } = useAuth();
  const [logos, setLogos] = useState<LogoHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    if (!user) {
      setLogos([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("logo_history")
      .select("id, company_name, style, color_palette, image_url, created_at")
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("Failed to fetch logo history:", error);
    } else {
      setLogos(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, [user, refreshTrigger]);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("logo_history").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete logo");
    } else {
      setLogos((prev) => prev.filter((l) => l.id !== id));
      toast.success("Logo deleted");
    }
  };

  const handleDownload = (imageUrl: string, companyName: string) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `${companyName.toLowerCase().replace(/\s+/g, "-")}-logo.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!user) {
    return (
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" />
            Logo History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Sign in to save and view your logo history
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4" />
          Logo History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="grid grid-cols-3 gap-2">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-lg" />
            ))}
          </div>
        ) : logos.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No logos generated yet
          </p>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="grid grid-cols-3 gap-2">
              {logos.map((logo) => (
                <div
                  key={logo.id}
                  className="group relative aspect-square rounded-lg border border-border/50 overflow-hidden bg-muted/30"
                >
                  <img
                    src={logo.image_url}
                    alt={logo.company_name}
                    className="w-full h-full object-contain cursor-pointer"
                    onClick={() => onSelect?.(logo.image_url)}
                  />
                  <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() => handleDownload(logo.image_url, logo.company_name)}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(logo.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-1 bg-background/80 text-[10px] truncate text-center">
                    {logo.company_name}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
