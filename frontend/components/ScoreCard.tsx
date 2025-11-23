'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ScoreCardProps {
  title: string
  score: number
  maxScore?: number
  description?: string
  variant?: 'default' | 'success' | 'warning' | 'danger'
}

export function ScoreCard({ 
  title, 
  score, 
  maxScore = 1, 
  description,
  variant = 'default' 
}: ScoreCardProps) {
  const percentage = (score / maxScore) * 100
  const getVariant = () => {
    if (variant === 'success') return 'success'
    if (variant === 'warning') return 'secondary'
    if (variant === 'danger') return 'destructive'
    return 'default'
  }

  const getColor = () => {
    if (percentage >= 70) return 'text-green-600'
    if (percentage >= 40) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="text-4xl font-bold" style={{ color: getColor() }}>
            {score.toFixed(2)}
          </div>
          <div className="flex-1">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-gray-900 h-2.5 rounded-full transition-all"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{percentage.toFixed(0)}%</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

