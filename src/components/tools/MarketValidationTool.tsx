"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Target, Users, CheckCircle, AlertCircle, Loader2, BarChart3 } from "lucide-react";
import { useRouter } from "next/navigation";

export function MarketValidationTool() {
  const { isSignedIn, userId } = useAuth();
  const router = useRouter();
  const [businessIdea, setBusinessIdea] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validation, setValidation] = useState<any>(null);

  if (!isSignedIn) {
    router.push("/sign-in?redirect=/tools/market-validation");
    return null;
  }

  const handleValidation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessIdea.trim()) return;

    setIsValidating(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Validate this market opportunity: "${businessIdea}". Provide a detailed market validation analysis including: 1) Target market size, 2) Customer segments, 3) Market demand indicators, 4) Validation methods, 5) Risk factors. Format as JSON with these sections.`
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error === "limit_exceeded") {
          setError("Daily limit exceeded. Please upgrade your plan for more validations.");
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
        setValidation(parsed);
      } catch {
        setValidation({ content: result });
      }
    } catch (err) {
      console.error("Validation error:", err);
      setError(err instanceof Error ? err.message : "Failed to validate market");
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
            <TrendingUp className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            Market Validation
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Validate your market opportunity and identify target customer segments with AI-powered insights
          </p>
        </div>

        {/* Input Form */}
        <Card className="p-8 border-0 bg-gradient-to-r from-green-50/50 to-emerald-50/50 backdrop-blur-sm shadow-xl">
          <form onSubmit={handleValidation} className="space-y-6">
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
              disabled={isValidating || !businessIdea.trim()}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {isValidating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Validating Market...
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Validate Market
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

        {/* Validation Results */}
        {validation && (
          <Card className="p-8 border-0 bg-gradient-to-r from-green-50/50 to-emerald-50/50 backdrop-blur-sm shadow-xl">
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground">Market Validation Complete</h2>
              </div>
              
              {validation.targetMarketSize && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                    Target Market Size
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{validation.targetMarketSize}</p>
                </div>
              )}

              {validation.customerSegments && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-500" />
                    Customer Segments
                  </h3>
                  <div className="grid gap-3">
                    {Array.isArray(validation.customerSegments) ? 
                      validation.customerSegments.map((segment: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-sm p-3">
                          {segment}
                        </Badge>
                      )) : 
                      <p className="text-muted-foreground">{validation.customerSegments}</p>
                    }
                  </div>
                </div>
              )}

              {validation.marketDemandIndicators && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    Market Demand Indicators
                  </h3>
                  <div className="space-y-2">
                    {Array.isArray(validation.marketDemandIndicators) ? 
                      validation.marketDemandIndicators.map((indicator: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          {indicator}
                        </div>
                      )) : 
                      <p className="text-muted-foreground">{validation.marketDemandIndicators}</p>
                    }
                  </div>
                </div>
              )}

              {validation.validationMethods && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-blue-500" />
                    Validation Methods
                  </h3>
                  <div className="space-y-2">
                    {Array.isArray(validation.validationMethods) ? 
                      validation.validationMethods.map((method: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          {method}
                        </div>
                      )) : 
                      <p className="text-muted-foreground">{validation.validationMethods}</p>
                    }
                  </div>
                </div>
              )}

              {validation.riskFactors && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-500" />
                    Risk Factors
                  </h3>
                  <div className="space-y-2">
                    {Array.isArray(validation.riskFactors) ? 
                      validation.riskFactors.map((risk: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                          {risk}
                        </div>
                      )) : 
                      <p className="text-muted-foreground">{validation.riskFactors}</p>
                    }
                  </div>
                </div>
              )}

              {validation.content && !validation.targetMarketSize && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground">Validation Results</h3>
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg">
                      {validation.content}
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