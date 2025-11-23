"""Rising apps API endpoint."""
from fastapi import APIRouter, HTTPException, Query
from app.services.rising_apps_service import RisingAppsService
from typing import Optional

router = APIRouter()
rising_apps_service = RisingAppsService()


@router.get("/rising")
async def get_rising_apps(
    use_cache: bool = Query(True, description="Use cached results if available")
):
    """
    Get new and rising apps.
    
    Scrapes:
        - Top New Apps
        - Productivity category
        - Education category
    
    Filters:
        - Released within last 60 days
        - Rating > 4.3
    
    Returns:
        - List of apps with metadata
        - Reason for inclusion
        - Last updated timestamp
    """
    try:
        result = rising_apps_service.get_rising_apps(use_cache=use_cache)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching rising apps: {str(e)}")



