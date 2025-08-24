"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Scale, Target, Users, CheckCircle, AlertCircle, Loader2, BarChart3 } from "lucide-react";
import { useRouter } from "next/navigation";

export function PlanComparatorTool() {
  const { isSignedIn, userId } = useAuth();
  const router = useRouter();
  const [planA, setPlanA] = useState("");
  const [planB, setPlanB] = useState("");
  const [comparisonCriteria, setComparisonCriteria] = useState("");
  const [isComparing, setIsComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<any>(null);

  if (!isSignedIn) {
    router.push("/sign-in?redirect=/tools/plan-comparator");
    return null;
  }

  const handleComparison = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planA.trim() || !planB.trim()) return;

    setIsComparing(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Compare these two business plans side-by-side: Plan A: "${planA}" vs Plan B: "${planB}". Focus on: ${comparisonCriteria || "market opportunity, competitive advantage, scalability, financial viability, and risk factors"}. Provide a detailed comparison including: 1) Market analysis comparison, 2) Competitive positioning, 3) Financial projections, 4) Risk assessment, 5) Recommendation. Format as JSON with these sections.`
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error === "limit_exceeded") {
          setError("Daily limit exceeded. Please upgrade your plan for more comparisons.");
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
        setComparison(parsed);
      } catch {
        setComparison({ content: result });
      }
    } catch (err) {
      console.error("Comparison error:", err);
      setError(err instanceof Error ? err.message : "Failed to compare plans");
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
            <Scale className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent">
            Plan Comparator
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Compare different strategic approaches side-by-side with AI-powered analysis
          </p>
        </div>

        {/* Input Form */}
        <Card className="p-8 border-0 bg-gradient-to-r from-amber-50/50 to-yellow-50/50 backdrop-blur-sm shadow-xl">
          <form onSubmit={handleComparison} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="planA" className="block text-sm font-medium text-foreground mb-2">
                  Plan A
                </label>
                <Textarea
                  id="planA"
                  value={planA}
                  onChange={(e) => setPlanA(e.target.value)}
                  placeholder="Describe your first business plan or strategy..."
                  className="min-h-[120px] resize-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="planB" className="block text-sm font-medium text-foreground mb-2">
                  Plan B
                </label>
                <Textarea
                  id="planB"
                  value={planB}
                  onChange={(e) => setPlanB(e.target.value)}
                  placeholder="Describe your second business plan or strategy..."
                  className="min-h-[120px] resize-none"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="comparisonCriteria" className="block text-sm font-medium text-foreground mb-2">
                Comparison Criteria (Optional)
              </label>
              <Textarea
                id="comparisonCriteria"
                value={comparisonCriteria}
                onChange={(e) => setComparisonCriteria(e.target.value)}
                placeholder="e.g., market opportunity, competitive advantage, scalability, financial viability, risk factors..."
                className="min-h-[80px] resize-none"
              />
            </div>
            <Button
              type="submit"
              disabled={isComparing || !planA.trim() || !planB.trim()}
              className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {isComparing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Comparing Plans...
                </>
              ) : (
                <>
                  <Scale className="w-4 h-4 mr-2" />
                  Compare Plans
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

        {/* Comparison Results */}
        {comparison && (
          <Card className="p-8 border-0 bg-gradient-to-r from-amber-50/50 to-yellow-50/50 backdrop-blur-sm shadow-xl">
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground">Plan Comparison Complete</h2>
              </div>
              
              {comparison.marketAnalysisComparison && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                    Market Analysis Comparison
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50/50 rounded-lg border border-blue-200/50">
                      <h4 className="font-semibold text-blue-800 mb-2">Plan A</h4>
                      <p className="text-sm text-blue-700">{comparison.marketAnalysisComparison.planA || "Analysis not available"}</p>
                    </div>
                    <div className="p-4 bg-green-50/50 rounded-lg border border-green-200/50">
                      <h4 className="font-semibold text-green-800 mb-2">Plan B</h4>
                      <p className="text-sm text-green-700">{comparison.marketAnalysisComparison.planB || "Analysis not available"}</p>
                    </div>
                  </div>
                </div>
              )}

              {comparison.competitivePositioning && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Target className="w-5 h-5 text-purple-500" />
                    Competitive Positioning
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-purple-50/50 rounded-lg border border-purple-200/50">
                      <h4 className="font-semibold text-purple-800 mb-2">Plan A</h4>
                      <p className="text-sm text-purple-700">{comparison.competitivePositioning.planA || "Analysis not available"}</p>
                    </div>
                    <div className="p-4 bg-pink-50/50 rounded-lg border border-pink-200/50">
                      <h4 className="font-semibold text-pink-800 mb-2">Plan B</h4>
                      <p className="text-sm text-pink-700">{comparison.competitivePositioning.planB || "Analysis not available"}</p>
                    </div>
                  </div>
                </div>
              )}

              {comparison.financialProjections && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-500" />
                    Financial Projections
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50/50 rounded-lg border border-green-200/50">
                      <h4 className="font-semibold text-green-800 mb-2">Plan A</h4>
                      <p className="text-sm text-green-700">{comparison.financialProjections.planA || "Analysis not available"}</p>
                    </div>
                    <div className="p-4 bg-emerald-50/50 rounded-lg border border-emerald-200/50">
                      <h4 className="font-semibold text-emerald-800 mb-2">Plan B</h4>
                      <p className="text-sm text-emerald-700">{comparison.financialProjections.planB || "Analysis not available"}</p>
                    </div>
                  </div>
                </div>
              )}

              {comparison.riskAssessment && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-500" />
                    Risk Assessment
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-orange-50/50 rounded-lg border border-orange-200/50">
                      <h4 className="font-semibold text-orange-800 mb-2">Plan A</h4>
                      <p className="text-sm text-orange-700">{comparison.riskAssessment.planA || "Analysis not available"}</p>
                    </div>
                    <div className="p-4 bg-red-50/50 rounded-lg border border-red-200/50">
                      <h4 className="font-semibold text-red-800 mb-2">Plan B</h4>
                      <p className="text-sm text-red-700">{comparison.riskAssessment.planB || "Analysis not available"}</p>
                    </div>
                  </div>
                </div>
              )}

              {comparison.recommendation && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Recommendation
                  </h3>
                  <p className="text-muted-foreground leading-relaxed font-medium">{comparison.recommendation}</p>
                </div>
              )}

              {comparison.content && !comparison.marketAnalysisComparison && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground">Comparison Results</h3>
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg">
                      {comparison.content}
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