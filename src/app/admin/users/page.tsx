import { Card } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { requireAdmin } from '@/lib/admin'
import { AdminUserRow } from '@/components/admin/AdminUserRow'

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
  await requireAdmin()

  const users = await getUsers()
  const stats = await getUserStats()

  return (
  <main className="min-h-screen bg-background">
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
                    <AdminUserRow
                      key={user.user_id}
                      userId={user.user_id}
                      planName={user.plan_name}
                      createdAt={user.created_at}
                      renewAt={user.renew_at}
                    />
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
  )
}
