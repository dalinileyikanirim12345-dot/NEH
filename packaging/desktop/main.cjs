const { app, BrowserWindow, dialog, protocol, screen, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

const SMOKE_TEST = process.argv.includes('--smoke-test');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.litertlm': 'application/octet-stream',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.webmanifest': 'application/manifest+json',
};

protocol.registerSchemesAsPrivileged([{
  scheme: 'neh',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
}]);

function diagnosticPath() {
  if (process.env.NEH_DESKTOP_SMOKE_LOG) return process.env.NEH_DESKTOP_SMOKE_LOG;
  try {
    if (app.isReady()) return path.join(app.getPath('userData'), 'desktop.log');
  } catch { /* Fall back to a writable system directory during early startup. */ }
  return path.join(process.env.APPDATA || process.env.TEMP || process.cwd(), 'OgrenciHayati', 'desktop.log');
}

function log(message, error) {
  const detail = error ? `${message}\n${error.stack || error.message || String(error)}` : message;
  console.error(`[Öğrenci Hayatı] ${detail}`);
  try {
    const logPath = diagnosticPath();
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${detail}\n`, 'utf8');
  } catch (writeError) {
    console.error(`[Öğrenci Hayatı] Tanılama kaydı yazılamadı: ${writeError.message || writeError}`);
  }
}

function failStartup(message, error) {
  log(SMOKE_TEST ? `SMOKE_FAIL ${message}` : message, error);
  if (SMOKE_TEST) {
    app.exit(1);
    return;
  }
  dialog.showErrorBox(
    'Öğrenci Hayatı açılamadı',
    `${message}\n\nTanılama ayrıntıları: ${diagnosticPath()}\n\nUygulamayı kapatıp yeniden deneyin. Sorun sürerse bu dosyayı destek ekibine iletin.`,
  );
  app.quit();
}

async function registerLocalAppProtocol() {
  const root = path.resolve(app.getAppPath(), 'app-dist');
  const indexPath = path.join(root, 'index.html');
  if (!fs.existsSync(indexPath)) throw new Error(`Uygulama dosyaları bulunamadı: ${indexPath}`);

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
    } catch (error) {
      log(`Yerel dosya okunamadı: ${relativePath}`, error);
      return new Response('Local application file not found', { status: 404 });
    }
  });
  log(`Yerel uygulama hazır: ${indexPath}`);
}

function createWindow() {
  const { width: workWidth, height: workHeight } = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.min(1280, workWidth);
  const height = Math.min(820, workHeight);
  const win = new BrowserWindow({
    width, height,
    minWidth: Math.min(900, workWidth), minHeight: Math.min(600, workHeight),
    backgroundColor: '#0b1020', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true },
  });

  win.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (isMainFrame) failStartup(`Uygulama ekranı yüklenemedi (${errorCode}: ${errorDescription}). Adres: ${validatedURL}`);
  });
  win.webContents.on('render-process-gone', (_event, details) => {
    failStartup(`Uygulama görüntüleyicisi beklenmedik biçimde kapandı: ${details.reason} (kod ${details.exitCode}).`);
  });
  win.webContents.on('unresponsive', () => log('Arayüz yanıt vermiyor; büyük model yüklenmesi veya yetersiz bellek söz konusu olabilir.'));
  win.webContents.on('responsive', () => log('Arayüz yeniden yanıt vermeye başladı.'));

  win.loadURL('neh://app/index.html').then(() => {
    log('Ana sayfa yüklendi.');
    if (!SMOKE_TEST) return;
    setTimeout(async () => {
      try {
        const state = await win.webContents.executeJavaScript(`(() => {
          const root = document.getElementById('root');
          return { url: location.href, title: document.title, rootFound: Boolean(root), appRendered: Boolean(root && root.childElementCount > 0), bodyText: (document.body?.innerText || '').slice(0, 180) };
        })()`);
        if (!state.rootFound || !state.appRendered) throw new Error(`Arayüz kökü oluşturulmadı: ${JSON.stringify(state)}`);
        log(`SMOKE_PASS ${JSON.stringify(state)}`);
        app.exit(0);
      } catch (error) {
        failStartup('Paket açıldı ancak uygulama arayüzü doğrulanamadı.', error);
      }
    }, 2000);
  }).catch((error) => failStartup('Uygulamanın yerel başlangıç sayfası açılamadı.', error));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  return win;
}

app.whenReady().then(async () => {
  try {
    await registerLocalAppProtocol();
    createWindow();
    app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  } catch (error) {
    failStartup('Uygulamanın yerel dosyaları başlatılamadı.', error);
  }
}).catch((error) => failStartup('Masaüstü uygulaması başlatılamadı.', error));

process.on('uncaughtException', (error) => failStartup('Beklenmeyen uygulama hatası oluştu.', error));
process.on('unhandledRejection', (error) => failStartup('Uygulama başlatılırken beklenmeyen bir işlem başarısız oldu.', error instanceof Error ? error : new Error(String(error))));
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
