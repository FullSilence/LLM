/**
 * Хост-половина плагина самообновления DSH.
 *
 * Две операции:
 *  1. GET  /dsh-version-updater/api — текущая версия хоста; с ?check=1 —
 *     также последняя версия из релизов GitHub deepseek-ai/deepseek-harness
 *     (включая пре-релизы; берётся максимум по semver среди релизов без draft).
 *  2. POST /dsh-version-updater/api { version } — установка
 *     `npm install -g @deepseek-ai/dsh@<version>` и перезапуск сервиса
 *     `systemctl restart dsh.service` (запасной путь — SIGTERM себе:
 *     юнит dsh.service имеет Restart=always).
 *
 * Мост «браузер → хост» — HTTP-маршрут того же origin (тот же приём,
 * что у @local/system-prompt-editor): typert Remote требует сборочного
 * шага, которого у локального бандла нет.
 * @module @local/dsh-version-updater
 */

import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** Имя Cordis-плагина. */
export const name = 'dsh-version-updater'

/** Веб-сервер, которому принадлежит маршрут. */
export const inject = ['webServer']

/** Путь маршрута; строковый литерал продублирован в client.js. */
const ROUTE = '/dsh-version-updater/api'

/** Лента релизов GitHub: последние 10, включая пре-релизы. */
const GITHUB_RELEASES = 'https://api.github.com/repos/deepseek-ai/deepseek-harness/releases?per_page=10'

/** Пакет, который обновляется. */
const PACKAGE = '@deepseek-ai/dsh'

/** Строгий формат версии: только точный semver, без тегов и путей. */
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-.]+)?$/

/** Тег релиза: `dsh-v0.3.0-rc.1` → версия `0.3.0-rc.1`. */
const TAG_RE = /^dsh-v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z-.]+)?)$/

/** Верхняя граница тела POST-запроса. */
const MAX_BODY_BYTES = 4096

/** Таймаут установки npm, мс. */
const INSTALL_TIMEOUT_MS = 300_000

/** Таймаут запроса к GitHub, мс. */
const GITHUB_TIMEOUT_MS = 10_000

/** Задержка перед перезапуском, мс: даём клиенту получить ответ. */
const RESTART_DELAY_MS = 800

/** Systemd-юнит хоста; перезапуск через него — основной путь. */
const SERVICE_UNIT = 'dsh.service'

/**
 * Кэш версии запущенного хоста: вычисляется один раз при первом обращении,
 * потому что после `npm install -g` файлы на диске уже новые, а процесс —
 * старый; повторное чтение package.json показало бы неверную версию.
 */
let currentCache

/**
 * Версия запущенного DSH: package.json пакета, из которого запущен бинарник.
 * Два источника пути: cmdline процесса (`.../bin/dsh`) и префикс execPath.
 * @returns {string | null} версия либо null, если пакет не найден.
 */
function currentVersion() {
  if (currentCache !== undefined) return currentCache
  currentCache = null
  const candidates = []
  try {
    const args = readFileSync('/proc/self/cmdline', 'utf8').split('\0').filter(Boolean)
    const bin = args.find((argument) => /\/bin\/dsh$/.test(argument))
    if (bin !== undefined) {
      candidates.push(join(dirname(dirname(bin)), 'lib/node_modules/@deepseek-ai/dsh/package.json'))
    }
  } catch {
    // /proc недоступен (не Linux) — остаётся запасной источник.
  }
  try {
    candidates.push(join(dirname(dirname(process.execPath)), 'lib/node_modules/@deepseek-ai/dsh/package.json'))
  } catch {
    // execPath не определён — пропускаем.
  }
  for (const path of candidates) {
    try {
      if (!existsSync(path)) continue
      const version = JSON.parse(readFileSync(path, 'utf8')).version
      if (typeof version === 'string' && SEMVER_RE.test(version)) {
        currentCache = version
        return version
      }
    } catch {
      // Битый манифест — пробуем следующий источник.
    }
  }
  return null
}

/**
 * Разбор semver на числа и пре-идентификаторы.
 * @param value - строка версии.
 * @returns объект сравнения либо null.
 */
function parseSemver(value) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/.exec(value)
  if (match === null) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    pre: match[4] === undefined ? [] : match[4].split('.'),
  }
}

/**
 * Сравнение версий по правилам semver 2.0 (разряд, затем пре-релиз < релиз).
 * @param left - версия A.
 * @param right - версия B.
 * @returns -1, 0 или 1; при неразбираемом входе — 0.
 */
function compareSemver(left, right) {
  const a = parseSemver(left)
  const b = parseSemver(right)
  if (a === null || b === null) return 0
  for (const key of ['major', 'minor', 'patch']) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1
  }
  if (a.pre.length === 0 && b.pre.length === 0) return 0
  // Релиз старше любого пре-релиза своей версии.
  if (a.pre.length === 0) return 1
  if (b.pre.length === 0) return -1
  for (let index = 0; index < Math.max(a.pre.length, b.pre.length); index += 1) {
    const x = a.pre[index]
    const y = b.pre[index]
    if (x === undefined) return -1
    if (y === undefined) return 1
    const numericX = /^\d+$/.test(x) ? Number(x) : null
    const numericY = /^\d+$/.test(y) ? Number(y) : null
    if (numericX !== null && numericY !== null) {
      if (numericX !== numericY) return numericX < numericY ? -1 : 1
    } else if (numericX !== null) {
      return -1
    } else if (numericY !== null) {
      return 1
    } else if (x !== y) {
      return x < y ? -1 : 1
    }
  }
  return 0
}

/**
 * Последняя версия из релизов GitHub: среди релизов без пометки draft с тегами
 * `dsh-v*` берётся максимум по semver (надёжнее порядка выдачи API).
 * @returns {Promise<string>} версия.
 */
async function latestVersion() {
  const response = await fetch(GITHUB_RELEASES, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'dsh-version-updater',
      'x-github-api-version': '2022-11-28',
    },
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error('VU_GITHUB_HTTP_' + response.status)
  const list = await response.json()
  if (!Array.isArray(list)) throw new Error('VU_GITHUB_SHAPE')
  let best = null
  for (const release of list) {
    if (release === null || typeof release !== 'object' || release.draft === true) continue
    const match = typeof release.tag_name === 'string' ? TAG_RE.exec(release.tag_name) : null
    if (match === null) continue
    if (best === null || compareSemver(match[1], best) > 0) best = match[1]
  }
  if (best === null) throw new Error('VU_NO_RELEASES')
  return best
}

/** Флаг занятости: параллельные установки запрещены. */
let updateBusy = false

/**
 * Установка версии через npm с ограничением времени и срезом вывода ошибки.
 * @param version - точная версия (проверена вызывающей стороной).
 * @returns промис завершения с кодом 0 или ошибкой VU_INSTALL_FAILED.
 */
function runNpmInstall(version) {
  return new Promise((resolve, reject) => {
    const child = spawn('npm', ['install', '-g', `${PACKAGE}@${version}`, '--no-fund', '--no-audit'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let tail = ''
    const timer = setTimeout(() => child.kill('SIGKILL'), INSTALL_TIMEOUT_MS)
    child.stdout.on('data', (chunk) => { tail = (tail + chunk).slice(-8192) })
    child.stderr.on('data', (chunk) => { tail = (tail + chunk).slice(-8192) })
    child.on('error', () => {
      clearTimeout(timer)
      reject(new Error('VU_NPM_SPAWN'))
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      if (code === 0) {
        resolve()
        return
      }
      // Сырой вывод npm — только в лог хоста; клиенту уходит код ошибки.
      console.error('[dsh-version-updater] npm install failed (code %s):\n%s', code, tail)
      reject(new Error('VU_INSTALL_FAILED'))
    })
  })
}

/**
 * Перезапуск хоста: основной путь — systemd-юнит (Restart=always подстрахует),
 * запасной — SIGTERM самому себе, если systemctl недоступен.
 */
function scheduleRestart() {
  setTimeout(() => {
    const child = spawn('systemctl', ['restart', SERVICE_UNIT], { detached: true, stdio: 'ignore' })
    child.on('error', () => {
      try {
        process.kill(process.pid, 'SIGTERM')
      } catch {
        // Процесс уже завершается — перезапуск не нужен.
      }
    })
    child.unref()
  }, RESTART_DELAY_MS)
}

/** Отправляет JSON-ответ. */
function send(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

/** Дочитывает тело запроса с ограничением размера. */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        const error = new Error('VU_BODY_TOO_LARGE')
        error.status = 413
        reject(error)
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

/**
 * Монтирует API-маршрут плагина.
 * @param ctx - контекст плагина.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    async handler(req, res) {
      try {
        if (req.method === 'GET' || req.method === 'HEAD') {
          const current = currentVersion()
          const requestUrl = new URL(req.url, 'http://localhost')
          if (requestUrl.searchParams.get('check') !== '1') {
            send(res, 200, { current })
            return
          }
          try {
            const latest = await latestVersion()
            send(res, 200, {
              current,
              latest,
              available: current !== null && compareSemver(latest, current) > 0,
              checkedAt: Date.now(),
            })
          } catch (error) {
            // Сеть или форма ответа GitHub — отдельная ветка с кодом ошибки.
            const code = error instanceof Error && /^VU_/.test(error.message)
              ? error.message
              : 'VU_GITHUB_UNREACHABLE'
            send(res, 502, { current, error: code })
          }
          return
        }
        if (req.method !== 'POST') {
          res.writeHead(405, { allow: 'GET, HEAD, POST' })
          res.end()
          return
        }
        if (updateBusy) {
          send(res, 409, { error: 'VU_BUSY' })
          return
        }
        const parsed = JSON.parse(await readBody(req))
        const version = typeof parsed?.version === 'string' ? parsed.version : ''
        if (!SEMVER_RE.test(version)) {
          send(res, 400, { error: 'VU_BAD_VERSION' })
          return
        }
        updateBusy = true
        try {
          await runNpmInstall(version)
          send(res, 200, { ok: true, version, restarting: true })
          scheduleRestart()
        } finally {
          updateBusy = false
        }
      } catch (error) {
        // readBody мог уничтожить сокет — в закрытый ответ писать нельзя.
        if (!res.destroyed && !res.writableEnded) {
          const status = error?.status === 413 ? 413 : error?.message === 'VU_BAD_VERSION' ? 400 : 500
          const code = error instanceof Error && /^VU_/.test(error.message) ? error.message : 'VU_INTERNAL'
          send(res, status, { error: code })
        }
      }
    },
  }), 'dsh-version-updater: API-маршрут')
}
