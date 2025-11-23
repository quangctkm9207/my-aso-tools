'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { api, PlayStoreApp } from '@/lib/api'
import Image from 'next/image'

export default function PlayStorePage() {
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [searchData, setSearchData] = useState<any>(null)

  const handleSearch = async () => {
    if (!keyword.trim()) return

    setLoading(true)
    try {
      const data = await api.searchPlayStore(keyword.trim())
      setSearchData(data)
    } catch (error) {
      console.error('Error searching Play Store:', error)
      alert('Error searching Play Store. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Play Store Search</h1>
        <p className="text-gray-600">Search and analyze apps on Google Play Store</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Apps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter keyword (e.g., study timer)"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? 'Loading...' : 'Search'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {searchData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Total Apps</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{searchData.total_apps}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Keyword in Title</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{searchData.apps_with_keyword_in_title}</div>
                <p className="text-sm text-gray-500 mt-2">Apps with keyword in title</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Keyword Frequency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{searchData.keyword_frequency}</div>
                <p className="text-sm text-gray-500 mt-2">Total occurrences in titles</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Apps</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchData.apps.map((app: PlayStoreApp) => (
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
                        <div className="mt-2 flex gap-2">
                          {app.keyword_in_title && (
                            <Badge variant="success" className="text-xs">Keyword in Title</Badge>
                          )}
                          <Badge variant="secondary" className="text-xs">{app.reviews.toLocaleString()} reviews</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

