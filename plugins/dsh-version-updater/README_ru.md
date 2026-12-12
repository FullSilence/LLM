<a id="readme-top"></a>

<div align="center">

  <img src="icon.svg" alt="Логотип" width="80" height="80">

  <h3 align="center">Обновление версии DSH</h3>

  <p align="center">
    Плагин DeepSeek Harness, который добавляет кнопку самообновления в раздел
    <strong>Настройки → Общие → «Версия и обновления»</strong>: он проверяет
    релизы GitHub <code>deepseek-ai/deepseek-harness</code> и обновляет
    запущенный хост в один клик.
    <br />
    <br />
    <a href="README.md">English</a> | Русский | <a href="README_zh.md">中文</a>
  </p>

  [![Contributors][contributors-shield]][contributors-url]
  [![Forks][forks-shield]][forks-url]
  [![Stargazers][stars-shield]][stars-url]
  [![Issues][issues-shield]][issues-url]

</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Содержание</summary>
  <ol>
    <li>
      <a href="#о-проекте">О проекте</a>
      <ul>
        <li><a href="#создано-с-помощью">Создано с помощью</a></li>
      </ul>
    </li>
    <li>
      <a href="#начало-работы">Начало работы</a>
      <ul>
        <li><a href="#предварительные-требования">Предварительные требования</a></li>
        <li><a href="#установка">Установка</a></li>
      </ul>
    </li>
    <li><a href="#использование">Использование</a></li>
    <li><a href="#дорожная-карта">Дорожная карта</a></li>
    <li><a href="#участие">Участие</a></li>
    <li><a href="#лицензия">Лицензия</a></li>
    <li><a href="#контакты">Контакты</a></li>
    <li><a href="#благодарности">Благодарности</a></li>
  </ol>
</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ABOUT THE PROJECT -->
## О проекте

Во встроенной странице **Настройки → Общие → «Версия и обновления»**
показывается только текущая версия. Этот плагин добавляет справа от неё кнопку
самообновления:

- Встроенная строка `current-version` замещается (слот
  `settings.general.group.updates.item`, id `current-version`, priority −1):
  текст версии остаётся слева, справа появляется кнопка **«Проверить»**. При
  выключении плагина встроенная строка возвращается автоматически.
- **«Проверить»** опрашивает хост, который запрашивает релизы GitHub
  `deepseek-ai/deepseek-harness` (draft пропускаются; побеждает максимум по
  semver среди тегов `dsh-v*`, пре-релизы включены) и сравнивает его с
  запущенной версией. Результат показывается статусом рядом с кнопкой.
- Если есть версия новее, кнопка становится **«Обновить»**. После встроенного
  подтверждения хост выполняет `npm install -g @deepseek-ai/dsh@<версия>` и
  перезапускает systemd-юнит `dsh.service` (запасной путь — SIGTERM процессу
  хоста, его покрывает `Restart=always`). Соединение браузера обрывается;
  через несколько секунд обновите страницу, чтобы запустить новую версию.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Создано с помощью

[![Node.js][nodejs-shield]][nodejs-url]
[![DeepSeek Harness][dsh-shield]][dsh-url]
[![Cordis][cordis-shield]][cordis-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Начало работы

### Предварительные требования

- Node.js 24.22.3+ или 26.13.1+ — среды, которые требует сама DeepSeek
  Harness (см. её `engines.node`), установленные через
  [nvm](https://github.com/nvm-sh/nvm) или ваш пакетный менеджер.
- DeepSeek Harness >=0.3.0-rc.1 (`engines.dsh`), работающий под юнитом
  `dsh.service` и установленный глобально через npm в том же префиксе Node —
  путь обновления (`npm install -g` + `systemctl restart dsh.service`)
  опирается на оба условия:

  ```sh
  npm install -g @deepseek-ai/dsh
  ```

- Git — чтобы получить этот репозиторий.

### Установка

1. Клонируйте репозиторий:

   ```sh
   git clone https://github.com/FullSilence/LLM.git
   ```

2. Установите плагин из его папки в репозитории (или добавьте через интерфейс
   Plugin Manager — это предпочтительный способ):

   ```sh
   dsh plugin --profile web add /path/to/LLM/plugins/dsh-version-updater
   ```

3. Включите плагин для своего профиля. Бандл вставляет одну строку Loader
   `dsh-version-updater` и подключает свою web-часть к странице настроек —
   дополнительная настройка не требуется.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## Использование

Откройте **Настройки → Общие → «Версия и обновления»** в web-интерфейсе DSH:

1. Спра от строки с текущей версией появилась кнопка **«Проверить»**.
2. Нажмите **«Проверить»** — статус рядом с ней сообщит, актуальна ли версия или
   есть более новый релиз.
3. Если есть версия новее, кнопка превращается в **«Обновить»**. Подтвердите
   встроенным подтверждением: хост установит новую версию и перезапустит
   `dsh.service`.
4. Во время перезапуска соединение браузера обрывается — через несколько секунд
   обновите страницу, чтобы запустить новую версию.

Обновление можно безопасно прервать: сначала выполняется установка npm, и
перезапуск службы происходит только после её успешного завершения.

### Файлы

| Путь | Роль |
|---|---|
| `index.js` | Хост-часть: API-маршрут, проверка GitHub, npm-установка, перезапуск |
| `client.js` | Web-клиент: замещённая строка версии с кнопкой |
| `cordis.patch.yml` | Вставка строки Loader |
| `locale/{en,ru,zh}.json` | Метаданные Plugin Manager (`meta.title`, `meta.description`) |
| `docs/DETAIL.md` | Подробный документ страницы Plugin Manager |
| `icon.svg` | Иконка строки |

Известное ограничение: npm по умолчанию блокирует install-скрипты (node-pty,
koffi, protobufjs); здесь это допустимо, потому что их prebuild-библиотеки
загружаются на x64 Linux. Релиз, требующий сборки из исходников, потребует
`--allow-scripts=…`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## Дорожная карта

- [ ] Предпросмотр changelog: показывать, что нового в целевом релизе, до
      обновления
- [ ] Плановая фоновая проверка со статус-подсказкой в строке настроек
- [ ] Выбор канала релизов (стабильный / пре-релизы)

Полный список предложений (и известных проблем) см. в
[открытых issues][issues-url].

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Участие

Вклады — это то, что делает сообщество таким удивительным местом для обучения,
вдохновения, создания и открытия. Любой ваш вклад **очень ценится**.

1. Сделайте Fork проекта
2. Создайте ветку функции (`git checkout -b feature/AmazingFeature`)
3. Зафиксируйте изменения (`git commit -m 'Add some AmazingFeature'`)
4. Запушьте ветку (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## Лицензия

Распространяется без открытой лицензии. **All rights reserved** — условия
использования уточняйте у владельца репозитория.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Контакты

Valentin — [@FullSilence](https://github.com/FullSilence)

Ссылка на проект: [https://github.com/FullSilence/LLM](https://github.com/FullSilence/LLM)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## Благодарности

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) —
  агентская среда, которую обновляет этот плагин
- [Cordis](https://github.com/cordiverse/cordis) — фреймворк плагинов, на
  котором построен DSH
- [shields.io](https://shields.io) — бейджи, использованные в этом README
- [othneildrew/Best-README-Template](https://github.com/othneildrew/Best-README-Template)
  — источник структуры README

<!-- Reference links -->
[contributors-shield]: https://img.shields.io/github/contributors/FullSilence/LLM?style=for-the-badge
[contributors-url]: https://github.com/FullSilence/LLM/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/FullSilence/LLM?style=for-the-badge
[forks-url]: https://github.com/FullSilence/LLM/forks
[stars-shield]: https://img.shields.io/github/stars/FullSilence/LLM?style=for-the-badge
[stars-url]: https://github.com/FullSilence/LLM/stargazers
[issues-shield]: https://img.shields.io/github/issues/FullSilence/LLM?style=for-the-badge
[issues-url]: https://github.com/FullSilence/LLM/issues
[nodejs-shield]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[nodejs-url]: https://nodejs.org/
[dsh-shield]: https://img.shields.io/badge/DeepSeek%20Harness-4B8BBE?style=for-the-badge&logo=deepseek&logoColor=white
[dsh-url]: https://github.com/deepseek-ai/deepseek-harness
[cordis-shield]: https://img.shields.io/badge/Cordis-plugin%20framework-F5A623?style=for-the-badge
[cordis-url]: https://github.com/cordiverse/cordis
