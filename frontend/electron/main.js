const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let backendProcess = null;
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

// Path to Python backend
const getBackendPath = () => {
  if (isDev) {
    // Development: use the actual backend directory
    return path.join(__dirname, '../../backend');
  } else {
    // Production: backend should be bundled with the app
    return path.join(process.resourcesPath, 'backend');
  }
};

// Start Python backend
function startBackend() {
  const backendPath = getBackendPath();
  const pythonScript = path.join(backendPath, 'app', 'main.py');
  
  // Check if Python is available
  const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
  
  // Check if backend exists
  if (!fs.existsSync(pythonScript)) {
    console.error('Backend not found at:', pythonScript);
    return null;
  }

  // Start uvicorn server
  const uvicornArgs = [
    '-m', 'uvicorn',
    'app.main:app',
    '--host', '127.0.0.1',
    '--port', '8000'
  ];

  console.log('Starting backend:', pythonCmd, uvicornArgs.join(' '));
  
  backendProcess = spawn(pythonCmd, uvicornArgs, {
    cwd: backendPath,
    stdio: 'pipe',
    shell: process.platform === 'win32'
  });

  backendProcess.stdout.on('data', (data) => {
    console.log(`Backend: ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    console.error(`Backend Error: ${data}`);
  });

  backendProcess.on('close', (code) => {
    console.log(`Backend process exited with code ${code}`);
    backendProcess = null;
  });

  backendProcess.on('error', (err) => {
    console.error('Failed to start backend:', err);
    if (mainWindow) {
      mainWindow.webContents.send('backend-error', err.message);
    }
  });

  return backendProcess;
}

// Stop Python backend
function stopBackend() {
  if (backendProcess) {
    console.log('Stopping backend...');
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', backendProcess.pid, '/F', '/T']);
    } else {
      backendProcess.kill('SIGTERM');
    }
    backendProcess = null;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'icon.png')
  });

  // Load the app
  if (isDev) {
    // Development: load from Next.js dev server
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    // Production: load from Next.js build
    mainWindow.loadFile(path.join(__dirname, '../out/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App event handlers
app.whenReady().then(() => {
  // Start backend first
  startBackend();
  
  // Wait a bit for backend to start, then create window
  setTimeout(() => {
    createWindow();
  }, 2000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  stopBackend();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  stopBackend();
});

// IPC handlers
ipcMain.handle('get-backend-status', () => {
  return backendProcess !== null;
});

ipcMain.handle('restart-backend', () => {
  stopBackend();
  setTimeout(() => {
    startBackend();
  }, 1000);
  return true;
});

