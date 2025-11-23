"""Database models for ASO Tools."""
from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime


class KeywordSearch(SQLModel, table=True):
    """Model for storing keyword search history and cache."""
    id: Optional[int] = Field(default=None, primary_key=True)
    keyword: str = Field(index=True)
    trend_score: Optional[float] = None
    competition_score: Optional[float] = None
    opportunity_score: Optional[float] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class AppRecord(SQLModel, table=True):
    """Model for caching rising apps data."""
    id: Optional[int] = Field(default=None, primary_key=True)
    app_id: str = Field(index=True, unique=True)
    title: str
    rating: float
    installs: str
    reviews: int
    released_days_ago: int
    reason: Optional[str] = None
    cached_at: datetime = Field(default_factory=datetime.utcnow)



