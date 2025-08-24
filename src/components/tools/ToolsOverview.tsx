"use client";

import { useAuth } from "@clerk/nextjs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  TrendingUp, 
  PenTool, 
  Presentation, 
  Scale, 
  MessageSquare,
  ArrowRight,
  Crown,
  Zap,
  Users,
  Star
} from "lucide-react";
import { useRouter } from "next/navigation";
import { TOOLS } from "@/lib/tools";

export function ToolsOverview() {
  const { isSignedIn, userId } = useAuth();
  const router = useRouter();

  if (!isSignedIn) {
    router.push("/sign-in?redirect=/tools");
    return null;
  }

  const handleToolClick = (toolId: string) => {
    router.push(`/tools/${toolId}`);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary/80 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
            <MessageSquare className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            Business Planning Tools
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Access our comprehensive suite of AI-powered business planning tools designed to help you validate, plan, and grow your startup
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Competitor Analysis */}
          <Card className="group p-6 border-0 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Competitor Analysis</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Analyze your competitive landscape and identify market opportunities with AI-powered insights
                </p>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  Free
                </Badge>
                <Button
                  onClick={() => handleToolClick("competitor-analysis")}
                  variant="ghost"
                  size="sm"
                  className="group-hover:bg-blue-500/10 group-hover:text-blue-600 transition-colors"
                >
                  Use Tool
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Market Validation */}
          <Card className="group p-6 border-0 bg-gradient-to-r from-green-50/50 to-emerald-50/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Market Validation</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Validate your market opportunity and identify target customer segments
                </p>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  Free
                </Badge>
                <Button
                  onClick={() => handleToolClick("market-validation")}
                  variant="ghost"
                  size="sm"
                  className="group-hover:bg-green-500/10 group-hover:text-green-600 transition-colors"
                >
                  Use Tool
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Pitch Generator */}
          <Card className="group p-6 border-0 bg-gradient-to-r from-orange-50/50 to-red-50/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <PenTool className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Pitch Generator</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Create compelling investor pitches and presentation materials
                </p>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  Free
                </Badge>
                <Button
                  onClick={() => handleToolClick("pitch-generator")}
                  variant="ghost"
                  size="sm"
                  className="group-hover:bg-orange-500/10 group-hover:text-orange-600 transition-colors"
                >
                  Use Tool
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Pitch Deck Builder */}
          <Card className="group p-6 border-0 bg-gradient-to-r from-fuchsia-50/50 to-violet-50/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-fuchsia-500 to-violet-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Presentation className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Pitch Deck Builder</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Generate slide-by-slide pitch deck content with AI suggestions
                </p>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  Free
                </Badge>
                <Button
                  onClick={() => handleToolClick("pitch-deck-builder")}
                  variant="ghost"
                  size="sm"
                  className="group-hover:bg-fuchsia-500/10 group-hover:text-fuchsia-600 transition-colors"
                >
                  Use Tool
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Plan Comparator */}
          <Card className="group p-6 border-0 bg-gradient-to-r from-amber-50/50 to-yellow-50/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Scale className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">Plan Comparator</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Compare different strategic approaches side-by-side
                </p>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  Free
                </Badge>
                <Button
                  onClick={() => handleToolClick("plan-comparator")}
                  variant="ghost"
                  size="sm"
                  className="group-hover:bg-amber-500/10 group-hover:text-amber-600 transition-colors"
                >
                  Use Tool
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </Card>

          {/* AI Chat Assistant */}
          <Card className="group p-6 border-0 bg-gradient-to-r from-primary/10 to-primary/5 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-primary/20">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">AI Chat Assistant</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Get personalized help with any business planning questions
                </p>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  Free
                </Badge>
                <Button
                  onClick={() => router.push("/tools/chat")}
                  variant="ghost"
                  size="sm"
                  className="group-hover:bg-primary/10 group-hover:text-primary transition-colors"
                >
                  Use Tool
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Plan Benefits */}
        <Card className="p-8 border-0 bg-gradient-to-r from-primary/5 to-primary/10 backdrop-blur-sm shadow-xl border border-primary/20">
          <div className="text-center space-y-6">
            <h2 className="text-3xl font-bold text-foreground">Unlock More with Premium Plans</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Upgrade your plan to get unlimited access to all tools, priority support, and advanced features
            </p>
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground">Starter Plan</h3>
                <p className="text-sm text-muted-foreground">25 generations per day</p>
              </div>
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground">Pro Plan</h3>
                <p className="text-sm text-muted-foreground">100 generations per day</p>
              </div>
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground">Business Plan</h3>
                <p className="text-sm text-muted-foreground">Unlimited generations</p>
              </div>
            </div>
            <Button
              onClick={() => router.push("/pricing")}
              size="lg"
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              View Pricing Plans
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}