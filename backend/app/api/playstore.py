"""Play Store search API endpoint."""
from fastapi import APIRouter, HTTPException, Query
from app.services.playstore_service import PlayStoreService
from typing import Optional

router = APIRouter()
playstore_service = PlayStoreService()


@router.get("/search")
async def search_playstore(
    keyword: str = Query(..., description="Keyword to search"),
    limit: int = Query(20, ge=1, le=50, description="Maximum number of results")
):
    """
    Search Google Play Store for apps by keyword.
    
    Returns:
        - Top apps matching the keyword
        - App metadata (title, rating, installs, etc.)
        - Keyword frequency in titles
    """
    if not keyword or not keyword.strip():
        raise HTTPException(status_code=400, detail="Keyword is required")
    
    try:
        result = playstore_service.search_apps(keyword.strip(), limit=limit)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching Play Store: {str(e)}")



