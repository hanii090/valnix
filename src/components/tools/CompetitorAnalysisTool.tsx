"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Target, Users, TrendingUp, AlertCircle, Loader2, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function CompetitorAnalysisTool() {
  const { isSignedIn, userId } = useAuth();
  const router = useRouter();
  const [businessIdea, setBusinessIdea] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);

  if (!isSignedIn) {
    router.push("/sign-in?redirect=/tools/competitor-analysis");
    return null;
  }

  const handleAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessIdea.trim()) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Analyze the competitive landscape for this business idea: "${businessIdea}". Provide a detailed competitor analysis including: 1) Direct competitors, 2) Indirect competitors, 3) Market positioning, 4) Competitive advantages, 5) Market opportunities. Format as JSON with these sections.`
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error === "limit_exceeded") {
          setError("Daily limit exceeded. Please upgrade your plan for more analyses.");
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
        setAnalysis(parsed);
      } catch {
        setAnalysis({ content: result });
      }
    } catch (err) {
      console.error("Analysis error:", err);
      setError(err instanceof Error ? err.message : "Failed to analyze competitors");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
            <BarChart3 className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Competitor Analysis
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Analyze your competitive landscape and identify market opportunities with AI-powered insights
          </p>
        </div>

        {/* Input Form */}
        <Card className="p-8 border-0 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 backdrop-blur-sm shadow-xl">
          <form onSubmit={handleAnalysis} className="space-y-6">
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
            <Button
              type="submit"
              disabled={isAnalyzing || !businessIdea.trim()}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Competitors...
                </>
              ) : (
                <>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analyze Competition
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

        {/* Analysis Results */}
        {analysis && (
          <Card className="p-8 border-0 bg-gradient-to-r from-green-50/50 to-emerald-50/50 backdrop-blur-sm shadow-xl">
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground">Competitor Analysis Complete</h2>
              </div>
              
              {analysis.directCompetitors && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Target className="w-5 h-5 text-red-500" />
                    Direct Competitors
                  </h3>
                  <div className="grid gap-3">
                    {Array.isArray(analysis.directCompetitors) ? 
                      analysis.directCompetitors.map((comp: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-sm p-3">
                          {comp}
                        </Badge>
                      )) : 
                      <p className="text-muted-foreground">{analysis.directCompetitors}</p>
                    }
                  </div>
                </div>
              )}

              {analysis.indirectCompetitors && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-orange-500" />
                    Indirect Competitors
                  </h3>
                  <div className="grid gap-3">
                    {Array.isArray(analysis.indirectCompetitors) ? 
                      analysis.indirectCompetitors.map((comp: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-sm p-3">
                          {comp}
                        </Badge>
                      )) : 
                      <p className="text-muted-foreground">{analysis.indirectCompetitors}</p>
                    }
                  </div>
                </div>
              )}

              {analysis.marketPositioning && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    Market Positioning
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{analysis.marketPositioning}</p>
                </div>
              )}

              {analysis.competitiveAdvantages && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Competitive Advantages
                  </h3>
                  <div className="space-y-2">
                    {Array.isArray(analysis.competitiveAdvantages) ? 
                      analysis.competitiveAdvantages.map((adv: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          {adv}
                        </div>
                      )) : 
                      <p className="text-muted-foreground">{analysis.competitiveAdvantages}</p>
                    }
                  </div>
                </div>
              )}

              {analysis.marketOpportunities && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-500" />
                    Market Opportunities
                  </h3>
                  <div className="space-y-2">
                    {Array.isArray(analysis.marketOpportunities) ? 
                      analysis.marketOpportunities.map((opp: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          {opp}
                        </div>
                      )) : 
                      <p className="text-muted-foreground">{analysis.marketOpportunities}</p>
                    }
                  </div>
                </div>
              )}

              {analysis.content && !analysis.directCompetitors && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground">Analysis Results</h3>
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg">
                      {analysis.content}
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