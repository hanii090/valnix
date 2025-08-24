"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PenTool, Target, Users, CheckCircle, AlertCircle, Loader2, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";

export function PitchGeneratorTool() {
  const { isSignedIn, userId } = useAuth();
  const router = useRouter();
  const [businessIdea, setBusinessIdea] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pitch, setPitch] = useState<any>(null);

  if (!isSignedIn) {
    router.push("/sign-in?redirect=/tools/pitch-generator");
    return null;
  }

  const handleGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessIdea.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Generate a compelling pitch for this business idea: "${businessIdea}". Target audience: ${targetAudience || "general investors"}. Provide a structured pitch including: 1) Hook/Opening, 2) Problem statement, 3) Solution, 4) Market opportunity, 5) Business model, 6) Call to action. Format as JSON with these sections.`
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error === "limit_exceeded") {
          setError("Daily limit exceeded. Please upgrade your plan for more pitch generations.");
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
        setPitch(parsed);
      } catch {
        setPitch({ content: result });
      }
    } catch (err) {
      console.error("Pitch generation error:", err);
      setError(err instanceof Error ? err.message : "Failed to generate pitch");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
            <PenTool className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            Pitch Generator
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Create compelling investor pitches and presentation materials with AI-powered insights
          </p>
        </div>

        {/* Input Form */}
        <Card className="p-8 border-0 bg-gradient-to-r from-orange-50/50 to-red-50/50 backdrop-blur-sm shadow-xl">
          <form onSubmit={handleGeneration} className="space-y-6">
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
              disabled={isGenerating || !businessIdea.trim()}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Pitch...
                </>
              ) : (
                <>
                  <PenTool className="w-4 h-4 mr-2" />
                  Generate Pitch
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

        {/* Pitch Results */}
        {pitch && (
          <Card className="p-8 border-0 bg-gradient-to-r from-orange-50/50 to-red-50/50 backdrop-blur-sm shadow-xl">
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground">Pitch Generated Successfully</h2>
              </div>
              
              {pitch.hook && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-orange-500" />
                    Hook/Opening
                  </h3>
                  <p className="text-muted-foreground leading-relaxed text-lg">{pitch.hook}</p>
                </div>
              )}

              {pitch.problemStatement && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    Problem Statement
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitch.problemStatement}</p>
                </div>
              )}

              {pitch.solution && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Solution
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitch.solution}</p>
                </div>
              )}

              {pitch.marketOpportunity && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-500" />
                    Market Opportunity
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitch.marketOpportunity}</p>
                </div>
              )}

              {pitch.businessModel && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-500" />
                    Business Model
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{pitch.businessModel}</p>
                </div>
              )}

              {pitch.callToAction && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
                    <PenTool className="w-5 h-5 text-orange-500" />
                    Call to Action
                  </h3>
                  <p className="text-muted-foreground leading-relaxed font-medium">{pitch.callToAction}</p>
                </div>
              )}

              {pitch.content && !pitch.hook && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground">Generated Pitch</h3>
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg">
                      {pitch.content}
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