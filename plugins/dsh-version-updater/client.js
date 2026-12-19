/**
 * Клиентская половина плагина самообновления DSH.
 *
 * Замещает встроенную строку `current-version` в слоте
 * `settings.general.group.updates.item` (Настройки → Общие → «Версия и
 * обновления»): тот же текст версии слева, кнопка «Проверить» справа.
 * Shadowing-регистрация: тот же id при priority -1 (побеждает наименьший);
 * при выгрузке плагина встроенная строка возвращается автоматически.
 *
 * Кнопка «Проверить» спрашивает хост (GET /dsh-version-updater/api?check=1);
 * если в релизах GitHub есть версия новее, кнопка становится «Обновить»:
 * подтверждение → POST { version } → установка npm и перезапуск сервиса
 * (страница отключится, после перезапуска нужно обновить её).
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-version-updater',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /**
     * Маршрут, зарегистрированный хост-половиной плагина.
     * Строковый литерал продублирован в index.js — менять синхронно.
     */
    const API = '/dsh-version-updater/api'

    /** Namespace словарей интерфейса плагина. */
    const NS = 'dshVersionUpdater'

    /** Страница релизов DSH, которую открывает значок GitHub возле версии. */
    const REPO_URL = 'https://github.com/deepseek-ai/deepseek-harness/releases'

    /** Логотип GitHub (octicon mark-github, viewBox 16x16). */
    const GITHUB_PATH = 'M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z'

    /** Namespace встроенных строк Настроек: оттуда берётся текст «Текущая версия». */
    const SETTINGS_NS = 'settings'

    /** Словари интерфейса: встроены, чтобы строка не ждала сетевого ответа. */
    const DICTS = {
      en: {
        check: 'Check',
        checking: 'Checking…',
        upToDate: 'Up to date',
        available: 'Version {version} available',
        update: 'Update',
        installing: 'Installing…',
        restarting: 'Restarting service…',
        confirmTitle: 'Update to {version}?',
        confirmBody: 'The package will be reinstalled and the service restarted; the current session is interrupted. Reload the page in a few seconds.',
  confirmYes: 'Update',
  confirmNo: 'Cancel',
  checkFailed: 'Check failed',
  updateFailed: 'Update failed',
  versionUnknown: 'Current version: unknown',
        repoLink: 'DSH releases on GitHub',
},
      ru: {
        check: 'Проверить',
        checking: 'Проверка…',
        upToDate: 'Обновлений нет',
        available: 'Доступна версия {version}',
        update: 'Обновить',
        installing: 'Установка…',
        restarting: 'Перезапуск сервиса…',
        confirmTitle: 'Обновить до версии {version}?',
        confirmBody: 'Пакет будет переустановлен, а сервис перезапущен; текущая сессия прервётся. Через несколько секунд обновите страницу.',
  confirmYes: 'Обновить',
  confirmNo: 'Отмена',
  checkFailed: 'Не удалось проверить обновления',
  updateFailed: 'Не удалось обновить',
  versionUnknown: 'Текущая версия: неизвестна',
        repoLink: 'Релизы DSH на GitHub',
},
      zh: {
        check: '检查',
        checking: '检查中…',
        upToDate: '已是最新版本',
        available: '有新版本 {version}',
        update: '更新',
        installing: '正在安装…',
        restarting: '正在重启服务…',
        confirmTitle: '更新到 {version}？',
        confirmBody: '程序包将被重新安装，服务将重启，当前会话会中断。请过几秒刷新页面。',
  confirmYes: '更新',
  confirmNo: '取消',
  checkFailed: '检查更新失败',
  updateFailed: '更新失败',
  versionUnknown: '当前版本：未知',
        repoLink: 'DSH 的 GitHub 发布版本',
},
    }

    /** Токены темы с запасными значениями. */
    const C = {
      text: 'var(--dsw-alias-label-primary, #1f2328)',
      textSecondary: 'var(--dsw-alias-label-secondary, #59636e)',
      success: 'var(--dsw-alias-state-success-primary, #1a7f37)',
      error: 'var(--dsw-alias-state-error-primary, #d1242f)',
      info: 'var(--dsw-alias-state-info-primary, #0a6edb)',
      border: 'var(--dsw-alias-border-l2, rgba(127,127,127,0.28))',
      borderStrong: 'var(--dsw-alias-border-l3, rgba(127,127,127,0.45))',
      layer: 'var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06))',
      layerStrong: 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.14))',
    }

    const ui = {
      // База повторяет встроенную строку (.yIbyla_row) плюс flex под кнопку справа.
      row: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 12, color: C.text, padding: '16px 0', fontSize: 14, lineHeight: '22px',
        overflowWrap: 'anywhere',
      },
      version: { minWidth: 0 },
      right: { display: 'inline-flex', alignItems: 'center', gap: 8, flex: '0 0 auto' },
      status: { fontSize: 12, color: C.textSecondary, whiteSpace: 'nowrap' },
      statusOk: { fontSize: 12, color: C.success, whiteSpace: 'nowrap' },
      statusError: { fontSize: 12, color: C.error, whiteSpace: 'nowrap' },
      button: {
        font: 'inherit', fontSize: 12, cursor: 'pointer', color: C.text,
        background: C.layer, border: '1px solid ' + C.borderStrong,
        borderRadius: 8, padding: '4px 12px', lineHeight: '20px',
      },
      buttonDisabled: {
        font: 'inherit', fontSize: 12, cursor: 'default', color: C.textSecondary,
        background: C.layer, border: '1px solid ' + C.border,
        borderRadius: 8, padding: '4px 12px', lineHeight: '20px', opacity: 0.7,
      },
      buttonPrimary: {
        font: 'inherit', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#ffffff',
        background: C.info, border: '1px solid transparent',
        borderRadius: 8, padding: '4px 12px', lineHeight: '20px',
      },
      confirmTitle: { fontSize: 12, color: C.text, whiteSpace: 'nowrap' },
      github: {
        // Базовая линия: низ значка садится на базовую линию текста версии.
        display: 'inline-flex', marginLeft: 6, verticalAlign: 'baseline',
        color: C.textSecondary, cursor: 'pointer',
      },
      ghost: {
        font: 'inherit', fontSize: 12, cursor: 'pointer', color: C.textSecondary,
        background: 'transparent', border: '1px solid transparent',
        borderRadius: 8, padding: '4px 8px', lineHeight: '20px',
      },
    }

    /**
     * Строка «Текущая версия» с кнопкой проверки/обновления.
     * @param props - t (словари плагина), ts (словари Настроек), ctx.
     * @returns элемент строки.
     */
    function VersionUpdateRow(props) {
      const t = props.t
      const ts = props.ts
      const ctx = props.ctx

      const versionState = React.useState('')
      const version = versionState[0]
      const setVersion = versionState[1]
      // Фаза: idle | checking | ready | updating | restarting
      const phaseState = React.useState('idle')
      const phase = phaseState[0]
      const setPhase = phaseState[1]
      const latestState = React.useState(null)
      const latest = latestState[0]
      const setLatest = latestState[1]
      const availableState = React.useState(false)
      const available = availableState[0]
      const setAvailable = availableState[1]
      // Статус: { text, tone: 'ok' | 'error' | '' }
      const statusState = React.useState(null)
      const status = statusState[0]
      const setStatus = statusState[1]
      const confirmState = React.useState(false)
      const confirming = confirmState[0]
      const setConfirming = confirmState[1]

      // Текущая версия с хоста при монтировании строки.
      React.useEffect(function () {
        let cancelled = false
        fetch(API, { credentials: 'same-origin', headers: { accept: 'application/json' } })
          .then(function (response) {
            if (!response.ok) throw new Error('VU_HTTP_' + response.status)
            return response.json()
          })
          .then(function (payload) {
            if (cancelled) return
            setVersion(typeof payload.current === 'string' ? payload.current : '')
          })
          .catch(function (cause) {
            if (cancelled) return
            console.error('[dsh-version-updater] current version load failed:', cause)
            setVersion('')
          })
        return function () { cancelled = true }
      }, [])

      /** Проверка наличия обновлений на хосте. */
      function check() {
        if (phase === 'checking' || phase === 'updating' || phase === 'restarting') return
        setPhase('checking')
        setStatus(null)
        setConfirming(false)
        fetch(API + '?check=1', { credentials: 'same-origin', headers: { accept: 'application/json' } })
          .then(function (response) {
            return response.json().catch(function () { return {} }).then(function (payload) {
              return { ok: response.ok, payload: payload }
            })
          })
          .then(function (result) {
            if (!result.ok) {
              setPhase('ready')
              setAvailable(false)
              setStatus({ text: t('checkFailed'), tone: 'error' })
              return
            }
            const payload = result.payload
            setVersion(typeof payload.current === 'string' ? payload.current : version)
            setLatest(typeof payload.latest === 'string' ? payload.latest : null)
            setAvailable(payload.available === true)
            setPhase('ready')
            setStatus(payload.available === true
              ? { text: t('available', { version: payload.latest }), tone: '' }
              : { text: t('upToDate'), tone: 'ok' })
          })
          .catch(function (cause) {
            console.error('[dsh-version-updater] check failed:', cause)
            setPhase('ready')
            setStatus({ text: t('checkFailed'), tone: 'error' })
          })
      }

      /** Подтверждённая установка: POST версии хосту. */
      function update() {
        if (typeof latest !== 'string' || phase === 'updating' || phase === 'restarting') return
        setConfirming(false)
        setPhase('updating')
        setStatus({ text: t('installing'), tone: '' })
        fetch(API, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ version: latest }),
        })
          .then(function (response) {
            return response.json().catch(function () { return {} }).then(function (payload) {
              return { ok: response.ok && payload.ok === true, payload: payload }
            })
          })
          .then(function (result) {
            if (!result.ok) {
              setPhase('ready')
              setStatus({ text: t('updateFailed'), tone: 'error' })
              return
            }
            // Хост установил пакет и сейчас перезапустит сервис:
            // соединение скоро оборвётся, страница покажет отключение.
            setPhase('restarting')
            setStatus({ text: t('restarting'), tone: '' })
          })
          .catch(function (cause) {
            // Обрыв соединения на перезапуске — ожидаемое завершение сценария.
            console.error('[dsh-version-updater] update request failed:', cause)
            setPhase('ready')
            setStatus({ text: t('updateFailed'), tone: 'error' })
          })
      }

      const busy = phase === 'checking' || phase === 'updating' || phase === 'restarting'

      /** Правая часть строки: статус и кнопки (или панель подтверждения). */
      let right
      if (confirming) {
        right = h(React.Fragment, null,
          h('span', { style: ui.confirmTitle }, t('confirmTitle', { version: latest })),
          h('button', { type: 'button', style: ui.buttonPrimary, onClick: update }, t('confirmYes')),
          h('button', { type: 'button', style: ui.ghost, onClick: function () { setConfirming(false) } }, t('confirmNo')),
        )
      } else {
        const statusNode = status === null ? null : h('span', {
          style: status.tone === 'ok' ? ui.statusOk : status.tone === 'error' ? ui.statusError : ui.status,
          role: 'status',
        }, status.text)
        let button
        if (phase === 'checking') {
          button = h('button', { type: 'button', style: ui.buttonDisabled, disabled: true }, t('checking'))
        } else if (phase === 'updating') {
          button = h('button', { type: 'button', style: ui.buttonDisabled, disabled: true }, t('installing'))
        } else if (phase === 'restarting') {
          button = h('button', { type: 'button', style: ui.buttonDisabled, disabled: true }, t('restarting'))
        } else if (available && typeof latest === 'string') {
          button = h('button', {
            type: 'button',
            style: ui.buttonPrimary,
            title: t('available', { version: latest }),
            onClick: function () { setConfirming(true) },
          }, t('update'))
        } else {
          button = h('button', { type: 'button', style: ui.button, onClick: check }, t('check'))
        }
        right = h(React.Fragment, null, statusNode, button)
      }

      const versionText = version !== '' && typeof ts === 'function'
        ? ts('general.currentVersion', { version: version })
        : (version !== '' ? 'Текущая версия: ' + version : t('versionUnknown'))

      // Значок GitHub сразу после текста версии: ссылка на репозиторий плагина.
      const versionNode = h('span', { style: ui.version }, versionText, h('a', {
        href: REPO_URL,
        target: '_blank',
        rel: 'noreferrer noopener',
        title: t('repoLink'),
        'aria-label': t('repoLink'),
        style: ui.github,
      }, h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'currentColor', 'aria-hidden': 'true',
      }, h('path', { d: GITHUB_PATH }))))

      return h('div', { style: ui.row, 'data-dsh-version-updater': '' },
        versionNode,
        h('span', { style: ui.right }, right),
      )
    }

    return {
      // `locale` объявлен обязательным: Cordis не даёт читать сервис, которого нет в inject.
      inject: ['slots', 'locale'],
      apply(ctx) {
        // Словари плагина: повторная регистрация бросает — пропускаем тихо.
        for (const id of Object.keys(DICTS)) {
          try {
            ctx.locale.register(NS, id, DICTS[id])
          } catch {
            // Дубликат уже зарегистрированного словаря — уже работает.
          }
        }

        // Shadowing встроенной строки `current-version`: тот же id в том же
        // слоте при priority -1 (побеждает наименьший priority). При выгрузке
        // плагина встроенная строка возвращается автоматически.
        ctx.slots.inject('settings.general.group.updates.item', function () {
          return ctx.slots.register({
            name: 'settings.general.group.updates.item',
            id: 'current-version',
            order: 101,
            priority: -1,
            locale: NS,
            inject: function () {
              return {
                ctx: ctx,
                ts: typeof ctx.locale.bind === 'function' ? ctx.locale.bind(SETTINGS_NS) : null,
              }
            },
          }, VersionUpdateRow)
        })
      },
    }
  },
})
