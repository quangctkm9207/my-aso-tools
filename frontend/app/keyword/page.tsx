'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { KeywordTrendChart } from '@/components/KeywordTrendChart'
import { api } from '@/lib/api'

export default function KeywordPage() {
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [trendsData, setTrendsData] = useState<any>(null)

  const handleSearch = async () => {
    if (!keyword.trim()) return

    setLoading(true)
    try {
      const data = await api.getKeywordTrends(keyword.trim())
      setTrendsData(data)
    } catch (error) {
      console.error('Error fetching trends:', error)
      alert('Error fetching trends. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Keyword Explorer</h1>
        <p className="text-gray-600">Analyze Google Trends data for keywords</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Keyword</CardTitle>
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

      {trendsData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Trend Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{(trendsData.trend_score * 100).toFixed(0)}%</div>
                <Badge 
                  variant={
                    trendsData.trend_status === 'up' ? 'success' : 
                    trendsData.trend_status === 'down' ? 'destructive' : 
                    'secondary'
                  }
                  className="mt-2"
                >
                  {trendsData.trend_status.toUpperCase()}
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rising Queries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{trendsData.rising_queries.length}</div>
                <p className="text-sm text-gray-500 mt-2">Related trending queries</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Data Points</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{trendsData.trend_data.length}</div>
                <p className="text-sm text-gray-500 mt-2">Weekly data points</p>
              </CardContent>
            </Card>
          </div>

          <KeywordTrendChart data={trendsData.trend_data} keyword={trendsData.keyword} />

          {trendsData.rising_queries.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Rising Related Queries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {trendsData.rising_queries.map((query: any, idx: number) => (
                    <Badge key={idx} variant="secondary">
                      {query.query} ({query.value})
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

