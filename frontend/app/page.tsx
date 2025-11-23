'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { api, KeywordScoreResponse } from '@/lib/api'

export default function Dashboard() {
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [recentScores, setRecentScores] = useState<KeywordScoreResponse[]>([])
  const router = useRouter()

  const handleSearch = async () => {
    if (!keyword.trim()) return

    setLoading(true)
    try {
      const score = await api.getKeywordScore(keyword.trim())
      setRecentScores(prev => [score, ...prev].slice(0, 5))
      router.push(`/score?keyword=${encodeURIComponent(keyword.trim())}`)
    } catch (error) {
      console.error('Error fetching score:', error)
      alert('Error fetching keyword score. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">ASO Research Dashboard</h1>
        <p className="text-gray-600">Explore keywords and discover app opportunities</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Keyword Search</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter a keyword (e.g., study timer)"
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/keyword')}>
          <CardHeader>
            <CardTitle className="text-lg">Keyword Explorer</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">Analyze Google Trends data</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/playstore')}>
          <CardHeader>
            <CardTitle className="text-lg">Play Store Search</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">Search apps by keyword</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/score')}>
          <CardHeader>
            <CardTitle className="text-lg">Keyword Scoring</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">Get opportunity scores</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/rising')}>
          <CardHeader>
            <CardTitle className="text-lg">Rising Apps</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">Discover new apps</p>
          </CardContent>
        </Card>
      </div>

      {recentScores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Keyword Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentScores.map((score, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => router.push(`/score?keyword=${encodeURIComponent(score.keyword)}`)}
                >
                  <div>
                    <p className="font-semibold">{score.keyword}</p>
                    <p className="text-sm text-gray-500">
                      Opportunity: {(score.opportunity_score * 100).toFixed(0)}% | 
                      Trend: {(score.trend_score * 100).toFixed(0)}% | 
                      Competition: {(score.competition_score * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {(score.opportunity_score * 100).toFixed(0)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

