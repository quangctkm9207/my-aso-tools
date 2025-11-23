"""Google Play Store scraper service."""
from google_play_scraper import search, app as get_app
from typing import Dict, List, Optional
import re


class PlayStoreService:
    """Service for scraping Google Play Store data."""
    
    def search_apps(self, keyword: str, limit: int = 20) -> Dict:
        """
        Search for apps by keyword.
        
        Returns:
            Dict with apps list and keyword frequency analysis
        """
        try:
            # Search for apps
            results = search(
                keyword,
                lang='en',
                country='us',
                n_hits=limit
            )
            
            apps = []
            keyword_lower = keyword.lower()
            keyword_frequency = 0
            
            for result in results[:limit]:
                app_id = result.get('appId', '')
                
                # Get detailed app info
                try:
                    app_details = get_app(app_id, lang='en', country='us')
                except:
                    app_details = result
                
                title = app_details.get('title', result.get('title', ''))
                title_lower = title.lower()
                
                # Count keyword frequency in title
                title_freq = len(re.findall(r'\b' + re.escape(keyword_lower) + r'\b', title_lower))
                keyword_frequency += title_freq
                
                # Extract installs
                installs_str = app_details.get('installs', result.get('installs', '0'))
                installs = self._parse_installs(installs_str)
                
                apps.append({
                    "app_id": app_id,
                    "title": title,
                    "icon": app_details.get('icon', result.get('icon', '')),
                    "rating": app_details.get('score', result.get('score', 0)),
                    "reviews": app_details.get('reviews', result.get('reviews', 0)),
                    "installs": installs_str,
                    "installs_numeric": installs,
                    "genre": app_details.get('genre', result.get('genre', '')),
                    "url": app_details.get('url', result.get('url', '')),
                    "keyword_in_title": title_freq > 0
                })
            
            return {
                "keyword": keyword,
                "apps": apps,
                "total_apps": len(apps),
                "keyword_frequency": keyword_frequency,
                "apps_with_keyword_in_title": sum(1 for app in apps if app.get('keyword_in_title', False))
            }
        
        except Exception as e:
            raise Exception(f"Error searching Play Store: {str(e)}")
    
    def _parse_installs(self, installs_str: str) -> int:
        """Parse install string to numeric value for comparison."""
        if not installs_str or installs_str == '0':
            return 0
        
        # Remove commas and extract number
        installs_str = installs_str.replace(',', '').replace('+', '').strip()
        
        multipliers = {
            'K': 1000,
            'M': 1000000,
            'B': 1000000000
        }
        
        for suffix, multiplier in multipliers.items():
            if installs_str.upper().endswith(suffix):
                try:
                    num = float(installs_str[:-1])
                    return int(num * multiplier)
                except:
                    return 0
        
        try:
            return int(float(installs_str))
        except:
            return 0



