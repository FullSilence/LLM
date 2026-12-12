<a id="readme-top"></a>

<div align="center">

  <img src="icon.svg" alt="System Prompt Editor" width="80" height="80">

  <h3>System Prompt Editor</h3>

  <p>
    Страница «Промпты» для DeepSeek Harness: просмотр и редактирование пользовательских секций системного промпта.
  </p>

  <a href="README.md">English</a> | Русский | <a href="README_zh.md">中文</a>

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
      <a href="#o-plagine">О плагине</a>
      <ul>
        <li><a href="#sdelano-s-ispolzovaniem">Сделано с использованием</a></li>
      </ul>
    </li>
    <li>
      <a href="#nachalo-raboty">Начало работы</a>
      <ul>
        <li><a href="#neobhodimye-usloviya">Необходимые условия</a></li>
        <li><a href="#ustanovka">Установка</a></li>
      </ul>
    </li>
    <li><a href="#ispolzovanie">Использование</a></li>
    <li><a href="#dorozhnaya-karta">Дорожная карта</a></li>
    <li><a href="#vklad-v-razvitie">Вклад в развитие</a></li>
    <li><a href="#licenziya">Лицензия</a></li>
    <li><a href="#kontakty">Контакты</a></li>
    <li><a href="#blagodarnosti">Благодарности</a></li>
  </ol>
</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ABOUT THE PROJECT -->
## О плагине

Добавляет ваши собственные секции в собранный системный промпт. В списке навигации появляется пункт **«Промпты»** сразу после **«Новый чат»**: он открывает страницу, где секции можно добавлять, править, переупорядочивать, выключать и удалять. **«Сохранить»** применяет изменения на следующем шаге модели — без перезапуска.

- **Свои секции** — добавляйте именованные секции (например, `project-rules`) с произвольным текстом, который попадает в собранный системный промпт.
- **Управление размещением** — для каждой секции выбирается позиция **Начало**, **Середина** или **Конец** (Head / Middle / Tail); стрелки **↑ ↓** задают порядок внутри этой позиции.
- **Выключить без потери содержимого** — пустой текст или снятый флажок **«Включена»** убирает секцию из промпта, но сохраняет запись.
- **Живой снимок** — панель **«Системный промпт»** только для чтения показывает последнюю сборку: имена, порядок и объём секций (с оценкой токенов по письменностям).
- **Валидация** — имена секций должны быть уникальными; каждая секция обязана иметь имя.
- **Постоянное хранение** — секции сохраняются в файле `system-prompt-sections.json` в домашнем каталоге Harness.
- Встроенные секции здесь не видны и не изменяемы: реестр промпта позволяет регистрировать секции, но не перечислять их.

### Сделано с использованием

Плагин разработан для работы с:

[![Node.js][nodejs-shield]][nodejs-url]
[![DeepSeek Harness][dsh-shield]][dsh-url]
[![Cordis][cordis-shield]][cordis-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Начало работы

Это bundle-плагин (host + web-клиент), устанавливается в профиль DSH.

### Необходимые условия

- Node.js 24.22.3+ или 26.13.1+ (версии Node, объявленные экосистемой DeepSeek Harness)
- DeepSeek Harness >=0.3.0-rc.1 (web-платформа)
- git — для клонирования репозитория

### Установка

1. Клонируйте репозиторий:
   ```sh
   git clone https://github.com/FullSilence/LLM.git
   ```
2. Установите плагин в свой профиль DSH (замените `/path/to/LLM` на путь, куда вы клонировали репозиторий, а `web` — на имя вашего профиля, если оно отличается):
   ```sh
   dsh plugin --profile web add /path/to/LLM/plugins/system-prompt-editor
   ```
3. Перезапустите DSH Web, проверьте на странице **Plugins**, что `system-prompt-editor` есть в списке и включён, затем жёстко обновите страницу в браузере.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->
## Использование

Откройте **«Промпты»** в списке навигации (сразу после **«Новый чат»**):

| Действие | Как |
| --- | --- |
| Добавить секцию | **«Добавить секцию»**, затем заполните **«Имя секции»** и **«Текст»** |
| Изменить порядок | Стрелки **«Выше»** / **«Ниже»** внутри выбранной позиции |
| Сменить позицию | **«Позиция»**: **Начало** / **Середина** / **Конец** |
| Выключить | Снять флажок **«Включена»** (запись сохраняется) |
| Удалить | **«Удалить»** |
| Применить | **«Сохранить»** — включённые секции попадают в промпт на следующем шаге модели, без перезапуска |
| Посмотреть промпт | Панель **«Системный промпт»** (снимок только для чтения); нажмите **«Обновить»** после обмена сообщениями |

Секции сохраняются в файле `system-prompt-sections.json` в домашнем каталоге Harness. Панель снимка оценивает токены по письменностям (CJK ≈ 1 символ на токен, кириллица ≈ 2,5, латиница ≈ 4).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->
## Дорожная карта

- [ ] Импорт/экспорт секций в JSON-файлах
- [ ] Несколько наборов секций с быстрым переключением
- [ ] Предпросмотр собранного промпта прямо в редакторе

Полный список предложений (и известных проблем) смотрите в [открытых issues][issues-url].

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Вклад в развитие

Вклады — это то, что делает сообщество с открытым исходным кодом удивительным местом для обучения, вдохновения и творчества. Любой ваш вклад будет **оценён по достоинству**.

1. Сделайте форк [проекта][repo-url]
2. Создайте свою ветку функции (`git checkout -b feature/AmazingFeature`)
3. Зафиксируйте изменения (`git commit -m 'Add some AmazingFeature'`)
4. Отправьте ветку на сервер (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## Лицензия

Распространяется на условиях «Все права защищены». Подробности см. в `package.json` (поле license не объявлено).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Контакты

Valentin — [@FullSilence](https://github.com/FullSilence)

Ссылка на проект: [https://github.com/FullSilence/LLM][repo-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->
## Благодарности

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) — агентская среда, которую расширяет этот плагин
- [Cordis](https://cordis.dev/) — фреймворк плагинов, лежащий в основе DSH
- [shields.io](https://shields.io/) — бейджи
- [othneildrew/Best-README-Template](https://github.com/othneildrew/Best-README-Template) — источник вдохновения для структуры README

<!-- Reference links -->
[repo-url]: https://github.com/FullSilence/LLM
[contributors-shield]: https://img.shields.io/github/contributors/FullSilence/LLM
[contributors-url]: https://github.com/FullSilence/LLM/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/FullSilence/LLM
[forks-url]: https://github.com/FullSilence/LLM/network/members
[stars-shield]: https://img.shields.io/github/stars/FullSilence/LLM
[stars-url]: https://github.com/FullSilence/LLM/stargazers
[issues-shield]: https://img.shields.io/github/issues/FullSilence/LLM
[issues-url]: https://github.com/FullSilence/LLM/issues
[nodejs-shield]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[nodejs-url]: https://nodejs.org/
[dsh-shield]: https://img.shields.io/badge/DeepSeek_Harness-%3E%3D0.3.0-rc.1-1677B2?style=for-the-badge
[dsh-url]: https://github.com/deepseek-ai/deepseek-harness
[cordis-shield]: https://img.shields.io/badge/Cordis-EC6B23?style=for-the-badge
[cordis-url]: https://cordis.dev/
