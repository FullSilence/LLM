/**
 * Хост-половина редактора системных промптов.
 *
 * Две задачи:
 *  1. Свои секции: источник истины — JSON-файл в домашнем каталоге DSH; включённые
 *     записи регистрируются как обычные секции системного промпта.
 *  2. Просмотр настоящего промпта: событие `system-prompt/assemble` отдаёт полный
 *     собранный набор секций. Слушатель только читает его и возвращает результат
 *     без изменений — текст промпта не подменяется.
 *
 * Мост «браузер → хост» — HTTP-маршрут того же origin: typert Remote требует
 * сборочного шага, которого у локального бандла нет.
 * @module @local/system-prompt-editor
 */

import { mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Имя Cordis-плагина. */
export const name = 'system-prompt-editor'

/** Реестр промпта и веб-сервер, которому принадлежит маршрут. */
export const inject = ['systemPrompt', 'webServer']

/**
 * Путь маршрута. Строковый литерал продублирован в client.js
 * и должен меняться синхронно с этим значением.
 */
const ROUTE = '/system-prompt-sections/api'

/** Верхняя граница тела запроса. */
const MAX_BODY_BYTES = 1024 * 1024

/** Порядок по умолчанию: после инструкций Harness, до суффикса персоны (10200). */
const DEFAULT_ORDER = 9000

/** Максимальная длина текста одной записи. */
const MAX_TEXT_CHARS = 20_000

/** Максимальное количество записей: защита от разрастания реестра и тела запроса. */
const MAX_ENTRIES = 500

/** Сколько собранных секций хранить для показа (защита от гигантских промптов). */
const MAX_CAPTURED_SECTIONS = 200

/**
 * Очередь записи: POST-обработчики выполняют read-modify-write файла,
 * поэтому параллельные запросы сериализуются этой цепочкой промисов.
 * Ошибки не рвут цепочку: следующий запрос выполняется независимо.
 */
let writeChain = Promise.resolve()

/** Файл с пользовательскими секциями. */
function dataFile() {
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(home, 'system-prompt-sections.json')
}

/** Каталог локалей плагина (рядом с этим файлом). */
const LOCALE_DIR = join(dirname(fileURLToPath(import.meta.url)), 'locale')

/**
 * Кэш словарей: id локали → { mtimeMs, size, dict }.
 * JSON-файл перечитывается только когда файл реально изменился
 * (mtimeMs или size не совпали с кэшем); предчтения на старте нет.
 */
const dictCache = new Map()

/**
 * Строгая валидация id локали: только слова и дефис.
 * Отсекает слэши, точки и '..' — защита от path traversal.
 * @param id - идентификатор из имени файла или query-параметра.
 * @returns true если id безопасен для использования в пути.
 */
function isValidLocaleId(id) {
  return typeof id === 'string' && /^[\w-]+$/.test(id)
}

/**
 * Динамически загружает словари локалей с ленивым кэшированием.
 * Список локалей строится из содержимого LOCALE_DIR (никаких захардкоженных
 * языков): каждый файл *.json — одна локаль, id = имя файла без расширения.
 * Файл парсится только при изменении mtimeMs/size; битые или пропавшие
 * файлы молча пропускаются — клиент умеет фолбэк.
 * @returns {Record<string, object>} словари вида { ru: {...}, en: {...} }.
 */
function readDicts() {
  let fileNames
  try {
    fileNames = readdirSync(LOCALE_DIR)
  } catch {
    // Каталог недоступен: считаем, что локалей нет, и чистим кэш.
    dictCache.clear()
    return {}
  }
  const dicts = {}
  const seen = new Set()
  for (const fileName of fileNames) {
    if (!fileName.endsWith('.json')) continue
    const id = fileName.slice(0, -'.json'.length)
    if (!isValidLocaleId(id)) continue
    seen.add(id)
    const path = join(LOCALE_DIR, fileName)
    try {
      const { mtimeMs, size } = statSync(path)
      const cached = dictCache.get(id)
      if (cached && cached.mtimeMs === mtimeMs && cached.size === size) {
        dicts[id] = cached.dict
        continue
      }
      const parsed = JSON.parse(readFileSync(path, 'utf8'))
      const dict = parsed?.dict && typeof parsed.dict === 'object' ? parsed.dict : {}
      dictCache.set(id, { mtimeMs, size, dict })
      dicts[id] = dict
    } catch {
      // Битый или нечитаемый файл пропускаем молча.
    }
  }
  // Удаляем из кэша локали, которых больше нет на диске.
  for (const cachedId of [...dictCache.keys()]) {
    if (!seen.has(cachedId)) dictCache.delete(cachedId)
  }
  return dicts
}

/**
 * Читает один словарь по id локали. Неверный id, отсутствующий или битый
 * файл дают пустой объект — клиент всегда получает { dict: {...} } с кодом 200.
 * @param id - идентификатор локали из query-параметра ?dict=.
 * @returns словарь локали либо {}.
 */
function readOneDict(id) {
  if (!isValidLocaleId(id)) return {}
  return readDicts()[id] ?? {}
}

/** Читает файл; отсутствие или порча дают пустой список, а не падение. */
function readEntries() {
  try {
    const parsed = JSON.parse(readFileSync(dataFile(), 'utf8'))
    return normalize(Array.isArray(parsed?.sections) ? parsed.sections : [])
  } catch {
    return []
  }
}

/** Атомарная запись: временный файл рядом, затем rename. */
function writeEntries(entries) {
  const file = dataFile()
  mkdirSync(dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.tmp`
  try {
    writeFileSync(temp, `${JSON.stringify({ version: 1, sections: entries }, null, 2)}\n`, 'utf8')
    renameSync(temp, file)
  } catch (error) {
    // Сбой записи/переименования: удаляем временный файл,
    // не маскируя при этом исходную ошибку.
    try {
      unlinkSync(temp)
    } catch {
      // Файл мог не создаться или уже исчезнуть — игнорируем.
    }
    throw error
  }
}

/**
 * Приводит список к валидным записям и отбрасывает мусор.
 * @param list - список из файла или из запроса клиента.
 * @returns записи в каноническом виде.
 */
function normalize(list) {
  if (!Array.isArray(list)) return []
  // Жёсткий потолок записей: превышение — ошибка, а не тихое отсечение.
  if (list.length > MAX_ENTRIES) throw new Error('SPE_TOO_MANY_ENTRIES')
  const seen = new Set()
  const entries = []
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue
    const sectionName = typeof raw.name === 'string' ? raw.name.trim() : ''
    if (!sectionName || seen.has(sectionName)) continue
    seen.add(sectionName)
    entries.push({
      name: sectionName,
      text: typeof raw.text === 'string' ? raw.text.slice(0, MAX_TEXT_CHARS) : '',
      order: Number.isFinite(raw.order) ? Number(raw.order) : DEFAULT_ORDER,
      enabled: raw.enabled !== false,
    })
  }
  return entries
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
        // Отдельный сценарий: код 413 (Payload Too Large), а не 400.
        const error = new Error('SPE_BODY_TOO_LARGE')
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
 * Регистрирует пользовательские секции в области видимости плагина.
 * Повторная регистрация с тем же именем заменяет текст: в одном скоупе
 * побеждает последняя живая регистрация.
 * @param ctx - контекст плагина.
 * @param entries - актуальный список записей.
 * @param disposers - карта «имя → диспозер», переиспользуемая между вызовами.
 */
function applyEntries(ctx, entries, disposers) {
  // Один падающий диспозер не должен прерывать очистку остальных:
  // каждый dispose() в своём try/catch, а clear() выполняется в любом случае.
  try {
    for (const dispose of disposers.values()) {
      try {
        dispose()
      } catch {
        // Ошибка конкретного диспозера намеренно проглатывается.
      }
    }
  } finally {
    disposers.clear()
  }
  for (const entry of entries) {
    if (!entry.enabled || !entry.text.trim()) continue
    disposers.set(entry.name, ctx.systemPrompt.section({
      name: entry.name,
      text: entry.text,
      order: entry.order,
    }))
  }
}

/**
 * Превращает собранную презентацию в компактный снимок для страницы.
 * @param presentation - результат сборки (`sections`, `contexts`).
 * @returns снимок либо null, если сборки ещё не было.
 */
function snapshotPrompt(presentation) {
  if (!presentation || !Array.isArray(presentation.sections)) return null
  const sections = presentation.sections
    .slice(0, MAX_CAPTURED_SECTIONS)
    .map((section) => ({
      name: typeof section?.name === 'string' ? section.name : '',
      order: Number.isFinite(section?.order) ? section.order : 0,
      text: typeof section?.text === 'string' ? section.text : '',
      complete: section?.complete === true,
      interpolate: section?.interpolate === true,
    }))
    .sort((left, right) => (left.order - right.order) || left.name.localeCompare(right.name))
  const contexts = Array.isArray(presentation.contexts)
    ? presentation.contexts.map((context) => ({
      name: typeof context?.name === 'string' ? context.name : '',
      text: typeof context?.text === 'string' ? context.text : '',
    }))
    : []
  return { sections, contexts }
}

/**
 * Монтирует редактор: регистрирует секции, открывает маршрут и запоминает
 * последний собранный промпт для просмотра.
 * @param ctx - контекст плагина.
 */
export function apply(ctx) {
  const entries = readEntries()
  const disposers = new Map()
  applyEntries(ctx, entries, disposers)

  // Последняя собранная презентация. Слушатель ничего не меняет: он вызывает
  // next() и возвращает его результат как есть, поэтому промпт остаётся прежним.
  let captured = null
  let announced = false
  ctx.on('system-prompt/assemble', async (assembly, context, next) => {
    const presentation = await next()
    try {
      const snapshot = snapshotPrompt(presentation)
      if (snapshot !== null) {
        captured = {
          ...snapshot,
          capturedAt: Date.now(),
          scope: typeof context?.scope === 'string' ? context.scope : null,
          sessionId: context?.session?.id ?? null,
        }
        if (!announced) {
          announced = true
          console.log(`[system-prompt-editor] снимок собранного промпта: ${snapshot.sections.length} секций`)
        }
      }
    } catch {
      // Просмотр не должен влиять на сборку промпта.
    }
    return presentation
  })

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    async handler(req, res) {
      try {
        if (req.method === 'GET' || req.method === 'HEAD') {
          // Режим одной локали: ?dict=<id> отдаёт только словарь, без sections/prompt.
          const requestUrl = new URL(req.url, 'http://localhost')
          const dictId = requestUrl.searchParams.get('dict')
          if (dictId !== null) {
            send(res, 200, { dict: readOneDict(dictId) })
            return
          }
          // Словари локалей перечитываются лениво по mtime/size — переводы применяются без перезапуска.
          // Опциональный ?locale=<id>: в dicts кладём только эту локаль и 'en'
          // (конец fallback-цепочки сервиса); при невалидном или отсутствующем id — все локали.
          const localeId = requestUrl.searchParams.get('locale')
          let dicts = readDicts()
          if (localeId !== null && isValidLocaleId(localeId)) {
            const trimmed = {}
            if (dicts[localeId] !== undefined) trimmed[localeId] = dicts[localeId]
            // Для 'en' отдельный ключ не дублируем: словарь и так уже в trimmed.
            if (localeId !== 'en' && dicts.en !== undefined) trimmed.en = dicts.en
            dicts = trimmed
          }
          // Наружу отдаём только имя файла: абсолютный путь раскрывает топологию ФС.
          send(res, 200, { sections: readEntries(), file: basename(dataFile()), prompt: captured, dicts: dicts })
          return
        }
        if (req.method !== 'POST') {
          res.writeHead(405, { allow: 'GET, HEAD, POST' })
          res.end()
          return
        }
        // POST выполняет read-modify-write: сериализуем через очередь промисов,
        // чтобы параллельные запросы применялись последовательно и не теряли записи.
        const result = new Promise((resolve, reject) => {
          writeChain = writeChain.then(
            async () => {
              const parsed = JSON.parse(await readBody(req))
              if (!Array.isArray(parsed?.sections)) throw new Error('SPE_EXPECTED_SECTIONS_ARRAY')
              const next = normalize(parsed.sections)
              writeEntries(next)
              applyEntries(ctx, next, disposers)
              return next
            },
            // Предыдущий запрос в очереди мог упасть — это не должно
            // останавливать обработку текущего.
            () => {},
          ).then(resolve, reject)
        })
        const next = await result
        send(res, 200, { sections: next, file: basename(dataFile()), prompt: captured })
      } catch (error) {
        // readBody мог уничтожить сокет при превышении лимита тела —
        // в уничтоженный/закрытый ответ писать нельзя.
        if (!res.destroyed && !res.writableEnded) {
          const status = error?.status === 413 ? 413 : 400
          send(res, status, { error: error instanceof Error ? error.message : String(error) })
        }
      }
    },
  }), 'system-prompt-editor: маршрут редактора секций промпта')
}
