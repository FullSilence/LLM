/**
 * Клиентская половина: пункт «Промпты» в списке навигации и его страница.
 *
 * Страница рассчитана на беглый осмотр структуры, а не на чтение промпта:
 * вес секции виден по числу символов отдельной колонкой, микро-бару и полосе слева,
 * пустые секции приглушены, статус сохранения — точкой у кнопки.
 *
 * Данные: снимок собранного промпта (только чтение) и свои секции (правка).
 */
window.__ModuleLoader__.load({
  id: '@local/system-prompt-editor',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Id пункта списка; он же ключ центральной панели. */
    const PANEL_ID = 'system-prompt-editor'
    /** Позиция в списке: сразу после «Новый чат». */
    const PANEL_ORDER = 1
    /**
     * Маршрут, зарегистрированный хост-половиной плагина.
     * Строковый литерал продублирован в index.js — при изменении менять синхронно.
     */
    const API = '/system-prompt-sections/api'

    /** Порог «тяжёлой» секции: её имя выделяется и появляется полоса слева. */
    const HEAVY_CHARS = 1000

    /**
     * Плотность токенации по письменностям (символов на токен): CJK и кириллица
     * токенизируются плотнее латыни, поэтому одна константа DSH token-meter
     * (4 символа/токен) описывает только латынь. Оценка остаётся оценкой.
     */
    const CJK_PER_TOKEN = 1
    const CYRILLIC_PER_TOKEN = 2.5
    const LATIN_PER_TOKEN = 4
    const CJK_RE = /[぀-ヿ㐀-䶿一-鿿豈-﫿가-힯]/
    const CYRILLIC_RE = /[Ѐ-ӿ]/

    /** Пересчёт текста в токены: вес каждого символа по его письменности. */
    function estimateTokens(text) {
      const value = String(text || '')
      let tokens = 0
      for (const symbol of value) {
        if (CJK_RE.test(symbol)) tokens += 1 / CJK_PER_TOKEN
        else if (CYRILLIC_RE.test(symbol)) tokens += 1 / CYRILLIC_PER_TOKEN
        else tokens += 1 / LATIN_PER_TOKEN
      }
      return tokens === 0 ? 0 : Math.ceil(tokens)
    }

    /** Перетаскивание за грип тянет высоту textarea (минимум как у minHeight). */
    function startGripDrag(event) {
      if (event.button !== 0) return
      event.preventDefault()
      const host = event.currentTarget.parentElement
      const ta = host ? host.querySelector('textarea') : null
      if (!ta) return
      const startY = event.clientY
      const startH = ta.offsetHeight
      const move = function (ev) { ta.style.height = Math.max(96, startH + (ev.clientY - startY)) + 'px' }
      const stop = function () {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', stop)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', stop)
    }

    /** Ключи полос вставки остаются прежними: их понимает файл секций. */
    const PLACEMENTS = ['head', 'middle', 'tail']

    /** Namespace словарей в официальном сервисе локалей DSH. */
    const NS = 'systemPromptEditor'

    /** Флаг: словари namespace уже зарегистрированы в сервисе локалей. */
    let dictsRegistered = false

    /** Хук завершения регистрации словарей: перепроекция сайдбар-энтри (см. apply). */
    let onDictsRegistered = null

    /** Id локалей, чьи словари уже зарегистрированы (текущая локаль и 'en'). */
    const registeredLocales = new Set()

    /** Запросы ?dict= в полёте: id → промис, защита от параллельных загрузок одной локали. */
    const pendingDicts = new Map()

    /** Токены темы с запасными значениями. */
    const C = {
      text: 'var(--dsw-alias-label-primary, #1f2328)',
      textSecondary: 'var(--dsw-alias-label-secondary, #59636e)',
      textTertiary: 'var(--dsw-alias-label-tertiary, #818b98)',
      bg: 'var(--dsw-alias-bg-base, transparent)',
      layer: 'var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06))',
      layer2: 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.14))',
      layer3: 'var(--dsw-alias-bg-layer-3, rgba(127,127,127,0.22))',
      border: 'var(--dsw-alias-border-l2, rgba(127,127,127,0.28))',
      borderStrong: 'var(--dsw-alias-border-l3, rgba(127,127,127,0.45))',
      warn: 'var(--dsw-alias-state-warn-primary, #b8860b)',
      success: 'var(--dsw-alias-state-success-primary, #1a7f37)',
      error: 'var(--dsw-alias-state-error-primary, #d1242f)',
    }

    const ui = {
      page: { boxSizing: 'border-box', height: '100%', minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '28px clamp(24px, 4vw, 48px) 48px', color: C.text, fontSize: 13 },
      column: { width: '100%', maxWidth: 940, display: 'flex', flexDirection: 'column', gap: 14 },
      headerRow: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
      title: { fontSize: 18, fontWeight: 600, margin: 0 },
      subtitle: { fontSize: 14, fontWeight: 600, margin: 0 },
      hint: { color: C.textSecondary, fontSize: 12, lineHeight: 1.5, margin: 0 },
      meta: { color: C.textSecondary, fontSize: 11, wordBreak: 'break-all', margin: 0 },
      group: { border: '1px solid ' + C.border, borderRadius: 10, padding: '8px 12px', background: C.bg },
      promptRow: { border: '1px solid ' + C.border, borderRadius: 8, padding: '6px 10px', background: C.layer2 },
      promptRowHeavy: { borderLeft: '3px solid ' + C.borderStrong },
      promptRowEmpty: { borderLeft: '3px solid transparent', opacity: 0.62 },
      summary: { cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'nowrap', minWidth: 0 },
      chevron: { flex: '0 0 auto', display: 'inline-flex', alignItems: 'center', color: C.textTertiary },
      summaryName: { fontSize: 12, fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, flex: '0 1 auto' },
      summaryNameHeavy: { fontSize: 12, fontWeight: 700 },
      summaryNameEmpty: { fontSize: 12, color: C.textTertiary },
      mono: { font: '11px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: C.textSecondary, maxHeight: 320, overflow: 'auto' },
      charCell: { marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8, flex: '0 0 auto' },
      barTrack: { width: 44, height: 4, borderRadius: 2, background: C.border, overflow: 'hidden', display: 'inline-block' },
      barFill: { display: 'block', height: '100%', background: C.textTertiary },
      barFillHeavy: { display: 'block', height: '100%', background: C.text },
      chars: { font: '11px/1 ui-monospace, SFMono-Regular, Menlo, monospace', color: C.textSecondary, minWidth: 56, textAlign: 'right' },
      charsHeavy: { font: '11px/1 ui-monospace, SFMono-Regular, Menlo, monospace', color: C.textSecondary, minWidth: 56, textAlign: 'right', fontWeight: 600 },
      tokens: { font: '11px/1 ui-monospace, SFMono-Regular, Menlo, monospace', color: C.textSecondary, minWidth: 48, textAlign: 'right' },
      colHead: { display: 'flex', alignItems: 'center', gap: 8, padding: '0 0 2px', fontSize: 11, color: C.textSecondary },
      colHeadLeft: { flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      colHeadRight: { marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8 },
      colHeadSpacer: { width: 44, flex: '0 0 auto' },
      colHeadCell: { minWidth: 56, textAlign: 'right', font: '11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace' },
      tag: { fontSize: 11, color: C.textSecondary },
      // Порядковые номера секций — моноширинный, как цифры веса.
      order: { font: '11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace', color: C.textSecondary },
      row: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
      label: { color: C.textSecondary, fontSize: 12 },
      // Фон поля отделён от фона карточки (C.bg) токеном layer-1.
      input: { font: 'inherit', color: C.text, background: C.layer, border: '1px solid ' + C.border, borderRadius: 6, padding: '4px 6px', minWidth: 0 },
      nameInput: { flex: '1 1 200px' },
      // Грип ресайза — отдельный хэндл (.spe-grip) в карточке секции; отступ от скроллбара синхронизирует ref на textarea.
      textarea: { font: '12px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace', color: C.text, background: C.layer, border: '1px solid ' + C.border, borderRadius: 6, padding: 10, minHeight: 96, resize: 'vertical', width: '100%', boxSizing: 'border-box' },
      button: { font: 'inherit', cursor: 'pointer', color: C.text, background: C.bg, border: '1px solid ' + C.borderStrong, borderRadius: 6, padding: '5px 12px' },
      primary: { font: 'inherit', fontWeight: 700, cursor: 'pointer', color: C.text, background: C.layer3, border: '1px solid ' + C.borderStrong, borderRadius: 6, padding: '5px 14px', display: 'inline-flex', alignItems: 'center', gap: 6 },
      primaryActive: { font: 'inherit', fontWeight: 700, cursor: 'pointer', color: C.text, background: C.layer3, border: '1px solid ' + C.textSecondary, borderRadius: 6, padding: '5px 14px', display: 'inline-flex', alignItems: 'center', gap: 6 },
      dot: { width: 7, height: 7, borderRadius: '50%', display: 'inline-block', flex: '0 0 auto' },
      seg: { display: 'inline-flex', border: '1px solid ' + C.border, borderRadius: 6, overflow: 'hidden' },
      segBtn: { font: 'inherit', fontSize: 11, cursor: 'pointer', color: C.textSecondary, background: 'transparent', border: 'none', padding: '3px 8px' },
      segBtnOn: { font: 'inherit', fontSize: 11, fontWeight: 600, cursor: 'pointer', color: C.text, background: C.layer3, border: 'none', padding: '3px 8px' },
      iconBtn: { width: 24, height: 24, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.textSecondary, background: 'transparent', border: '1px solid transparent', borderRadius: 6, padding: 0 },
      iconBtnDisabled: { width: 24, height: 24, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'default', color: C.textTertiary, background: 'transparent', border: '1px solid transparent', borderRadius: 6, padding: 0, opacity: 0.4 },
      status: { fontSize: 12, color: C.success },
      error: { fontSize: 12, color: C.error },
      debug: { font: '11px/1.4 ui-monospace, monospace', color: C.textTertiary, margin: 0, whiteSpace: 'pre-wrap' },
    }

    /**
     * Регистрация словарей namespace из ответа хоста.
     * Повторная регистрация бросает — такие ошибки молча пропускаем.
     *
     * Ленивая схема: из ответа хоста регистрируются ТОЛЬКО текущая локаль
     * интерфейса и 'en' (конец fallback-цепочки сервиса локалей); остальные
     * локали догружаются по ?dict= при смене языка (ensureLocaleDict).
     */
    function registerDicts(ctx, payload) {
      if (dictsRegistered) return
      const dicts = payload && typeof payload.dicts === 'object' && payload.dicts !== null ? payload.dicts : null
      if (!dicts || !ctx || !ctx.locale || typeof ctx.locale.register !== 'function') return
      const wanted = new Set(['en'])
      const localeId = currentLocaleId(ctx)
      if (localeId) wanted.add(localeId)
      for (const id of wanted) {
        if (!(id in dicts)) continue
        try {
          ctx.locale.register(NS, id, dicts[id])
        } catch (error) {
          // Дубликат уже зарегистрированного словаря бросает — пропускаем.
        }
        registeredLocales.add(id)
      }
      dictsRegistered = true
      // Словари готовы: даём владельцу сайдбара шанс перепроецировать label.
      if (typeof onDictsRegistered === 'function') {
        try { onDictsRegistered() } catch (error) { /* не роняем загрузку */ }
      }
    }

    /**
     * Текущий id локали из сервиса локалей. getLocale() отдаёт снимок
     * { active, ... }; на случай отличия реализации принимается и строка.
     * @param ctx - контекст плагина.
     * @returns id локали либо '' если сервис недоступен.
     */
    function currentLocaleId(ctx) {
      try {
        if (!ctx || !ctx.locale || typeof ctx.locale.getLocale !== 'function') return ''
        const snapshot = ctx.locale.getLocale()
        if (typeof snapshot === 'string') return snapshot
        return snapshot && typeof snapshot.active === 'string' ? snapshot.active : ''
      } catch (error) {
        return ''
      }
    }

    /**
     * Ленивая догрузка одного словаря при смене локали интерфейса:
     * тяжёлый ?dict=-запрос тянется только для незнакомой локали.
     * Параллельные вызовы для одного id переиспользуют один запрос;
     * повторный вход во время register() (сервис уведомляет подписчиков
     * на каждой регистрации) гасится множеством pendingDicts.
     * @param ctx - контекст плагина.
     * @param id - целевой id локали.
     * @returns промис загрузки; для уже зарегистрированной локали — сразу.
     */
    function ensureLocaleDict(ctx, id) {
      if (!id || registeredLocales.has(id)) return Promise.resolve()
      if (!ctx || !ctx.locale || typeof ctx.locale.register !== 'function') return Promise.resolve()
      let pending = pendingDicts.get(id)
      if (!pending) {
        pending = fetch(API + '?dict=' + encodeURIComponent(id), { credentials: 'same-origin', headers: { accept: 'application/json' } })
          .then(function (response) {
            // Идентификатор протокола, не слово: текст ошибки мапится в UI по коду.
            if (!response.ok) throw new Error('SPE_HTTP_' + response.status)
            return response.json()
          })
          .then(function (payload) {
            const dict = payload && typeof payload.dict === 'object' && payload.dict !== null ? payload.dict : {}
            try {
              ctx.locale.register(NS, id, dict)
            } catch (error) {
              // Дубликат уже зарегистрированного словаря бросает — пропускаем.
            }
            registeredLocales.add(id)
          })
          .catch(function (cause) {
            // Сеть или разбор ответа недоступны: пустой словарь НЕ регистрируем,
            // иначе повторная загрузка после восстановления сети блокировалась
            // бы дубликатом при register(). Сервис сам отфолбечется на 'en',
            // а id уже удалён из pendingDicts в finally — словарь можно тянуть заново.
            console.error('[system-prompt-editor] dict load failed for locale "' + id + '":', cause)
          })
          .finally(function () { pendingDicts.delete(id) })
        pendingDicts.set(id, pending)
      }
      return pending
    }

    /**
     * Локализованное сообщение об ошибке по потоку запроса ('save' или 'load').
     * Технические коды хоста (SPE_*) мапятся в общие подписи;
     * сырой текст ошибки остаётся только в console.error.
     */
    function describeError(cause, stream, t) {
      const raw = cause instanceof Error ? cause.message : String(cause)
      // Код структуры ответа возникает при сохранении — маппим в ошибку сохранения.
      // SPE_EXPECTED_SECTIONS_ARRAY — новое имя кода на стороне сервера;
      // старое SPE_EXPECTED_SECTIONS_OBJECT оставлено для совместимости.
      if (raw === 'SPE_EXPECTED_SECTIONS_ARRAY' || raw === 'SPE_EXPECTED_SECTIONS_OBJECT') {
        return typeof t === 'function' ? t('saveFailed') : ''
      }
      // SPE_BODY_TOO_LARGE и любой другой текст — по потоку запроса.
      return typeof t === 'function' ? t(stream === 'save' ? 'saveFailed' : 'loadFailed') : ''
    }

    /** Число с разделителем разрядов тем же языком, что и интерфейс. */
    function formatChars(value, ctx) {
      const number = Number(value) || 0
      try {
        // Активная локаль берётся из снимка сервиса локалей, без словарей плагина.
        const snapshot = ctx && ctx.locale && typeof ctx.locale.getLocale === 'function' ? ctx.locale.getLocale() : null
        const active = snapshot && typeof snapshot.active === 'string' ? snapshot.active : 'en'
        return new Intl.NumberFormat(active === 'ru' ? 'ru-RU' : 'en-US').format(number)
      } catch (error) {
        return String(number)
      }
    }

    /** Время снимка в локальном формате. */
    function formatTime(value) {
      if (typeof value !== 'number' || value <= 0) return ''
      try {
        return new Date(value).toLocaleTimeString()
      } catch (error) {
        return ''
      }
    }

    /**
     * Чтение данных с сервера. ?locale=<id> сужает словари в ответе до
     * текущей локали и 'en' — полный список локалей по проводу не тянется.
     */
    async function fetchState(ctx) {
      // У API query сейчас нет, но join сделан аккуратным — на случай его появления.
      let url = API
      const localeId = currentLocaleId(ctx)
      if (localeId) url += (url.indexOf('?') >= 0 ? '&' : '?') + 'locale=' + encodeURIComponent(localeId)
      const response = await fetch(url, { credentials: 'same-origin', headers: { accept: 'application/json' } })
      // Идентификатор протокола, не слово: текст ошибки мапится в UI по коду.
      if (!response.ok) throw new Error('SPE_HTTP_' + response.status)
      return response.json()
    }

    /** Сохранение своих секций. */
    async function postSections(sections) {
      const response = await fetch(API, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sections: sections }),
      })
      const payload = await response.json().catch(function () { return {} })
      // Идентификатор протокола, не слово: текст ошибки мапится в UI по коду.
      if (!response.ok || payload.error) throw new Error(payload.error || 'SPE_HTTP_' + response.status)
      return payload
    }

    /** Сравнение по значению: защита от ложного «есть изменения». */
    function sameSections(left, right) {
      if (left.length !== right.length) return false
      for (let index = 0; index < left.length; index += 1) {
        const a = left[index]
        const b = right[index]
        if (a.name !== b.name || a.text !== b.text || a.order !== b.order || a.enabled !== b.enabled) return false
      }
      return true
    }

    /** База порядка для каждой позиции: начало, середина, хвост промпта. */
    const PLACEMENT_BASE = { head: 1, middle: 9000, tail: 11500 }

    /** Шаг между соседними записями одной позиции. */
    const PLACEMENT_STEP = 10

    /** Позиция записи: выводится из числового порядка, который хранит файл. */
    function placementOf(entry) {
      const order = Number(entry && entry.order)
      if (!Number.isFinite(order)) return 'middle'
      // Границы классов выведены из PLACEMENT_BASE: 'head' занимает порядки ниже
      // базы 'middle', 'tail' начинается со своей базы. В отличие от зашитых
      // 1000/11000, позиция не классифицируется ошибочно при большом числе
      // записей внутри неё (например, 201+ записей middle с шагом PLACEMENT_STEP).
      if (order < PLACEMENT_BASE.middle) return 'head'
      if (order >= PLACEMENT_BASE.tail) return 'tail'
      return 'middle'
    }

    /**
     * Присваивает порядок по позиции и месту внутри неё.
     * @param list - записи в порядке отображения.
     * @returns копии записей с полем placement и вычисленным order.
     */
    function withOrders(list) {
      const counters = { head: 0, middle: 0, tail: 0 }
      return list.map(function (entry) {
        const placement = PLACEMENTS.indexOf(entry.placement) >= 0 ? entry.placement : placementOf(entry)
        counters[placement] += 1
        return {
          name: entry.name,
          text: entry.text,
          enabled: entry.enabled,
          placement: placement,
          order: PLACEMENT_BASE[placement] + counters[placement] * PLACEMENT_STEP,
        }
      })
    }

    /**
     * Группирует собранные секции по префиксу имени до двоеточия.
     * @param list - секции снимка, отсортированные по порядку.
     * @param otherLabel - подпись группы без префикса.
     * @returns группы в порядке первого появления с подсчётом символов.
     */
    function groupSections(list, otherLabel) {
      const groups = []
      const byKey = new Map()
      for (const item of list) {
        const name = typeof item.name === 'string' ? item.name : ''
        const separator = name.indexOf(':')
        const key = separator > 0 ? name.slice(0, separator) : otherLabel
        let group = byKey.get(key)
        if (group === undefined) {
          group = { key: key, items: [], chars: 0 }
          byKey.set(key, group)
          groups.push(group)
        }
        group.items.push(item)
        group.chars += typeof item.text === 'string' ? item.text.length : 0
      }
      return groups
    }

    /** Иконки действий: только графика, без подписей. */
    /** Шеврон сворачивания/разворачивания: вниз при открытом блоке, вправо при свёрнутом. */
    function IconChevron(props) {
      const size = typeof props.size === 'number' ? props.size : 10
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        props.open ? h('path', { d: 'M4 6l4 4 4-4' }) : h('path', { d: 'M6 4l4 4-4 4' }),
      )
    }

    function IconUp(props) {
      const size = typeof props.size === 'number' ? props.size : 12
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M8 12.5V3.5' }),
        h('path', { d: 'M4 7.5L8 3.5l4 4' }),
      )
    }

    function IconDown(props) {
      const size = typeof props.size === 'number' ? props.size : 12
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M8 3.5v9' }),
        h('path', { d: 'M4 8.5l4 4 4-4' }),
      )
    }

    function IconRemove(props) {
      const size = typeof props.size === 'number' ? props.size : 12
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', 'aria-hidden': true },
        h('path', { d: 'M4 4l8 8' }),
        h('path', { d: 'M12 4l-8 8' }),
      )
    }

    /** Шеврон состояния блока: читает открытость из React-контекста. */
    function Chevron() {
      return h(IconChevron, { open: React.useContext(CollapsibleOpen) })
    }

    /** Контекст открытости блока для его шеврона. */
    const CollapsibleOpen = React.createContext(true)

    /**
     * Сворачиваемый блок с собственной иконкой-шевроном в сводке.
     * Клик по любому дочернему элементу сводки (заголовок, шеврон) обрабатывается
     * через closest('summary'); клики по вложенным сводкам (группы, строки) отдаются
     * их собственным элементам details.
     * @param props - style, defaultOpen, summary и тело блока.
     * @returns элемент details.
     */
    function Collapsible(props) {
      const internalState = React.useState(props.defaultOpen === true)
      const open = internalState[0]
      const setOpen = internalState[1]
      return h('details', {
        style: props.style,
        open: open,
        onClick: function (event) {
          const target = event.target
          if (!target || typeof target.closest !== 'function') return
          const summary = target.closest('summary')
          if (!summary) return
          // Переключаем только сводку самого блока: если между сводкой и корнем
          // есть чужой details (группа или строка), клик обрабатывает он.
          let node = summary.parentElement
          while (node && node !== event.currentTarget) {
            if (node.tagName === 'DETAILS') return
            node = node.parentElement
          }
          event.preventDefault()
          setOpen(!open)
        },
      }, props.summary, h(CollapsibleOpen.Provider, { value: open }, props.children))
    }

    /** Базовый класс границы берём защищённо. */
    const BoundaryBase = typeof React.Component === 'function' ? React.Component : class {}

    /** Граница ошибок: вместо пустого места показывает текст ошибки. */
    class PageBoundary extends BoundaryBase {
      constructor(props) {
        super(props)
        this.state = { error: null, info: '' }
      }

      static getDerivedStateFromError(error) {
        return { error: error instanceof Error ? error : new Error(String(error)) }
      }

      componentDidCatch(error, info) {
        this.setState({ info: info && info.componentStack ? String(info.componentStack) : '' })
        console.error('[system-prompt-editor] page render error:', error)
      }

      render() {
        if (this.state.error === null) return this.props.children
        // Перевод может отсутствовать, пока словари не зарегистрированы.
        const t = typeof this.props.t === 'function' ? this.props.t : null
        return h('div', { style: ui.page },
          h('div', { style: ui.column },
            h('h1', { style: ui.title }, t ? t('title') : ''),
            h('div', { role: 'alert', style: ui.error }, (t ? t('failed') : '') + ': ' + this.state.error.message),
            h('pre', { style: ui.debug }, String(this.state.error.stack || '')),
            this.state.info ? h('pre', { style: ui.debug }, this.state.info) : null,
          ),
        )
      }
    }

    /**
     * Правая колонка с весом: микро-бар, число символов и пересчёт в токены.
     * @param props - число символов, оценка токенов, максимум для шкалы, функция перевода.
     */
    function Weight(props) {
      const chars = Number(props.chars) || 0
      const max = Number(props.max) > 0 ? Number(props.max) : 1
      const heavy = chars > HEAVY_CHARS
      const share = Math.max(chars > 0 ? 3 : 0, Math.round((chars / max) * 100))
      // Плавная шкала цвета fill: 0 символов — зелёный (hue 120), 5000+ — красный (hue 0).
      const hue = Math.max(0, Math.min(120, 120 - (chars / 5000) * 120))
      const fillColor = 'hsl(' + hue + ', 55%, 45%)'
      const tokens = Number(props.tokens) || 0
      const tokensTitle = '≈' + formatChars(tokens, props.ctx) + ' ' + props.t('tokensShort')
      const title = props.title
        ? props.title + ' · ' + tokensTitle
        : formatChars(chars, props.ctx) + ' ' + props.t('charsShort') + ' · ' + tokensTitle + ' · ' + props.t('tokensHint')
      return h('span', { style: ui.charCell, title: title },
        h('span', { style: ui.barTrack }, h('span', { style: Object.assign({}, ui.barFill, { width: share + '%', background: fillColor }) })),
        h('span', { style: heavy ? ui.charsHeavy : ui.chars }, formatChars(chars, props.ctx)),
        h('span', { style: ui.tokens }, '≈' + formatChars(tokens, props.ctx)),
      )
    }

    /**
     * Шапка колонок списка: имя слева, символы и токены справа над ячейками веса.
     * @param props - функция перевода и переопределение стиля шапки.
     */
    function ColumnHeader(props) {
      const t = props.t
      return h('div', { style: props.style || ui.colHead, 'aria-hidden': true },
        h('span', { style: ui.colHeadLeft }, t('name')),
        h('span', { style: ui.colHeadRight },
          h('span', { style: ui.colHeadSpacer }),
          h('span', { style: ui.colHeadCell }, t('charsShort')),
          h('span', { style: Object.assign({}, ui.colHeadCell, { minWidth: 48 }) }, t('tokensShort')),
        ),
      )
    }

    /** Страница: снимок собранного промпта и свои секции. */
    function PromptsPage(props) {
      const ctx = props.ctx
      // Стабильная функция перевода: читает активную локаль при каждом вызове.
      const t = (ctx && ctx.locale && typeof ctx.locale.bind === 'function') ? ctx.locale.bind(NS) : null

      const dataState = React.useState([])
      const sections = dataState[0]
      const setSections = dataState[1]
      const savedState = React.useState([])
      const saved = savedState[0]
      const setSaved = savedState[1]
      const promptState = React.useState(null)
      const prompt = promptState[0]
      const setPrompt = promptState[1]
      const fileState = React.useState('')
      const file = fileState[0]
      const setFile = fileState[1]
      const phaseState = React.useState('loading')
      const phase = phaseState[0]
      const setPhase = phaseState[1]
      const messageState = React.useState('')
      const message = messageState[0]
      const setMessage = messageState[1]
      const errorState = React.useState('')
      const error = errorState[0]
      const setError = errorState[1]
      const tickState = React.useState(0)
      const tick = tickState[0]
      const setTick = tickState[1]

      // Перерисовка при смене языка интерфейса.
      React.useEffect(function () {
        const locale = ctx && ctx.locale
        if (!locale || typeof locale.subscribe !== 'function') return undefined
        const unsubscribe = locale.subscribe(function () { setTick(function (value) { return value + 1 }) })
        return typeof unsubscribe === 'function' ? unsubscribe : undefined
      }, [ctx])

      // Загрузка данных: свои секции и снимок промпта.
      React.useEffect(function () {
        let cancelled = false
        setPhase('loading')
        setError('')
        fetchState(ctx).then(function (payload) {
          if (cancelled) return
          // Словари регистрируем до первого рендера контента.
          registerDicts(ctx, payload)
          const list = (Array.isArray(payload && payload.sections) ? payload.sections : []).map(function (entry) {
            return Object.assign({}, entry, { placement: placementOf(entry) })
          })
          setSections(list)
          setSaved(list)
          setPrompt(payload && payload.prompt ? payload.prompt : null)
          setFile(typeof payload.file === 'string' ? payload.file : '')
          setPhase('ready')
        }, function (cause) {
          if (cancelled) return
          // Сырая ошибка — только в консоль для отладки; в UI — локализованная подпись.
          console.error('[system-prompt-editor] load failed:', cause)
          setPhase('error')
          setError(describeError(cause, 'load', t))
        })
        return function () { cancelled = true }
      }, [tick])

      // Пока словари не зарегистрированы (или сервиса локалей нет) —
      // минимальный индикатор без текста. Исключение — фаза ошибки:
      // её показываем, иначе сбой загрузки останется невидимым.
      if (!t || (!dictsRegistered && phase !== 'error')) {
        return h('div', { style: ui.page },
          h('div', { style: ui.row },
            h('span', { style: Object.assign({}, ui.dot, { background: C.textTertiary }) }),
            h('span', { style: Object.assign({}, ui.dot, { background: C.textTertiary }) }),
            h('span', { style: Object.assign({}, ui.dot, { background: C.textTertiary }) }),
          ),
        )
      }

      const rows = Array.isArray(sections) ? sections : []
      const ordered = withOrders(rows)
      const dirty = !sameSections(ordered, saved)

      function patch(index, changes) {
        setSections(function (current) {
          const list = Array.isArray(current) ? current.slice() : []
          list[index] = Object.assign({}, list[index], changes)
          return list
        })
        setMessage('')
        setError('')
      }

      function addSection() {
        setSections(function (current) {
          const list = Array.isArray(current) ? current.slice() : []
          list.push({ name: '', text: '', order: PLACEMENT_BASE.middle, enabled: true, placement: 'middle' })
          return list
        })
        setMessage('')
      }

      function removeSection(index) {
        setSections(function (current) {
          const list = Array.isArray(current) ? current.slice() : []
          list.splice(index, 1)
          return list
        })
        setMessage('')
      }

      /** Меняет две соседние записи местами (стрелки вверх/вниз). */
      function moveSection(index, delta) {
        setSections(function (current) {
          const list = Array.isArray(current) ? current.slice() : []
          const target = index + delta
          if (target < 0 || target >= list.length) return list
          const moved = list[index]
          list[index] = list[target]
          list[target] = moved
          return list
        })
        setMessage('')
        setError('')
      }

      function save() {
        const names = rows.map(function (entry) { return String(entry.name || '').trim() }).filter(Boolean)
        const unique = names.filter(function (name, index) { return names.indexOf(name) === index })
        if (unique.length !== names.length) {
          setError(t('duplicate'))
          return
        }
        if (names.length !== rows.length) {
          setError(t('nameRequired'))
          return
        }
        setPhase('saving')
        setError('')
        postSections(ordered).then(function (payload) {
          const list = (Array.isArray(payload && payload.sections) ? payload.sections : []).map(function (entry) {
            return Object.assign({}, entry, { placement: placementOf(entry) })
          })
          setSections(list)
          setSaved(list)
          if (payload && payload.prompt) setPrompt(payload.prompt)
          if (typeof payload.file === 'string') setFile(payload.file)
          setPhase('ready')
          setMessage(t('saved'))
        }, function (cause) {
          // Сырая ошибка — только в консоль для отладки; в UI — локализованная подпись.
          console.error('[system-prompt-editor] save failed:', cause)
          setPhase('ready')
          setError(describeError(cause, 'save', t))
        })
      }

      const enabledCount = rows.filter(function (entry) {
        return entry.enabled !== false && String(entry.text || '').trim() !== ''
      }).length

      const ownMax = rows.reduce(function (max, entry) {
        return Math.max(max, String(entry.text || '').length)
      }, 0)

      const editableCards = rows.map(function (entry, index) {
        const chars = String(entry.text || '').length
        const heavy = chars > HEAVY_CHARS
        const isEmpty = chars === 0
        const placement = entry.placement || placementOf(entry)
        const segButtons = [
          { key: 'head', label: t('start') },
          { key: 'middle', label: t('middle') },
          { key: 'tail', label: t('end') },
        ].map(function (option) {
          const on = placement === option.key
          return h('button', {
            key: option.key,
            type: 'button',
            className: 'spe-segbtn',
            style: on ? ui.segBtnOn : ui.segBtn,
            'aria-pressed': on,
            onClick: function () { patch(index, { placement: option.key }) },
          }, option.label)
        })

        return h('div', {
          key: 'own:' + String(index),
          style: Object.assign({}, ui.group, heavy ? { borderLeft: '3px solid ' + C.borderStrong } : null, isEmpty ? { opacity: 0.7 } : null),
        },
          // Вертикальный зазор между строкой управления и полем текста в карточке секции.
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, position: 'relative' } },
            h('div', { style: ui.row },
              h('input', {
                style: Object.assign({}, ui.input, ui.nameInput),
                value: entry.name || '',
                placeholder: t('nameExample'),
                'aria-label': t('name'),
                onChange: function (event) { patch(index, { name: event.target.value }) },
              }),
              h('span', { style: ui.label }, t('position')),
              h('span', { style: ui.seg, role: 'group', 'aria-label': t('position') }, segButtons),
              h('label', { style: Object.assign({}, ui.label, { display: 'flex', alignItems: 'center', gap: 5 }) },
                h('input', {
                  type: 'checkbox',
                  style: { accentColor: C.textSecondary },
                  checked: entry.enabled !== false,
                  onChange: function (event) { patch(index, { enabled: event.target.checked }) },
                }),
                t('enabled'),
              ),
              h('button', {
                type: 'button',
                className: 'spe-icon',
                style: index === 0 ? ui.iconBtnDisabled : ui.iconBtn,
                title: t('up'),
                'aria-label': t('up'),
                disabled: index === 0,
                onClick: function () { moveSection(index, -1) },
              }, h(IconUp, {})),
              h('button', {
                type: 'button',
                className: 'spe-icon',
                style: index === rows.length - 1 ? ui.iconBtnDisabled : ui.iconBtn,
                title: t('down'),
                'aria-label': t('down'),
                disabled: index === rows.length - 1,
                onClick: function () { moveSection(index, 1) },
              }, h(IconDown, {})),
              h('button', {
                type: 'button',
                className: 'spe-icon',
                style: ui.iconBtn,
                title: t('remove'),
                'aria-label': t('remove'),
                onClick: function () { removeSection(index) },
              }, h(IconRemove, {})),
              h(Weight, { chars: chars, tokens: estimateTokens(entry.text), max: ownMax, ctx: ctx, t: t, title: (isEmpty ? t('emptyHint') : heavy ? t('heavyHint') : '') }),
            ),
            h('textarea', {
              className: 'spe-textarea',
              style: ui.textarea,
              ref: function (el) {
                if (!el) return
                if (el.__speRo) el.__speRo.disconnect()
                const update = function () {
                  const sb = Math.max(0, el.offsetWidth - el.clientWidth - 2)
                  const grip = el.parentElement ? el.parentElement.querySelector('.spe-grip') : null
                  if (grip) grip.style.right = (2 + sb) + 'px'
                }
                update()
                el.__speRo = new ResizeObserver(update)
                el.__speRo.observe(el)
              },
              value: entry.text || '',
              'aria-label': t('text'),
              onChange: function (event) { patch(index, { text: event.target.value }) },
            }),
            // Грип-хэндл 12×12: видимый треугольник 9×9 в правом нижнем углу, запас 3px с лева/сверху под захват; отступ от скроллбара задаёт ref.
            h('div', {
              className: 'spe-grip',
              style: {
                position: 'absolute', right: 2, bottom: 2, width: 12, height: 12, cursor: 'ns-resize',
                backgroundImage: 'linear-gradient(to bottom right, var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06)) 50%, transparent 50%), repeating-linear-gradient(135deg, transparent 0 1.25px, var(--dsw-alias-label-secondary, #6e7781) 1.25px 2.25px)',
                backgroundSize: '9px 9px, 9px 9px',
                backgroundPosition: 'right 0 bottom 0, right 0 bottom 0',
                backgroundRepeat: 'no-repeat, no-repeat',
              },
              onPointerDown: startGripDrag,
            }),
          ),
        )
      })

      const capturedSections = prompt && Array.isArray(prompt.sections) ? prompt.sections : []
      const totalChars = capturedSections.reduce(function (sum, item) {
        return sum + (typeof item.text === 'string' ? item.text.length : 0)
      }, 0)
      const capturedMax = capturedSections.reduce(function (max, item) {
        return Math.max(max, typeof item.text === 'string' ? item.text.length : 0)
      }, 0)
      const totalTokens = capturedSections.reduce(function (sum, item) {
        return sum + estimateTokens(typeof item.text === 'string' ? item.text : '')
      }, 0)

      // Группы снимка: префикс имени до двоеточия, каждая группа сворачивается.
      const promptGroups = groupSections(capturedSections, t('otherGroup')).map(function (group) {
        return h('details', { key: 'grp:' + group.key, style: ui.group, open: false },
          h('summary', { style: ui.summary },
            h('strong', { style: { fontSize: 12, fontWeight: 600 } }, group.key),
            h('span', { style: ui.tag }, t('sectionsTotal') + ' ' + group.items.length),
            h(Weight, {
              chars: group.chars,
              tokens: group.items.reduce(function (sum, item) {
                return sum + estimateTokens(typeof item.text === 'string' ? item.text : '')
              }, 0),
              max: capturedMax, ctx: ctx, t: t,
            }),
          ),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 } },
            group.items.map(function (item, index) {
              const text = typeof item.text === 'string' ? item.text : ''
              const chars = text.length
              const heavy = chars > HEAVY_CHARS
              const isEmpty = chars === 0
              // Префикс группы отрезаем только если имя реально содержит «ключ:»;
              // иначе имя, лишь начинающееся с подписи группы («otherxyz» при
              // группе «other»), обрезалось бы побайтно слева.
              const shortName = item.name.startsWith(group.key + ':')
                ? (item.name.slice(group.key.length + 1) || item.name)
                : item.name
              return h('details', {
                key: 'cap:' + String(index) + ':' + item.name,
                style: Object.assign({}, ui.promptRow, heavy ? ui.promptRowHeavy : null, isEmpty ? ui.promptRowEmpty : null),
              },
                h('summary', { style: ui.summary },
                  h('code', { style: ui.order }, String(item.order)),
                  h('span', { style: Object.assign({}, ui.summaryName, heavy ? ui.summaryNameHeavy : null, isEmpty ? ui.summaryNameEmpty : null), title: item.name }, shortName),
                  item.complete ? h('span', { style: ui.tag }, t('complete')) : null,
                  isEmpty ? h('span', { style: ui.tag, title: t('emptyHint') }, t('emptySection')) : null,
                  h(Weight, { chars: chars, tokens: estimateTokens(text), max: capturedMax, ctx: ctx, t: t, title: isEmpty ? t('emptyHint') : heavy ? t('heavyHint') : '' }),
                ),
                h('pre', { style: ui.mono }, text),
              )
            }),
          ),
        )
      })

      // Hover/focus-подсветка кнопок: фоны заданы инлайн-стилями и перебивают
      // классы, поэтому правила с !important.
      const SPE_CSS = '.spe-btn:hover{background:var(--dsw-alias-bg-layer-1,rgba(127,127,127,0.06))!important}.spe-primary:hover{background:var(--dsw-alias-bg-layer-3,rgba(127,127,127,0.22))!important}.spe-icon:not(:disabled):hover{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,0.14))!important}.spe-segbtn:hover{background:var(--dsw-alias-bg-layer-1,rgba(127,127,127,0.06))!important}.spe-btn:focus-visible,.spe-primary:focus-visible,.spe-icon:focus-visible,.spe-segbtn:focus-visible{outline:2px solid var(--dsw-alias-border-l3,rgba(127,127,127,0.45));outline-offset:1px}.spe-textarea::-webkit-resizer{background:transparent}'

      // Части мета-строки снимка промпта — без разделителя « · », пустые отбрасываем.
      const promptMetaParts = []
      if (prompt && prompt.capturedAt) promptMetaParts.push(t('capturedAt') + ': ' + formatTime(prompt.capturedAt))
      if (prompt && prompt.scope) promptMetaParts.push(t('scope') + ': ' + prompt.scope)

      return h('div', { style: ui.page },
        h('div', { style: ui.column },
          h('style', { key: 'spe-style' }, SPE_CSS),
          h('div', { style: ui.headerRow },
            h('h1', { style: ui.title }, t('title')),
            h('button', {
              type: 'button',
              className: 'spe-btn',
              style: ui.button,
              disabled: phase === 'loading',
              onClick: function () { setTick(function (value) { return value + 1 }) },
            }, t('refresh')),
          ),
          error ? h('div', { role: 'alert', style: ui.error }, error) : null,
          phase === 'loading' ? h('div', { style: ui.hint }, t('loading')) : null,

          // Собранный промпт DSH — только чтение, сворачивается целиком.
          h(Collapsible, { style: ui.group, defaultOpen: false },
            h('summary', { style: ui.summary },
              h('span', { style: ui.chevron }, h(Chevron, {})),
              h('strong', { style: ui.subtitle }, t('promptTitle')),
              h('span', { style: ui.tag }, capturedSections.length + ' ' + t('sectionsTotal')),
              h(Weight, { chars: totalChars, tokens: totalTokens, max: totalChars, ctx: ctx, t: t }),
            ),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
              promptMetaParts.length
                ? h('div', { style: Object.assign({}, ui.meta, { display: 'flex', gap: 12 }) },
                    promptMetaParts.map(function (part) { return h('span', null, part) }),
                  )
                : null,
              h('p', { style: ui.hint }, t('promptHint')),
              capturedSections.length === 0
                ? h('div', { style: ui.hint }, t('promptEmpty'))
                : h(React.Fragment, null, h(ColumnHeader, { t: t }), promptGroups),
            ),
          ),

          // Свои секции — правка.
          h('h2', { style: ui.subtitle }, t('ownTitle')),
          h('p', { style: ui.hint }, t('ownHint')),
          h('div', { style: ui.headerRow },
            h('button', {
              type: 'button',
              className: 'spe-primary',
              style: dirty ? ui.primaryActive : ui.primary,
              onClick: save,
              disabled: phase === 'saving',
              title: dirty ? t('dirty') : t('save'),
            },
              dirty ? h('span', { style: Object.assign({}, ui.dot, { background: C.warn }), 'aria-hidden': true }) : null,
              t('save'),
            ),
            h('button', { type: 'button', className: 'spe-btn', style: ui.button, onClick: addSection }, t('add')),
            message ? h('span', { style: ui.status, role: 'status' }, message) : null,
          ),
          h('div', { style: Object.assign({}, ui.meta, { display: 'flex', gap: 12 }) },
            h('span', null, t('count') + ': ' + rows.length),
            h('span', null, t('enabledCount') + ': ' + enabledCount),
          ),
          editableCards.length === 0
            ? h('div', { style: ui.hint }, t('empty'))
            : h(React.Fragment, null,
                h(ColumnHeader, { t: t, style: Object.assign({}, ui.colHead, { padding: '0 12px 2px' }) }),
                editableCards,
              ),
          file ? h('p', { style: ui.meta }, t('file') + ': ' + file) : null,
        ),
      )
    }

    /** Иконка пункта списка навигации. */
    function EntryIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 18
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M7 3h7l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z' }),
        h('path', { d: 'M14 3v4h4' }),
        h('path', { d: 'M9 12h7M9 16h7M9 20h4' }),
      )
    }

    return {
      // `locale` объявлен обязательным: Cordis не даёт читать сервис, которого нет в inject.
      inject: ['slots', 'locale'],
      apply(ctx) {
        // Ленивая догрузка при смене языка интерфейса: подписка один раз,
        // для каждой незнакомой локали тянется только её словарь через ?dict=.
        // Подписка регистрируется через ctx.effect: возвращённый unsubscribe
        // Cordis вызовет при выгрузке плагина/HMR — мёртвая подписка и дубли
        // ?dict=-запросов после перезагрузки модуля исключены.
        if (ctx.locale && typeof ctx.locale.subscribe === 'function') {
          ctx.effect(
            function () { return ctx.locale.subscribe(function () { ensureLocaleDict(ctx, currentLocaleId(ctx)) }) },
            'system-prompt-editor: locale subscription',
          )
        }

        // Прогрев словарей на старте: пункт меню появляется в сайдбаре сразу,
        // не дожидаясь первого открытия панели. Ошибка — только в консоль.
        fetchState(ctx).then(function (payload) {
          registerDicts(ctx, payload)
        }).catch(function (cause) {
          console.error('[system-prompt-editor] dict warm-up failed:', cause)
        })

        ctx.slots.inject('main', function () {
          return ctx.slots.register(
            { name: 'main', key: PANEL_ID },
            function () {
              // Функция перевода для границы ошибок; null — если сервиса локалей нет.
              const t = (ctx.locale && typeof ctx.locale.bind === 'function') ? ctx.locale.bind(NS) : null
              return h(PageBoundary, { t: t }, h(PromptsPage, { ctx: ctx }))
            },
          )
        })

        // Disposer текущей регистрации сайдбар-энтри (null — до первой регистрации).
        let sidebarDisposer = null

        /**
         * Регистрация пункта сайдбара с безопасной перерегистрацией:
         * повторный вход сначала диспоунит прежнего occupant'а с id=PANEL_ID,
         * поэтому двух occupant'ов с одинаковым id никогда не возникает.
         * Возвращает disposer текущей регистрации.
         */
        function mountSidebarEntry() {
          if (typeof sidebarDisposer === 'function') {
            try { sidebarDisposer() } catch (error) {
              // Сбой очистки прежней регистрации не должен блокировать перерегистрацию.
            }
            sidebarDisposer = null
          }
          sidebarDisposer = ctx.slots.register(
            {
              name: 'sidebar.panellist', id: PANEL_ID, order: PANEL_ORDER,
              // До готовности словарей — пустая строка, чтобы не показывать сырой ключ.
              label: function () {
                return (dictsRegistered && ctx.locale && typeof ctx.locale.bind === 'function') ? ctx.locale.bind(NS)('entry') : ''
              },
            },
            EntryIcon,
          )
          return sidebarDisposer
        }

        ctx.slots.inject('sidebar.panellist', function () {
          // При выгрузке плагина колбэк диспоунит текущую регистрацию,
          // включая случай, когда её уже заменила перерегистрация.
          return mountSidebarEntry()
        })

        // После регистрации словарей перепроецируем label пункта сайдбара.
        // registerDicts зовёт хук один раз за жизнь модуля (защищено dictsRegistered).
        onDictsRegistered = mountSidebarEntry
      },
    }
  },
})
