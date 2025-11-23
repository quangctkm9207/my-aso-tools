"""Scoring service for keyword opportunity analysis."""
from typing import Dict, List
from app.services.trends_service import TrendsService
from app.services.playstore_service import PlayStoreService


class ScoringService:
    """Service for calculating keyword scores."""
    
    def __init__(self):
        self.trends_service = TrendsService()
        self.playstore_service = PlayStoreService()
    
    def calculate_keyword_score(self, keyword: str) -> Dict:
        """
        Calculate comprehensive keyword scores.
        
        Returns:
            Dict with trend_score, competition_score, difficulty_score, opportunity_score
        """
        # Get trends data
        trends_data = self.trends_service.get_trends_data(keyword)
        trend_score = trends_data.get('trend_score', 0.5)
        trend_status = trends_data.get('trend_status', 'stable')
        
        # Get Play Store data
        playstore_data = self.playstore_service.search_apps(keyword, limit=20)
        apps = playstore_data.get('apps', [])
        
        # Calculate competition_score
        competition_score = self._calculate_competition_score(apps, playstore_data)
        
        # Calculate difficulty_score (same as competition_score)
        difficulty_score = competition_score
        
        # Calculate opportunity_score
        opportunity_score = trend_score * (1 - competition_score)
        
        # Calculate additional details
        details = self._calculate_details(apps, trend_status)
        
        return {
            "keyword": keyword,
            "trend_score": round(trend_score, 2),
            "competition_score": round(competition_score, 2),
            "difficulty_score": round(difficulty_score, 2),
            "opportunity_score": round(opportunity_score, 2),
            "details": details
        }
    
    def _calculate_competition_score(self, apps: List[Dict], playstore_data: Dict) -> float:
        """
        Calculate competition_score (0-1) based on:
        - High installs = higher competition
        - High ratings (>4.6) = higher competition
        - Keyword frequency in titles = higher competition
        - More apps in top 10 = higher competition
        """
        if not apps:
            return 0.3  # Low competition if no apps found
        
        total_apps = len(apps)
        apps_analyzed = min(total_apps, 10)  # Focus on top 10
        
        # Factor 1: Number of apps (0-0.3 weight)
        apps_factor = min(0.3, (apps_analyzed / 20) * 0.3)
        
        # Factor 2: Average installs (0-0.3 weight)
        installs_scores = []
        for app in apps[:apps_analyzed]:
            installs_num = app.get('installs_numeric', 0)
            # Normalize: 1M+ = 1.0, 100K+ = 0.5, 10K+ = 0.1
            if installs_num >= 1000000:
                installs_scores.append(1.0)
            elif installs_num >= 100000:
                installs_scores.append(0.5)
            elif installs_num >= 10000:
                installs_scores.append(0.1)
            else:
                installs_scores.append(0.05)
        
        avg_installs_score = sum(installs_scores) / len(installs_scores) if installs_scores else 0
        installs_factor = avg_installs_score * 0.3
        
        # Factor 3: Average rating (0-0.2 weight)
        ratings = [app.get('rating', 0) for app in apps[:apps_analyzed] if app.get('rating', 0) > 0]
        avg_rating = sum(ratings) / len(ratings) if ratings else 0
        # High rating (>4.6) = high competition
        rating_factor = min(0.2, ((avg_rating - 3.5) / 1.5) * 0.2) if avg_rating > 0 else 0
        
        # Factor 4: Keyword frequency in titles (0-0.2 weight)
        keyword_frequency = playstore_data.get('keyword_frequency', 0)
        apps_with_keyword = playstore_data.get('apps_with_keyword_in_title', 0)
        keyword_factor = min(0.2, (apps_with_keyword / apps_analyzed) * 0.2) if apps_analyzed > 0 else 0
        
        competition_score = apps_factor + installs_factor + rating_factor + keyword_factor
        return min(1.0, competition_score)
    
    def _calculate_details(self, apps: List[Dict], trend_status: str) -> Dict:
        """Calculate additional details for the score response."""
        if not apps:
            return {
                "avg_rating": 0,
                "avg_installs_score": 0,
                "trend_status": trend_status,
                "apps_analyzed": 0
            }
        
        apps_analyzed = min(len(apps), 10)
        analyzed_apps = apps[:apps_analyzed]
        
        # Average rating
        ratings = [app.get('rating', 0) for app in analyzed_apps if app.get('rating', 0) > 0]
        avg_rating = sum(ratings) / len(ratings) if ratings else 0
        
        # Average installs score
        installs_scores = []
        for app in analyzed_apps:
            installs_num = app.get('installs_numeric', 0)
            if installs_num >= 1000000:
                installs_scores.append(1.0)
            elif installs_num >= 100000:
                installs_scores.append(0.5)
            elif installs_num >= 10000:
                installs_scores.append(0.1)
            else:
                installs_scores.append(0.05)
        
        avg_installs_score = sum(installs_scores) / len(installs_scores) if installs_scores else 0
        
        return {
            "avg_rating": round(avg_rating, 2),
            "avg_installs_score": round(avg_installs_score, 2),
            "trend_status": trend_status,
            "apps_analyzed": apps_analyzed
        }



