"""Google Trends service for keyword analysis."""
from pytrends.request import TrendReq
import pandas as pd
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import time


class TrendsService:
    """Service for fetching and analyzing Google Trends data."""
    
    def __init__(self):
        self.pytrends = TrendReq(hl='en-US', tz=360)
    
    def get_trends_data(self, keyword: str) -> Dict:
        """
        Get 12-month weekly trend data for a keyword.
        
        Returns:
            Dict with trend_data, rising_queries, and trend_score
        """
        try:
            # Build payload
            self.pytrends.build_payload([keyword], cat=0, timeframe='today 12-m', geo='', gprop='')
            
            # Get interest over time (weekly data)
            interest_over_time = self.pytrends.interest_over_time()
            
            # Get rising related queries
            try:
                rising_queries = self.pytrends.related_queries()
                rising = rising_queries.get(keyword, {}).get('rising', pd.DataFrame())
            except:
                rising = pd.DataFrame()
            
            # Process trend data
            trend_data = []
            if not interest_over_time.empty:
                for date, row in interest_over_time.iterrows():
                    trend_data.append({
                        "date": date.strftime("%Y-%m-%d"),
                        "value": int(row[keyword]) if pd.notna(row[keyword]) else 0
                    })
            
            # Calculate trend_score (0-1)
            trend_score = self._calculate_trend_score(trend_data, rising)
            
            # Determine trend status
            trend_status = self._determine_trend_status(trend_data, trend_score)
            
            # Process rising queries
            rising_list = []
            if not rising.empty:
                for _, row in rising.head(10).iterrows():
                    rising_list.append({
                        "query": row.get('query', ''),
                        "value": int(row.get('value', 0))
                    })
            
            return {
                "keyword": keyword,
                "trend_data": trend_data,
                "rising_queries": rising_list,
                "trend_score": trend_score,
                "trend_status": trend_status
            }
        
        except Exception as e:
            # Rate limiting - wait and retry once
            if "429" in str(e) or "rate limit" in str(e).lower():
                time.sleep(5)
                return self.get_trends_data(keyword)
            raise
    
    def _calculate_trend_score(self, trend_data: List[Dict], rising: pd.DataFrame) -> float:
        """
        Calculate trend_score (0-1) based on:
        - Weighted recent data (last 3 months weighted more)
        - Rising queries boost
        """
        if not trend_data:
            return 0.5
        
        # Normalize values to 0-1 (Google Trends gives 0-100)
        values = [d["value"] for d in trend_data]
        max_val = max(values) if values else 100
        normalized = [v / max_val if max_val > 0 else 0.5 for v in values]
        
        # Weight recent data more (last 3 months = 52 weeks, so last ~13 weeks)
        total_weeks = len(normalized)
        if total_weeks == 0:
            return 0.5
        
        # Calculate weighted average
        weights = []
        for i in range(total_weeks):
            if i >= total_weeks - 13:  # Last 3 months
                weights.append(2.0)
            else:
                weights.append(1.0)
        
        weighted_sum = sum(n * w for n, w in zip(normalized, weights))
        weight_total = sum(weights)
        base_score = weighted_sum / weight_total if weight_total > 0 else 0.5
        
        # Rising queries boost (+0.1 if strong upward trends)
        rising_boost = 0.0
        if not rising.empty:
            rising_values = rising.get('value', pd.Series())
            if not rising_values.empty:
                avg_rising = rising_values.mean()
                if avg_rising >= 5000:  # Strong rising trend
                    rising_boost = 0.1
        
        trend_score = min(1.0, base_score + rising_boost)
        return round(trend_score, 2)
    
    def _determine_trend_status(self, trend_data: List[Dict], trend_score: float) -> str:
        """Determine if trend is 'up', 'stable', or 'down'."""
        if not trend_data or len(trend_data) < 4:
            return "stable"
        
        # Compare last quarter vs previous quarter
        total_weeks = len(trend_data)
        recent_weeks = trend_data[-13:] if total_weeks >= 13 else trend_data[-total_weeks//2:]
        older_weeks = trend_data[:total_weeks//2] if total_weeks >= 26 else trend_data[:total_weeks//4]
        
        recent_avg = sum(d["value"] for d in recent_weeks) / len(recent_weeks) if recent_weeks else 0
        older_avg = sum(d["value"] for d in older_weeks) / len(older_weeks) if older_weeks else 0
        
        if older_avg == 0:
            return "stable"
        
        change_ratio = (recent_avg - older_avg) / older_avg
        
        if change_ratio > 0.15:
            return "up"
        elif change_ratio < -0.15:
            return "down"
        else:
            return "stable"



