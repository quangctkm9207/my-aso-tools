'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScoreCard } from '@/components/ScoreCard'
import { api } from '@/lib/api'

export default function ScorePage() {
  const searchParams = useSearchParams()
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '')
  const [loading, setLoading] = useState(false)
  const [scoreData, setScoreData] = useState<any>(null)

  useEffect(() => {
    if (keyword) {
      handleSearch()
    }
  }, [])

  const handleSearch = async () => {
    if (!keyword.trim()) return

    setLoading(true)
    try {
      const data = await api.getKeywordScore(keyword.trim())
      setScoreData(data)
    } catch (error) {
      console.error('Error fetching score:', error)
      alert('Error fetching keyword score. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Keyword Scoring</h1>
        <p className="text-gray-600">Get comprehensive opportunity scores for keywords</p>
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

      {scoreData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <ScoreCard
              title="Opportunity Score"
              score={scoreData.opportunity_score}
              description="Higher is better - trend_score × (1 - competition_score)"
              variant={scoreData.opportunity_score > 0.5 ? 'success' : scoreData.opportunity_score > 0.3 ? 'warning' : 'danger'}
            />
            <ScoreCard
              title="Trend Score"
              score={scoreData.trend_score}
              description="Based on Google Trends data"
              variant={scoreData.trend_score > 0.6 ? 'success' : scoreData.trend_score > 0.4 ? 'warning' : 'danger'}
            />
            <ScoreCard
              title="Competition Score"
              score={scoreData.competition_score}
              description="Higher = more competition"
              variant={scoreData.competition_score < 0.4 ? 'success' : scoreData.competition_score < 0.6 ? 'warning' : 'danger'}
            />
            <ScoreCard
              title="Difficulty Score"
              score={scoreData.difficulty_score}
              description="Same as competition score"
              variant={scoreData.difficulty_score < 0.4 ? 'success' : scoreData.difficulty_score < 0.6 ? 'warning' : 'danger'}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Score Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Keyword</p>
                  <p className="text-lg font-semibold">{scoreData.keyword}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Trend Status</p>
                  <p className="text-lg font-semibold">{scoreData.details.trend_status.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average Rating</p>
                  <p className="text-lg font-semibold">{scoreData.details.avg_rating.toFixed(2)} ⭐</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Apps Analyzed</p>
                  <p className="text-lg font-semibold">{scoreData.details.apps_analyzed}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average Installs Score</p>
                  <p className="text-lg font-semibold">{(scoreData.details.avg_installs_score * 100).toFixed(0)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

