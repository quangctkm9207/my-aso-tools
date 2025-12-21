import axios from 'axios'

// In Electron, always use localhost since backend runs in the same app
const API_URL = typeof window !== 'undefined' && (window as any).electronAPI 
  ? 'http://localhost:8000'
  : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface TrendData {
  date: string
  value: number
}

export interface RisingQuery {
  query: string
  value: number
}

export interface KeywordTrendsResponse {
  keyword: string
  trend_data: TrendData[]
  rising_queries: RisingQuery[]
  trend_score: number
  trend_status: 'up' | 'stable' | 'down'
}

export interface PlayStoreApp {
  app_id: string
  title: string
  icon: string
  rating: number
  reviews: number
  installs: string
  installs_numeric: number
  genre: string
  url: string
  keyword_in_title: boolean
}

export interface PlayStoreSearchResponse {
  keyword: string
  apps: PlayStoreApp[]
  total_apps: number
  keyword_frequency: number
  apps_with_keyword_in_title: number
}

export interface KeywordScoreResponse {
  keyword: string
  trend_score: number
  competition_score: number
  difficulty_score: number
  opportunity_score: number
  details: {
    avg_rating: number
    avg_installs_score: number
    trend_status: string
    apps_analyzed: number
  }
}

export interface RisingApp {
  title: string
  app_id: string
  released_days_ago: number
  rating: number
  installs: string
  reviews: number
  icon: string
  url: string
  genre: string
  reason: string
}

export interface RisingAppsResponse {
  last_updated: string
  apps: RisingApp[]
}

// API functions
export const api = {
  getKeywordTrends: async (keyword: string): Promise<KeywordTrendsResponse> => {
    const response = await apiClient.get<KeywordTrendsResponse>('/api/keyword/trends', {
      params: { keyword },
    })
    return response.data
  },

  searchPlayStore: async (keyword: string, limit: number = 20): Promise<PlayStoreSearchResponse> => {
    const response = await apiClient.get<PlayStoreSearchResponse>('/api/playstore/search', {
      params: { keyword, limit },
    })
    return response.data
  },

  getKeywordScore: async (keyword: string): Promise<KeywordScoreResponse> => {
    const response = await apiClient.get<KeywordScoreResponse>('/api/keyword/score', {
      params: { keyword },
    })
    return response.data
  },

  getRisingApps: async (useCache: boolean = true): Promise<RisingAppsResponse> => {
    const response = await apiClient.get<RisingAppsResponse>('/api/apps/rising', {
      params: { use_cache: useCache },
    })
    return response.data
  },
}

