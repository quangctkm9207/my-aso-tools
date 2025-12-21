#!/usr/bin/env python
"""
Standalone script to start the backend server.
Can be used by Electron or run directly.
"""
import sys
import os
import uvicorn

# Add the app directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=False,
        log_level="info"
    )

