# ASO Research Tool

A local web dashboard for keyword and app-trend exploration. Built for personal ASO (App Store Optimization) research.

Available as both a **web application** and a **desktop app** (Electron).

## Features

1. **Keyword Explorer** - Analyze Google Trends data for keywords
2. **Play Store Keyword Search** - Scrape and analyze apps by keyword
3. **Keyword Difficulty / Opportunity Score** - Comprehensive scoring algorithm
4. **New & Rising Apps Detector** - Discover trending apps
5. **Simple Dashboard** - View recent keywords and scores

## Tech Stack

### Frontend
- Next.js 14+ (TypeScript)
- TailwindCSS
- Shadcn UI components
- Recharts for data visualization
- Axios for API calls
- Electron for desktop app

### Backend
- Python 3.11+
- FastAPI
- Uvicorn
- google-play-scraper
- pytrends
- pandas
- SQLite (via SQLModel)

## Project Structure

```
MyASOTools/
├── frontend/              # Next.js application
│   ├── app/              # App router pages
│   ├── components/       # React components
│   ├── electron/         # Electron main process files
│   └── lib/              # Utilities and API client
├── backend/              # FastAPI application
│   ├── app/
│   │   ├── api/         # API route handlers
│   │   ├── services/    # Business logic
│   │   └── models/      # Database models
│   └── requirements.txt
└── README.md
```

## Setup Instructions

### Option 1: Web Application (Development)

#### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
```

3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Run the FastAPI server:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

#### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file:
```bash
cp .env.local.example .env.local
```

4. Run the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Option 2: Desktop Application (Electron)

#### Development Mode

1. Install all dependencies (backend and frontend):
```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

2. Run the Electron app in development mode:
```bash
npm run electron:dev
```

This will:
- Start the Next.js dev server
- Start the Python backend automatically
- Launch the Electron window

#### Building Desktop App

1. Build the Next.js app and create Electron executable:
```bash
cd frontend
npm run electron:build
```

For platform-specific builds:
```bash
npm run electron:build:win    # Windows
npm run electron:build:mac    # macOS
npm run electron:build:linux  # Linux
```

2. The executable will be in `frontend/dist/` directory

**Note**: For production builds, you'll need to bundle the Python backend. Options:
- Use PyInstaller to create a Python executable
- Include Python runtime in the Electron app
- Use a tool like `electron-builder` with custom build scripts

## API Endpoints

### GET /api/keyword/trends?keyword=xxx
Returns Google Trends data including:
- 12-month weekly trend data
- Rising related queries
- Trend score and status

### GET /api/playstore/search?keyword=xxx&limit=20
Returns Play Store search results:
- Top apps matching the keyword
- App metadata (title, rating, installs, etc.)
- Keyword frequency in titles

### GET /api/keyword/score?keyword=xxx
Returns comprehensive keyword scores:
- `trend_score`: Based on Google Trends (0-1)
- `competition_score`: Based on Play Store competition (0-1)
- `difficulty_score`: Same as competition_score
- `opportunity_score`: trend_score × (1 - competition_score)
- `details`: Additional metrics breakdown

### GET /api/apps/rising?use_cache=true
Returns new and rising apps:
- Apps released within last 60 days
- Rating > 4.3
- Includes reason for inclusion
- Cached for 6 hours by default

## Scoring Algorithm

### Trend Score (0-1)
- Based on Google Trends normalized 12-month value
- Weighted toward recent data (last 3 months)
- +0.1 boost if "rising queries" show strong upward trends

### Competition Score (0-1)
Based on Play Store results:
- Higher if apps have high installs
- Higher if top competitors have >4.6 rating
- Higher if keywords appear in many titles
- Higher if many apps appear in top 10

### Opportunity Score (0-1)
Formula: `opportunity_score = trend_score × (1 - competition_score)`

## Usage

### Web Application
1. Start the backend server (port 8000)
2. Start the frontend server (port 3000)
3. Open `http://localhost:3000` in your browser

### Desktop Application
1. Run `npm run electron:dev` for development
2. Or build and run the executable from `dist/` folder
3. The app will automatically start the backend when launched

## Notes

- This is a personal tool, designed for simplicity and ease of iteration
- Google Trends API has rate limits - be mindful of request frequency
- Play Store scraping may be rate-limited - the tool includes basic error handling
- Rising apps are cached for 6 hours to reduce API calls
- For desktop app production builds, ensure Python is available in the system PATH

## License

Personal use only.
