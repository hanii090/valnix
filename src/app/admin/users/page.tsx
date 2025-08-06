import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Users, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { requireAdmin } from '@/lib/admin'
const ADMIN_USER_ID = 'user_2qxxxxxxx' // Replace with your actual Clerk user ID

async function getUsers() {
  const { data: users, error } = await supabase
    .from('subscription')
    .select(`
      user_id,
      plan_name,
      created_at,
      renew_at
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Error fetching users:', error)
    return []
  }

  return users || []
}

async function getUserStats() {
  const { data: stats, error } = await supabase
    .from('subscription')
    .select('plan_name')

  if (error) {
    console.error('Error fetching user stats:', error)
    return { total: 0, byPlan: {} }
  }

  const byPlan = stats?.reduce((acc, user) => {
    acc[user.plan_name] = (acc[user.plan_name] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  return {
    total: stats?.length || 0,
    byPlan
  }
}

export default async function AdminUsersPage() {
  const user = await requireAdmin()

  const users = await getUsers()
  const stats = await getUserStats()

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <Link href="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft size={16} />
              Back to Admin Dashboard
            </Link>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              User Management
            </h1>
            <p className="text-muted-foreground">
              Manage user accounts and subscriptions.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Free</p>
              <p className="text-2xl font-bold">{stats.byPlan.Free || 0}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Starter</p>
              <p className="text-2xl font-bold">{stats.byPlan.Starter || 0}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Pro</p>
              <p className="text-2xl font-bold">{stats.byPlan.Pro || 0}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Business</p>
              <p className="text-2xl font-bold">{stats.byPlan.Business || 0}</p>
            </Card>
          </div>

          {/* Users Table */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
              
              {users.length === 0 ? (
                <p className="text-muted-foreground">No users found.</p>
              ) : (
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.user_id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {user.user_id.slice(-2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{user.user_id}</p>
                          <p className="text-sm text-muted-foreground">
                            Joined {new Date(user.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <Badge variant={user.plan_name === 'Free' ? 'secondary' : 'default'}>
                          {user.plan_name}
                        </Badge>
                        
                        {user.renew_at && (
                          <p className="text-sm text-muted-foreground">
                            Renews {new Date(user.renew_at).toLocaleDateString()}
                          </p>
                        )}
                        
                        <Button variant="outline" size="sm">
                          <MoreHorizontal size={16} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}
