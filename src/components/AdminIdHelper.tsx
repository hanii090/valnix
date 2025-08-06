/**
 * Admin Setup Helper for Valnix
 * 
 * This component helps you find your Clerk User ID for admin setup.
 * Add this to any protected page temporarily to get your user ID.
 */

'use client'

import { useUser } from '@clerk/nextjs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, CheckCircle } from 'lucide-react'
import { useState } from 'react'

export function AdminIdHelper() {
  const { user } = useUser()
  const [copied, setCopied] = useState(false)

  if (!user) {
    return (
      <Card className="p-6 bg-yellow-50 border-yellow-200">
        <h3 className="font-semibold text-yellow-800 mb-2">Admin Setup Required</h3>
        <p className="text-yellow-700">Please sign in to get your Clerk User ID for admin access.</p>
      </Card>
    )
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(user.id)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <Card className="p-6 bg-blue-50 border-blue-200">
      <h3 className="font-semibold text-blue-800 mb-4">🔧 Admin Setup Helper</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-blue-700 mb-2">
            Your Clerk User ID:
          </label>
          <div className="flex items-center space-x-2">
            <code className="bg-blue-100 px-3 py-2 rounded flex-1 text-sm font-mono">
              {user.id}
            </code>
            <Button
              onClick={copyToClipboard}
              size="sm"
              variant="outline"
              className="flex items-center space-x-1"
            >
              {copied ? (
                <>
                  <CheckCircle size={16} className="text-green-600" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={16} />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="bg-blue-100 p-4 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Setup Instructions:</h4>
          <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
            <li>Copy your User ID above</li>
            <li>Add to your <code>.env.local</code> file:</li>
            <li><code>ADMIN_USER_ID={user.id}</code></li>
            <li>Restart your development server</li>
            <li>Access admin panel at <code>/admin</code></li>
          </ol>
        </div>

        <div className="bg-yellow-100 p-4 rounded-lg">
          <h4 className="font-medium text-yellow-800 mb-2">⚠️ Security Note:</h4>
          <p className="text-sm text-yellow-700">
            Remove this component from your app after setting up admin access. 
            It should only be used during initial setup.
          </p>
        </div>
      </div>
    </Card>
  )
}

/**
 * Usage Instructions:
 * 
 * 1. Temporarily add this component to your dashboard:
 * 
 *    ```tsx
 *    import { AdminIdHelper } from '@/components/AdminIdHelper'
 * 
 *    export default function DashboardPage() {
 *      return (
 *        <div>
 *          <AdminIdHelper />
 *          {/* rest of your dashboard */}
 *        </div>
 *      )
 *    }
 *    ```
 * 
 * 2. Sign in to your app
 * 3. Copy your Clerk User ID
 * 4. Add ADMIN_USER_ID to .env.local
 * 5. Remove this component
 * 6. Restart server
 * 7. Access /admin
 */
