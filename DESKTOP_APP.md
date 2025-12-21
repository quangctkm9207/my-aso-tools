# Desktop App Guide

## Quick Start

### Development Mode

Run the desktop app in development mode (with hot-reload):

```bash
cd frontend
npm run electron:dev
```

This will:
1. Start the Next.js development server
2. Automatically start the Python backend
3. Launch the Electron window
4. Enable hot-reload for both frontend and backend changes

### Building the Desktop App

#### Prerequisites

1. **Python must be installed** on the target system
2. **Backend dependencies** must be installed:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

#### Build Steps

1. **Build for Windows:**
   ```bash
   cd frontend
   npm run electron:build:win
   ```

2. **Build for macOS:**
   ```bash
   cd frontend
   npm run electron:build:mac
   ```

3. **Build for Linux:**
   ```bash
   cd frontend
   npm run electron:build:linux
   ```

4. **Build for current platform:**
   ```bash
   cd frontend
   npm run electron:build
   ```

The executable will be in `frontend/dist/` directory.

## How It Works

### Architecture

1. **Electron Main Process** (`electron/main.js`):
   - Manages the application window
   - Automatically starts the Python backend as a subprocess
   - Handles backend lifecycle (start/stop)
   - Communicates with the renderer process

2. **Next.js Frontend**:
   - Built as a static export
   - Served from the Electron window
   - Connects to backend at `http://localhost:8000`

3. **Python Backend**:
   - Started automatically when the app launches
   - Runs on `127.0.0.1:8000`
   - Stops automatically when the app closes

### Backend Integration

The Electron app automatically:
- Detects if running in development or production
- Starts the Python backend using `python -m uvicorn`
- Monitors backend process for errors
- Shuts down backend gracefully on app exit

### Production Build Considerations

For a true standalone executable, you have two options:

#### Option 1: Bundle Python Runtime (Recommended for Distribution)

1. Use PyInstaller to create a Python executable:
   ```bash
   cd backend
   pip install pyinstaller
   pyinstaller --onefile --name aso-backend start_backend.py
   ```

2. Update `electron/main.js` to use the bundled executable instead of `python`

3. Include the executable in the Electron build

#### Option 2: Require Python Installation (Current Implementation)

- Users must have Python 3.11+ installed
- Backend dependencies must be installed
- Simpler setup, but requires Python on target system

## Troubleshooting

### Backend Won't Start

1. **Check Python is installed:**
   ```bash
   python --version
   ```

2. **Check backend dependencies:**
   ```bash
   cd backend
   pip list | grep fastapi
   ```

3. **Check backend path:**
   - Development: `../../backend`
   - Production: Check `process.resourcesPath` in Electron

### Port Already in Use

If port 8000 is already in use:
1. Close any other instances of the app
2. Or modify `electron/main.js` to use a different port

### Build Errors

1. **Missing dependencies:**
   ```bash
   npm install
   ```

2. **Next.js build fails:**
   ```bash
   npm run build
   ```

3. **Electron builder issues:**
   - Check Node.js version (should be 18+)
   - Clear cache: `rm -rf node_modules/.cache`

## Customization

### App Icon

1. Create icons in `frontend/electron/`:
   - `icon.ico` (Windows, 256x256)
   - `icon.icns` (macOS, 512x512)
   - `icon.png` (Linux, 512x512)

2. Update `package.json` build config to reference icons

### Window Size

Edit `electron/main.js`:
```javascript
mainWindow = new BrowserWindow({
  width: 1400,  // Change width
  height: 900,  // Change height
  // ...
});
```

### Backend Port

Edit `electron/main.js`:
```javascript
const uvicornArgs = [
  '-m', 'uvicorn',
  'app.main:app',
  '--host', '127.0.0.1',
  '--port', '8001'  // Change port
];
```

## Distribution

### Windows
- Creates an NSIS installer in `dist/`
- Users can install via the `.exe` installer

### macOS
- Creates a `.dmg` file
- Users can drag the app to Applications

### Linux
- Creates an `AppImage`
- Users can make it executable and run directly

## Notes

- The app automatically manages the backend lifecycle
- No need to manually start/stop servers
- Backend runs locally, no external dependencies
- All data stays on your machine

