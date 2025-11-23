"""FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db import init_db
from app.api import keyword, playstore, keyword_score, apps

app = FastAPI(title="ASO Research Tool API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database
init_db()

# Include routers
app.include_router(keyword.router, prefix="/api/keyword", tags=["keyword"])
app.include_router(playstore.router, prefix="/api/playstore", tags=["playstore"])
app.include_router(keyword_score.router, prefix="/api/keyword", tags=["keyword"])
app.include_router(apps.router, prefix="/api/apps", tags=["apps"])


@app.get("/")
async def root():
    """Health check endpoint."""
    return {"message": "ASO Research Tool API", "status": "healthy"}


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok"}



