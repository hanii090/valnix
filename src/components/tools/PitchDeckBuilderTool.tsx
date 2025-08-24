"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Presentation, Target, Users, CheckCircle, AlertCircle, Loader2, FileText } from "lucide-react";
import { useRouter } from "next/navigation";

export function PitchDeckBuilderTool() {
  const { isSignedIn, userId } = useAuth();
  const router = useRouter();
  const [businessIdea, setBusinessIdea] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [isBuilding, setIsBuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pitchDeck, setPitchDeck] = useState<any>(null);

  if (!isSignedIn) {
    router.push("/sign-in?redirect=/tools/pitch-deck-builder");
    return null;
  }

  const handleBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessIdea.trim()) return;

    setIsBuilding(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Create a comprehensive pitch deck outline for this business idea: "${businessIdea}". Target audience: ${targetAudience || "general investors"}. Provide slide-by-slide content including: 1) Title slide, 2) Problem, 3) Solution, 4) Market size, 5) Business model, 6) Go-to-market strategy, 7) Competition, 8) Financial projections, 9) Team, 10) Ask/Next steps. Format as JSON with these sections.`
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error === "limit_exceeded") {
          setError("Daily limit exceeded. Please upgrade your plan for more pitch deck generations.");
          return;
        }
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let result = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        result += chunk;
      }

      try {
        // Try to parse as JSON, fallback to text
        const parsed = JSON.parse(result);
        setPitchDeck(parsed);
      } catch {
        setPitchDeck({ content: result });
      }
    } catch (err) {
      console.error("Pitch deck building error:", err);
      setError(err instanceof Error ? err.message : "Failed to build pitch deck");
    } finally {
      setIsBuilding(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-gradient-to-br from-fuchsia-500 to-violet-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
            <Presentation className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
            Pitch Deck Builder
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Generate slide-by-slide pitch deck content with AI suggestions and structured outlines
          </p>
        </div>

        {/* Input Form */}
        <Card className="p-8 border-0 bg-gradient-to-r from-fuchsia-50/50 to-violet-50/50 backdrop-blur-sm shadow-xl">
          <form onSubmit={handleBuild} className="space-y-6">
            <div>
              <label htmlFor="businessIdea" className="block text-sm font-medium text-foreground mb-2">
                Describe Your Business Idea
              </label>
              <Textarea
                id="businessIdea"
                value={businessIdea}
                onChange={(e) => setBusinessIdea(e.target.value)}
                placeholder="Describe your business idea, product, or service in detail..."
                className="min-h-[120px] resize-none"
                required
              />
            </div>
            <div>
              <label htmlFor="targetAudience" className="block text-sm font-medium text-foreground mb-2">
                Target Audience (Optional)
              </label>
              <Textarea
                id="targetAudience"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g., Angel investors, VCs, potential customers, partners..."
                className="min-h-[80px] resize-none"
              />
            </div>
            <Button
              type="submit"
              disabled={isBuilding || !businessIdea.trim()}
              className="w-full bg-gradient-to-r from-fuchsia-500 to-violet-500 hover:from-fuchsia-600 hover:to-violet-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {isBuilding ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Building Pitch Deck...
                </>
              ) : (
                <>
                  <Presentation className="w-4 h-4 mr-2" />
                  Build Pitch Deck
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Error Display */}
        {error && (
          <Card className="p-6 border-0 bg-gradient-to-r from-red-500/10 to-red-600/10 backdrop-blur-sm shadow-xl">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-red-800 mb-2 text-lg">⚠️ Error</h4>
                <p className="text-red-700 leading-relaxed">{error}</p>
                {error.includes("limit exceeded") && (
                  <Button
                    onClick={() => router.push("/pricing")}
                    className="mt-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0"
                  >
                    Upgrade Plan
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Pitch Deck Results */}
        {pitchDeck && (
          <Card className="p-8 border-0 bg-gradient-to-r from-fuchsia-50/50 to-violet-50/50 backdrop-blur-sm shadow-xl">
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground">Pitch Deck Built Successfully</h2>
              </div>
              
              {pitchDeck.titleSlide && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <FileText className="w-5 h-5 text-fuchsia-500" />
                    Slide 1: Title Slide
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.titleSlide}</p>
                </div>
              )}

              {pitchDeck.problem && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    Slide 2: Problem
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.problem}</p>
                </div>
              )}

              {pitchDeck.solution && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Slide 3: Solution
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.solution}</p>
                </div>
              )}

              {pitchDeck.marketSize && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-500" />
                    Slide 4: Market Size
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.marketSize}</p>
                </div>
              )}

              {pitchDeck.businessModel && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-500" />
                    Slide 5: Business Model
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.businessModel}</p>
                </div>
              )}

              {pitchDeck.goToMarketStrategy && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Target className="w-5 h-5 text-orange-500" />
                    Slide 6: Go-to-Market Strategy
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.goToMarketStrategy}</p>
                </div>
              )}

              {pitchDeck.competition && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                    Slide 7: Competition
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.competition}</p>
                </div>
              )}

              {pitchDeck.financialProjections && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-500" />
                    Slide 8: Financial Projections
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.financialProjections}</p>
                </div>
              )}

              {pitchDeck.team && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    Slide 9: Team
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitchDeck.team}</p>
                </div>
              )}

              {pitchDeck.ask && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Target className="w-5 h-5 text-violet-500" />
                    Slide 10: Ask/Next Steps
                  </h3>
                  <p className="text-muted-foreground leading-relaxed font-medium">{pitchDeck.ask}</p>
                </div>
              )}

              {pitchDeck.content && !pitchDeck.titleSlide && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground">Generated Pitch Deck</h3>
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg">
                      {pitchDeck.content}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}