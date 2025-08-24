import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  FileText, 
  Image as Gallery, 
  Settings, 
  TrendingUp,
  Zap,
  Crown,
  Star,
  Users,
  Target,
  Rocket,
  Shield,
  Sparkles,
  Activity,
  Calendar,
  CreditCard,
  CheckCircle
} from 'lucide-react'
import { PLANS, type PlanId } from '@/lib/plan'

interface DashboardContentProps {
  currentPlan: string
  planDefinition: typeof PLANS[PlanId]
  usage: { count: number; plan: string }
  subscription: {
    plan_name?: string
    stripe_customer_id?: string
    renew_at?: string
  } | null
}

export function DashboardContent({ 
  currentPlan, 
  planDefinition, 
  usage, 
  subscription 
}: DashboardContentProps) {
  const isPaid = currentPlan !== 'free'
  const dailyLimit = planDefinition.quota.generationsPerDay
  const usagePercentage = dailyLimit === Infinity ? 0 : (usage.count / dailyLimit) * 100

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'free': return <Zap className="w-5 h-5" />
      case 'starter': return <Users className="w-5 h-5" />
      case 'pro': return <Star className="w-5 h-5" />
      case 'business': return <Crown className="w-5 h-5" />
      default: return <Zap className="w-5 h-5" />
    }
  }

  const getPlanColor = (planId: string) => {
    switch (planId) {
      case 'free': return 'from-slate-500 to-slate-600'
      case 'starter': return 'from-blue-500 to-blue-600'
      case 'pro': return 'from-purple-500 to-purple-600'
      case 'business': return 'from-amber-500 to-amber-600'
      default: return 'from-slate-500 to-slate-600'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Dashboard
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Welcome back! Here&apos;s your current plan and usage overview.
          </p>
        </div>

        {/* Plan & Usage Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Current Plan */}
          <Card className="group p-6 border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 bg-gradient-to-br ${getPlanColor(currentPlan)} rounded-xl flex items-center justify-center shadow-lg`}>
                {getPlanIcon(currentPlan)}
              </div>
              <div>
                <h3 className="font-semibold text-lg">Current Plan</h3>
                <Badge variant="secondary" className="bg-gradient-to-r from-primary/20 to-primary/10 text-primary border-primary/20">
                  {planDefinition.name}
                </Badge>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm font-medium">Daily Limit:</span>
                <span className="font-bold text-lg">
                  {dailyLimit === Infinity ? '∞' : `${dailyLimit}`}
                </span>
              </div>
              {isPaid && subscription?.renew_at && (
                <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                  <span className="text-sm font-medium">Renews:</span>
                  <span className="font-medium text-primary">
                    {new Date(subscription.renew_at).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
            {!isPaid && (
              <Button 
                className="w-full mt-4 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg" 
                onClick={() => window.location.href = '/pricing'}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Upgrade Plan
              </Button>
            )}
          </Card>

          {/* Usage Today */}
          <Card className="group p-6 border-0 bg-gradient-to-br from-blue-500/5 to-blue-600/5 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Usage Today</h3>
                <p className="text-sm text-muted-foreground">
                  {usage.count} of {dailyLimit === Infinity ? '∞' : dailyLimit}
                </p>
              </div>
            </div>
            {dailyLimit !== Infinity && (
              <div className="mb-3">
                <Progress value={usagePercentage} className="h-3 bg-blue-100" />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>0</span>
                  <span>{dailyLimit}</span>
                </div>
              </div>
            )}
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-800">
                {dailyLimit === Infinity 
                  ? '✨ Unlimited generations available' 
                  : `${dailyLimit - usage.count} generations remaining today`
                }
              </p>
            </div>
          </Card>

          {/* Quick Stats */}
          <Card className="group p-6 border-0 bg-gradient-to-br from-green-500/5 to-green-600/5 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">This Month</h3>
                <p className="text-sm text-muted-foreground">Total generations</p>
              </div>
            </div>
            <div className="text-3xl font-bold text-green-600 mb-2">
              {usage.count}
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm font-medium text-green-800">
                📅 {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="group p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer border-0 bg-gradient-to-br from-primary/5 to-primary/10 backdrop-blur-sm" 
                onClick={() => window.location.href = '/tools'}>
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-lg">Create Plan</h3>
              <p className="text-sm text-muted-foreground">Generate new business plan</p>
              <div className="w-full h-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full"></div>
            </div>
          </Card>

          <Card className="group p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer border-0 bg-gradient-to-br from-blue-500/5 to-blue-600/5 backdrop-blur-sm"
                onClick={() => window.location.href = '/plan-gallery'}>
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Gallery className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-lg">Plan Gallery</h3>
              <p className="text-sm text-muted-foreground">Browse examples</p>
              <div className="w-full h-1 bg-gradient-to-r from-blue-500/20 to-blue-600/10 rounded-full"></div>
            </div>
          </Card>

          <Card className="group p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer border-0 bg-gradient-to-br from-green-500/5 to-green-600/5 backdrop-blur-sm"
                onClick={() => window.location.href = '/pricing'}>
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Rocket className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-lg">Upgrade</h3>
              <p className="text-sm text-muted-foreground">Get more features</p>
              <div className="w-full h-1 bg-gradient-to-r from-green-500/20 to-green-600/10 rounded-full"></div>
            </div>
          </Card>

          <Card className="group p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer border-0 bg-gradient-to-br from-slate-500/5 to-slate-600/5 backdrop-blur-sm"
                onClick={() => window.location.href = '/account'}>
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-gradient-to-br from-slate-500 to-slate-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Settings className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-lg">Settings</h3>
              <p className="text-sm text-muted-foreground">Manage account</p>
              <div className="w-full h-1 bg-gradient-to-r from-slate-500/20 to-slate-600/10 rounded-full"></div>
            </div>
          </Card>
        </div>

        {/* Plan Features */}
        <Card className="p-8 border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">Your Plan Features</h2>
            <p className="text-muted-foreground">Everything included in your {planDefinition.name} plan</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {planDefinition.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-sm font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
