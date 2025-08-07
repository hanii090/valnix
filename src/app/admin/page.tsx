import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, FileText, BarChart3, Shield } from 'lucide-react'
import Link from 'next/link'
import { requireAdmin } from '@/lib/admin'

export default async function AdminPage() {
  await requireAdmin()

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
              Monitor and manage Valnix platform activities.
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users size={24} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileText size={24} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Analyses</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BarChart3 size={24} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Public Plans</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Shield size={24} className="text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Active Subs</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Admin Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">User Management</h3>
              <p className="text-muted-foreground mb-4">
                View and manage user accounts and subscriptions.
              </p>
              <Link href="/admin/users">
                <Button className="w-full">
                  Manage Users
                </Button>
              </Link>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Content Moderation</h3>
              <p className="text-muted-foreground mb-4">
                Review and moderate public plans and user content.
              </p>
              <Link href="/admin/plans">
                <Button className="w-full">
                  Moderate Content
                </Button>
              </Link>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Analytics & Logs</h3>
              <p className="text-muted-foreground mb-4">
                View usage analytics and system logs.
              </p>
              <Link href="/admin/logs">
                <Button className="w-full">
                  View Analytics
                </Button>
              </Link>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">System Health</h3>
              <p className="text-muted-foreground mb-4">
                Monitor system configuration and service status.
              </p>
              <Link href="/admin/health">
                <Button className="w-full">
                  Health Check
                </Button>
              </Link>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="p-6 mt-8">
            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                No recent activity to display.
              </p>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}
