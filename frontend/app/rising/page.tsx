'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { api, RisingApp } from '@/lib/api'
import Image from 'next/image'

export default function RisingAppsPage() {
  const [loading, setLoading] = useState(false)
  const [appsData, setAppsData] = useState<any>(null)

  const loadApps = async (useCache: boolean = true) => {
    setLoading(true)
    try {
      const data = await api.getRisingApps(useCache)
      setAppsData(data)
    } catch (error) {
      console.error('Error fetching rising apps:', error)
      alert('Error fetching rising apps. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApps()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Rising Apps</h1>
          <p className="text-gray-600">Discover new and trending apps</p>
        </div>
        <Button onClick={() => loadApps(false)} disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      {appsData && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Last Updated</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                {new Date(appsData.last_updated).toLocaleString()}
              </p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Apps ({appsData.apps.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {appsData.apps.map((app: RisingApp) => (
                <Card key={app.app_id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {app.icon && (
                        <Image
                          src={app.icon}
                          alt={app.title}
                          width={64}
                          height={64}
                          className="rounded-lg"
                          unoptimized
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">{app.title}</h3>
                        <p className="text-sm text-gray-500">{app.genre}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm font-medium">⭐ {app.rating.toFixed(1)}</span>
                          <span className="text-sm text-gray-500">•</span>
                          <span className="text-sm text-gray-500">{app.installs}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {app.released_days_ago} days ago
                          </Badge>
                          <Badge variant="success" className="text-xs">
                            {app.reviews.toLocaleString()} reviews
                          </Badge>
                        </div>
                        {app.reason && (
                          <p className="text-xs text-gray-600 mt-2 italic">{app.reason}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}

      {!appsData && !loading && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">No apps found. Click Refresh to load.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

