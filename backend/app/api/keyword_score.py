"""Keyword scoring API endpoint."""
from fastapi import APIRouter, HTTPException, Query
from app.services.scoring_service import ScoringService
from typing import Optional

router = APIRouter()
scoring_service = ScoringService()


@router.get("/score")
async def get_keyword_score(keyword: str = Query(..., description="Keyword to score")):
    """
    Get comprehensive keyword scores.
    
    Returns:
        - trend_score: Based on Google Trends (0-1)
        - competition_score: Based on Play Store competition (0-1)
        - difficulty_score: Same as competition_score
        - opportunity_score: trend_score * (1 - competition_score)
        - details: Additional metrics breakdown
    """
    if not keyword or not keyword.strip():
        raise HTTPException(status_code=400, detail="Keyword is required")
    
    try:
        result = scoring_service.calculate_keyword_score(keyword.strip())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating score: {str(e)}")



