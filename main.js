const { app, BrowserWindow, session, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let proxyList;
try {
  proxyList = JSON.parse(fs.readFileSync('proxies.json', 'utf8'));
} catch (error) {
  console.error('Failed to load proxies:', error);
  proxyList = [];
}

let currentProxyIndex = 0;
const proxyTimeout = 10000; // 10 seconds timeout

function setProxy(index) {
  if (index >= 0 && index < proxyList.length) {
    const proxy = proxyList[index];
    const proxyRules = `${proxy.protocol.toLowerCase()}=${proxy.ip}:${proxy.port.trim()}`;

    console.log(`Setting proxy to ${proxyRules}`);

    let timeoutHandle;

    const setProxyPromise = new Promise((resolve, reject) => {
      session.defaultSession.setProxy({ proxyRules }, (error) => {
        if (error) {
          console.error('Failed to set proxy:', error);
          reject(error);
        } else {
          console.log(`Proxy set to ${proxyRules}`);
          BrowserWindow.getAllWindows().forEach(win => {
            win.webContents.send('proxy-changed', proxyRules);
          });
          resolve();
        }
      });
    });

    const timeoutPromise = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error('Proxy connection timed out'));
      }, proxyTimeout);
    });

    Promise.race([setProxyPromise, timeoutPromise])
      .catch((err) => {
        console.error(`Error: ${err.message}`);
        // Move to next proxy on timeout or error
        currentProxyIndex = (currentProxyIndex + 1) % proxyList.length;
        console.log(`Switching to next proxy: ${currentProxyIndex}`);
        setProxy(currentProxyIndex);
      })
      .finally(() => {
        clearTimeout(timeoutHandle);
      });
  } else {
    console.error('Invalid proxy index:', index);
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      enableRemoteModule: false,
      nodeIntegration: false,
    },
  });

  win.loadFile('index.html');

  if (proxyList.length > 0) {
    setProxy(currentProxyIndex);
  } else {
    console.log('No proxies available.');
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.on('next-proxy', () => {
  currentProxyIndex = (currentProxyIndex + 1) % proxyList.length;
  console.log(`Switching to next proxy: ${currentProxyIndex}`);
  setProxy(currentProxyIndex);
});

ipcMain.on('previous-proxy', () => {
  currentProxyIndex = (currentProxyIndex - 1 + proxyList.length) % proxyList.length;
  console.log(`Switching to previous proxy: ${currentProxyIndex}`);
  setProxy(currentProxyIndex);
});

ipcMain.on('disconnect-proxy', () => {
  console.log('Disconnecting proxy.');
  session.defaultSession.setProxy({ mode: 'direct' }, () => {
    console.log('Proxy disconnected.');
    BrowserWindow.getAllWindows().forEach(win => {
      win.webContents.send('proxy-changed', 'None');
    });
  });
});
