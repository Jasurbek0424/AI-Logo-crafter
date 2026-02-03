import { LogoGenerator } from "@/components/LogoGenerator";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Sparkles, LogIn, LogOut, User } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  const { user, signOut, loading } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Logo Generator</h1>
                <p className="text-xs text-muted-foreground">AI-powered brand identity</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {loading ? null : user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline">{user.email}</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={signOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Link to="/auth">
                  <Button variant="outline" size="sm">
                    <LogIn className="h-4 w-4 mr-2" />
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 lg:py-12">
        {/* Hero Section */}
        <section className="text-center mb-10 lg:mb-14">
          <h2 className="text-3xl lg:text-4xl font-bold mb-3">
            Create Your Perfect Logo
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Generate 6 unique logo variations instantly using AI.
            Choose your style, colors, and save your favorites.
          </p>
        </section>

        {/* Logo Generator */}
        <LogoGenerator />

        {/* Tips Section */}
        <section className="mt-12 lg:mt-16 max-w-3xl mx-auto">
          <h3 className="text-lg font-semibold mb-4 text-center">Tips for Best Results</h3>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div className="bg-card/50 border border-border/50 rounded-lg p-4">
              <div className="font-medium mb-1">Be Specific</div>
              <p className="text-muted-foreground">
                Include industry-specific keywords like "fintech", "organic", or "luxury"
              </p>
            </div>
            <div className="bg-card/50 border border-border/50 rounded-lg p-4">
              <div className="font-medium mb-1">Choose Colors</div>
              <p className="text-muted-foreground">
                Select a color palette that matches your brand personality
              </p>
            </div>
            <div className="bg-card/50 border border-border/50 rounded-lg p-4">
              <div className="font-medium mb-1">Iterate</div>
              <p className="text-muted-foreground">
                Regenerate variations and save your favorites to history
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          Powered by AI • Logos generated are unique and royalty-free
        </div>
      </footer>
    </div>
  );
};

export default Index;
