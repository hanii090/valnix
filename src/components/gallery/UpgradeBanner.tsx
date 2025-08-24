import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Lock, Sparkles, Rocket, Target, Award, Zap, Shield, Crown } from 'lucide-react'

export function UpgradeBanner() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full p-10 text-center space-y-8 border-0 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-2xl">
        <div className="mx-auto w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-600 rounded-3xl flex items-center justify-center shadow-xl">
          <Crown className="w-10 h-10 text-white" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">Plan Gallery</h1>
          <p className="text-lg text-muted-foreground">
            Access to the Plan Gallery is available for Starter plans and above.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20">
            <Award className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">Browse curated business plans</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20">
            <Target className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">Get inspiration for your startup</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20">
            <Zap className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">Learn from successful examples</span>
          </div>
        </div>

        <Button 
          className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1" 
          size="lg"
          onClick={() => window.location.href = '/pricing'}
        >
          <Rocket className="w-5 h-5 mr-2" />
          View Plans & Upgrade
        </Button>

        <div className="p-4 bg-gradient-to-r from-muted/30 to-muted/20 rounded-xl border border-muted/50">
          <p className="text-sm font-medium text-muted-foreground">
            Starting at £10/month
          </p>
        </div>
      </Card>
    </div>
  )
}
