import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, CheckCircle, AlertTriangle, XCircle, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { requireAdmin } from '@/lib/admin'
import { ConfigValidator } from '@/lib/config-validator'

export default async function AdminHealthPage() {
  await requireAdmin()

  const configValidator = ConfigValidator.getInstance()
  const report = await configValidator.generateReport()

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
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">
                  System Health Check
                </h1>
                <p className="text-muted-foreground">
                  Monitor system configuration and service status.
                </p>
              </div>
              <Button onClick={() => window.location.reload()} variant="outline">
                <RefreshCw size={16} className="mr-2" />
                Refresh
              </Button>
            </div>
          </div>

          {/* Overall Status */}
          <Card className="p-6 mb-8">
            <div className="flex items-center gap-3">
              {report.configStatus.isValid ? (
                <CheckCircle size={24} className="text-green-500" />
              ) : (
                <XCircle size={24} className="text-red-500" />
              )}
              <div>
                <h2 className="text-xl font-semibold">
                  System Status: {report.configStatus.isValid ? 'Healthy' : 'Issues Detected'}
                </h2>
                <p className="text-muted-foreground">
                  {report.configStatus.isValid 
                    ? 'All critical systems are properly configured' 
                    : `${report.configStatus.errors.length} critical errors, ${report.configStatus.warnings.length} warnings`}
                </p>
              </div>
            </div>
          </Card>

          {/* Configuration Issues */}
          {(report.configStatus.errors.length > 0 || report.configStatus.warnings.length > 0) && (
            <Card className="p-6 mb-8">
              <h3 className="text-lg font-semibold mb-4">Configuration Issues</h3>
              
              {report.configStatus.errors.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-medium text-red-500 mb-2 flex items-center gap-2">
                    <XCircle size={16} />
                    Critical Errors
                  </h4>
                  <ul className="space-y-1">
                    {report.configStatus.errors.map((error, index) => (
                      <li key={index} className="text-sm text-red-600 bg-red-50 p-2 rounded">
                        {error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {report.configStatus.warnings.length > 0 && (
                <div>
                  <h4 className="font-medium text-yellow-500 mb-2 flex items-center gap-2">
                    <AlertTriangle size={16} />
                    Warnings
                  </h4>
                  <ul className="space-y-1">
                    {report.configStatus.warnings.map((warning, index) => (
                      <li key={index} className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
                        {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}

          {/* Service Health */}
          <Card className="p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Service Health</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.serviceHealth.map((service, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{service.name}</h4>
                    <Badge 
                      variant={service.status === 'healthy' ? 'default' : service.status === 'degraded' ? 'secondary' : 'destructive'}
                      className={
                        service.status === 'healthy' ? 'bg-green-100 text-green-800' :
                        service.status === 'degraded' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }
                    >
                      {service.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{service.message}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Recommendations */}
          {report.recommendations.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recommendations</h3>
              <ul className="space-y-2">
                {report.recommendations.map((recommendation, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <AlertTriangle size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{recommendation}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
