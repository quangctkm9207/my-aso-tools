"""Keyword trends API endpoint."""
from fastapi import APIRouter, HTTPException, Query
from app.services.trends_service import TrendsService
from typing import Optional

router = APIRouter()
trends_service = TrendsService()


@router.get("/trends")
async def get_keyword_trends(keyword: str = Query(..., description="Keyword to analyze")):
    """
    Get Google Trends data for a keyword.
    
    Returns:
        - 12-month weekly trend data
        - Rising related queries
        - Trend score and status
    """
    if not keyword or not keyword.strip():
        raise HTTPException(status_code=400, detail="Keyword is required")
    
    try:
        result = trends_service.get_trends_data(keyword.strip())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching trends: {str(e)}")



