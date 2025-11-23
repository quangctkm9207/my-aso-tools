"""Service for detecting new and rising apps."""
from google_play_scraper import search
from typing import Dict, List
from datetime import datetime, timedelta
import time


class RisingAppsService:
    """Service for finding new and rising apps."""
    
    # Cache for storing results (in-memory, simple approach)
    _cache = {}
    _cache_ttl = 6 * 60 * 60  # 6 hours in seconds
    
    def get_rising_apps(self, use_cache: bool = True) -> Dict:
        """
        Get new and rising apps from multiple categories.
        
        Filters:
        - Released within last 60 days
        - Rating > 4.3
        
        Returns:
            Dict with apps list and metadata
        """
        # Check cache
        if use_cache and self._is_cache_valid():
            return self._cache.get('data', {})
        
        try:
            all_apps = []
            
            # Search terms for different categories
            search_terms = [
                ('productivity', 'PRODUCTIVITY'),
                ('education', 'EDUCATION'),
                ('new app', 'NEW_APPS'),
            ]
            
            for search_term, cat_name in search_terms:
                try:
                    # Search for apps with category-related terms
                    results = search(search_term, lang='en', country='us', n_hits=50)
                    
                    for app in results:
                        app_id = app.get('appId', '')
                        if app_id and not any(a.get('app_id') == app_id for a in all_apps):
                            all_apps.append({
                                'app_id': app_id,
                                'title': app.get('title', ''),
                                'rating': app.get('score', 0),
                                'reviews': app.get('reviews', 0),
                                'installs': app.get('installs', '0'),
                                'icon': app.get('icon', ''),
                                'url': app.get('url', ''),
                                'genre': app.get('genre', ''),
                                'released': app.get('released', None),
                                'category': cat_name
                            })
                    
                    # Rate limiting
                    time.sleep(1)
                
                except Exception as e:
                    # Continue if one category fails
                    continue
            
            # Filter and process apps
            filtered_apps = self._filter_and_rank_apps(all_apps)
            
            result = {
                "last_updated": datetime.utcnow().isoformat() + "Z",
                "apps": filtered_apps
            }
            
            # Update cache
            self._cache = {
                'data': result,
                'timestamp': time.time()
            }
            
            return result
        
        except Exception as e:
            raise Exception(f"Error fetching rising apps: {str(e)}")
    
    def _filter_and_rank_apps(self, apps: List[Dict]) -> List[Dict]:
        """Filter apps by criteria and add metadata."""
        filtered = []
        cutoff_date = datetime.now() - timedelta(days=60)
        
        for app in apps:
            rating = app.get('rating', 0)
            
            # Filter: rating > 4.3
            if rating <= 4.3:
                continue
            
            # Check release date (if available)
            released = app.get('released')
            released_days_ago = None
            
            if released:
                try:
                    if isinstance(released, str):
                        released_date = datetime.strptime(released, '%Y-%m-%d')
                    else:
                        released_date = released
                    
                    if released_date < cutoff_date:
                        continue
                    
                    released_days_ago = (datetime.now() - released_date).days
                except:
                    pass
            
            # If no release date, estimate from reviews (very rough)
            if released_days_ago is None:
                reviews = app.get('reviews', 0)
                # Rough estimate: new apps with high reviews might be recent
                if reviews < 1000:
                    released_days_ago = 30  # Assume recent
                else:
                    continue  # Skip if we can't determine
            
            # Generate reason
            reason = self._generate_reason(app, released_days_ago)
            
            filtered.append({
                "title": app.get('title', ''),
                "app_id": app.get('app_id', ''),
                "released_days_ago": released_days_ago,
                "rating": rating,
                "installs": app.get('installs', '0'),
                "reviews": app.get('reviews', 0),
                "icon": app.get('icon', ''),
                "url": app.get('url', ''),
                "genre": app.get('genre', ''),
                "reason": reason
            })
        
        # Sort by rating and reviews (descending)
        filtered.sort(key=lambda x: (x['rating'], x['reviews']), reverse=True)
        
        return filtered[:50]  # Return top 50
    
    def _generate_reason(self, app: Dict, released_days_ago: int) -> str:
        """Generate a reason why this app is rising."""
        rating = app.get('rating', 0)
        reviews = app.get('reviews', 0)
        
        reasons = []
        
        if released_days_ago <= 30:
            reasons.append("New app")
        elif released_days_ago <= 60:
            reasons.append("Recently released")
        
        if rating >= 4.6:
            reasons.append("high rating")
        elif rating >= 4.4:
            reasons.append("good rating")
        
        if reviews > 500 and released_days_ago <= 30:
            reasons.append("fast review growth")
        elif reviews > 1000:
            reasons.append("strong user base")
        
        if not reasons:
            return "New app with high rating"
        
        return " and ".join(reasons)
    
    def _is_cache_valid(self) -> bool:
        """Check if cache is still valid."""
        if 'timestamp' not in self._cache:
            return False
        
        age = time.time() - self._cache.get('timestamp', 0)
        return age < self._cache_ttl



