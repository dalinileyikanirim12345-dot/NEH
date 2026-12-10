const { app, BrowserWindow, protocol, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

protocol.registerSchemesAsPrivileged([{
  scheme: 'neh',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
}]);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.litertlm': 'application/octet-stream',
};

async function registerLocalAppProtocol() {
  const root = path.resolve(app.getAppPath(), 'app-dist');
  await protocol.handle('neh', (request) => {
    const url = new URL(request.url);
    if (url.hostname !== 'app') return new Response('Not found', { status: 404 });
    let relativePath;
    try { relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html'; }
    catch { return new Response('Bad path', { status: 400 }); }
    const filePath = path.resolve(root, relativePath);
    if (filePath !== root && !filePath.startsWith(root + path.sep)) return new Response('Forbidden', { status: 403 });
    try {
      const stat = fs.statSync(filePath);
      if (!stat.isFile()) return new Response('Not found', { status: 404 });
      const body = Readable.toWeb(fs.createReadStream(filePath));
      return new Response(body, { headers: { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'Content-Length': String(stat.size), 'Cache-Control': 'no-store' } });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 900, minHeight: 650,
    backgroundColor: '#0b1020', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  // Uygulamanın web arayüzü ve AI modeli EXE içindeki yerel dosyalardan açılır.
  void win.loadURL('neh://app/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(async () => {
  await registerLocalAppProtocol();
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
