import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

function chromePath() {
  const env = process.env;
  if (env.PV_CHROME) return env.PV_CHROME;

  if (process.platform === 'win32') {
    const roots = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean);
    return roots.map((root) => join(root, 'Google/Chrome/Application/chrome.exe')).find(existsSync) ?? 'chrome.exe';
  }
  if (process.platform === 'darwin') {
    const app = 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    return ['/', homedir()].map((root) => join(root, app)).find(existsSync) ?? 'google-chrome';
  }
  return (
    [
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
    ].find(existsSync) ?? 'google-chrome'
  );
}

function launch(profile, extra) {
  return spawn(
    chromePath(),
    [
      '--headless=new',
      '--remote-debugging-pipe',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--disable-extensions',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-renderer-backgrounding',
      '--mute-audio',
      '--window-size=1920,1200',
      ...extra.split(/\s+/).filter(Boolean),
      '--ignore-gpu-blocklist',
      '--enable-gpu-rasterization',
      '--enable-blink-features=CanvasDrawElement',
      '--force-color-profile=srgb',
      '--disable-gpu-vsync',
      '--disable-frame-rate-limit',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'], windowsHide: true },
  );
}

function pageError(details) {
  return new Error(details.exception?.description ?? details.text);
}

function connect(browser) {
  const [, , stderr, input, output] = browser.stdio;
  const pending = new Map();
  let id = 0,
    buffer = '',
    diagnostics = '',
    failure;

  function fail(error) {
    failure ??= error;
    for (const request of pending.values()) request.reject(failure);
    pending.clear();
  }

  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      if (failure && method !== 'Browser.close') return reject(failure);
      const message = JSON.stringify({ id: ++id, method, params, sessionId });
      pending.set(id, { resolve, reject });
      input.write(message + '\0');
    });
  }

  function receive(message) {
    const { id, method, result, error, params } = message;
    if (method === 'Runtime.exceptionThrown') return fail(pageError(params.exceptionDetails));
    if (method === 'Inspector.targetCrashed') return fail(new Error('Chrome renderer crashed'));
    const request = pending.get(id);
    if (!request) return;
    pending.delete(id);
    if (error) request.reject(new Error(error.message));
    else request.resolve(result);
  }

  browser.on('error', (error) => fail(new Error(`Cannot run Chrome. Check PV_CHROME. ${error.message}`)));
  const exited = new Promise((resolve) =>
    browser.once('close', (code, signal) => {
      fail(new Error(`Chrome exited (${signal ?? code}). ${diagnostics.trim()}`));
      resolve();
    }),
  );
  stderr?.setEncoding('utf8').on('data', (chunk) => {
    diagnostics = (diagnostics + chunk).slice(-2000);
  });
  input?.on('error', fail);
  output?.on('error', fail);
  output?.setEncoding('utf8').on('data', (chunk) => {
    const messages = (buffer + chunk).split('\0');
    buffer = messages.pop();
    try {
      for (const message of messages) receive(JSON.parse(message));
    } catch (error) {
      fail(error);
    }
  });

  async function close() {
    if (input?.writable) send('Browser.close').catch(() => {});
    await Promise.race([exited, delay(1500, undefined, { ref: false })]);
    if (browser.exitCode === null && browser.signalCode === null) browser.kill();
    await exited;
  }

  return { send, fail, close };
}

export async function openPage(url) {
  if (process.env.PV_ARGS !== undefined) return startChrome(url, process.env.PV_ARGS);
  if (process.platform !== 'win32') return startChrome(url, '');
  try {
    return await startChrome(url, '--use-angle=gl --force_high_performance_gpu');
  } catch (error) {
    if (!error.message.includes('no WebGL2')) throw error;
    return startChrome(url, '');
  }
}

async function startChrome(url, extra) {
  const profile = await mkdtemp(join(tmpdir(), 'flowey-chrome-'));
  let connection, timer;
  async function close() {
    await connection?.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 });
  }

  try {
    connection = connect(launch(profile, extra));
    const { send, fail } = connection;
    timer = setTimeout(() => fail(new Error(`Renderer did not become ready within 60 seconds at ${url}`)), 60000);
    const { targetInfos } = await send('Target.getTargets');
    const page =
      targetInfos.find((target) => target.type === 'page') ??
      (await send('Target.createTarget', { url: 'about:blank' }));
    const { sessionId } = await send('Target.attachToTarget', { targetId: page.targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    await call('Runtime.enable');
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1200,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const { errorText } = await call('Page.navigate', { url });
    if (errorText) throw new Error(`Cannot open ${url}. ${errorText}`);

    async function evaluate(fn, arg) {
      const { result, exceptionDetails } = await call('Runtime.evaluate', {
        expression: `(${fn})(${JSON.stringify(arg)})`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (exceptionDetails) throw pageError(exceptionDetails);
      return result.value;
    }

    for (;;) {
      try {
        if (await evaluate(() => window.PV_READY === true)) return { evaluate, close };
      } catch (error) {
        if (!/Cannot find context|Execution context was destroyed/.test(error.message)) throw error;
      }
      await delay(60);
    }
  } catch (error) {
    await close();
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
