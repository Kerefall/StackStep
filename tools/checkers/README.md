# Проверки задач по языкам

`<language>.mjs` экспортирует `async function check({ w, step, read, fail, warn, norm, tmp, harnessVerdict })`.
Модуль обязан прогнать эталон и убедиться, что starter проверку не проходит. Вердикт должен совпадать с вердиктом в браузере.

<!-- git:start -->
## Git: симулятор, сценарии и `verify.json`

Симулятор: `frontend/src/runners/git/sim/`, один код для браузера и для `git.mjs`. Хеши, сообщения, индекс и история — как у настоящего git (объекты хешируются настоящим SHA-1, время идёт по своим часам: +1 минута на команду, начало 2026-01-15 10:00 +0300). Всё детерминировано: одинаковый сценарий всегда даёт одинаковые хеши.

### Как связаны setup, starter и solution

Состояние = `setup` + команды ученика. `starter` — сценарий, который выполняется перед первым вводом ученика; обычно это **только комментарии** (`# Создайте ветку feature`), они показываются в терминале как подсказка. `solution` выполняется вместо `starter`, сразу после `setup`. Сохраняемый код ученика — журнал его команд.

- `setup` обязан выполниться без единой ошибки (ожидаемую ошибку гасите: `git merge feature || true`). `solution` может содержать команды с ненулевым кодом (например `git merge`, дающий конфликт), проверяется только итоговое состояние.
- Начальная папка `/home/student/project`, пустая, без репозитория. Папка, в которой закончился `setup`, — рабочая папка ученика.
- Уже настроено глобально: `user.name=Student`, `user.email=student@example.com`, `init.defaultBranch=main`. Урок про настройку: `git config --global --unset user.name` в setup.
- Удалённые репозитории — обычные bare-репозитории в той же файловой системе. Адрес `https://host/a/b.git` или `git@host:a/b.git` ведёт в папку `/remotes/host/a/b.git`:

```sh
git init --bare /remotes/github.com/team/app.git
git clone https://github.com/team/app.git /home/student/project
cd /home/student/project
echo "hello" > README.md
git add . && git commit -m "Первый коммит" && git push -u origin main
# «коллега» работает в своём клоне
git clone https://github.com/team/app.git /home/student/colleague
cd /home/student/colleague
git config user.name "Anna" && git config user.email "anna@example.com"
echo "fix" > fix.txt && git add . && git commit -m "Исправление" && git push
cd /home/student/project
```

### Команды

Оболочка: `echo` (`-n`, `-e`), `printf`, `cat`, `ls` (`-a -l`), `mkdir` (`-p`), `rm` (`-r -f`), `mv`, `cp` (`-r`), `touch`, `cd`, `pwd`, `head`, `tail`, `grep` (`-q -i -n -v -c -r -E`), `wc`, `sort`, `uniq`, `sed` (`s/…/…/g`, `-i`), `chmod +x`, `test` / `[ ]`, `true`, `false`, `exit`, `export`, `sh файл`, `clear`. Операторы: `>` `>>` `<` `2>&1` `>/dev/null`, `|`, `&&`, `||`, `;`, `!`, `$VAR`, `$(…)`, `if … then … else … fi`, `*` в именах, комментарии `#`, heredoc:

```sh
cat > app.js <<'EOF_'
строка 1
строка 2
EOF_
```

В браузере `nano файл` (а также `vim`, `code`) открывает редактор, в журнал попадает равносильный `cat > файл <<'…'`. В сценариях `nano` не используйте.

Git: `init clone config status add commit log show diff branch switch checkout restore merge rebase cherry-pick revert reset stash tag remote fetch pull push rm mv clean reflog bisect blame worktree submodule`, а также `rev-parse rev-list ls-files ls-tree cat-file merge-base shortlog describe hash-object symbolic-ref update-ref show-ref for-each-ref check-ignore grep help version`.

| Команда | Параметры |
|---|---|
| `init` | `--bare`, `-b`, папка |
| `clone` | папка, `-b`, `--bare`, `-o`, `--recurse-submodules` |
| `config` | `--global --local --list --get --unset`, `list/get/set/unset`; работают `alias.*`, `pull.rebase`, `merge.ff`, `push.autoSetupRemote`, `push.default`, `core.hooksPath`, `core.excludesFile`, `rebase.autosquash`, `fetch.prune` |
| `status` | `-s`, `-b`, `--porcelain`, `--ignored` |
| `add` | пути, `.`, `-A`, `-u`, `-f`, `-n`, `-v`, `-N` |
| `commit` | `-m` (несколько), `-a`, `--amend`, `--no-edit`, `--allow-empty`, `--no-verify`, `--author`, `--fixup`, `--squash`, `-F`, `-C` |
| `log` | `--oneline --graph --all --decorate --stat --name-only --name-status -p -n N -N --author --grep -i --since --until --reverse --merges --no-merges --first-parent --follow --format/--pretty -S -G`, `a..b`, `a...b`, `^a`, `-- путь` |
| `show`, `diff` | `--stat --name-only --name-status --staged/--cached --word-diff`-нет, `a b`, `a..b`, `a...b`, `-- путь`; `show rev:путь` |
| `branch` | `-a -r -v -vv -d -D -m -M -c -f -u --unset-upstream --show-current --list --merged --no-merged --contains --sort` |
| `switch`, `checkout` | `-c/-C`, `-b/-B`, `--detach`, `--orphan`, `-`, `-f`, `-m`-нет, `--track`; `checkout [rev] -- путь`, `--ours`, `--theirs` |
| `restore` | `--staged`, `--worktree`, `--source`, `--ours`, `--theirs` |
| `merge` | `--ff --no-ff --ff-only --squash --no-commit -m --no-edit -X ours/theirs --allow-unrelated-histories --continue --abort` |
| `rebase` | `<upstream> [ветка]`, `--onto`, `-i`, `--root`, `--autosquash`, `--autostash`, `--continue`, `--skip`, `--abort` |
| `cherry-pick`, `revert` | несколько коммитов, `a..b`, `-n`, `-x`, `-m N`, `--no-edit`, `--continue`, `--skip`, `--abort` |
| `reset` | `--soft --mixed --hard`, `[rev] -- путь` |
| `stash` | `push [-m] [-u] [-k] [-- путь]`, `list`, `show [-p]`, `apply`, `pop` (`--index`), `drop`, `clear`, `branch` |
| `tag` | `-a -m -d -l -n -f --sort --contains` |
| `remote` | `-v`, `add`, `remove`, `rename`, `get-url`, `set-url`, `show`, `prune` |
| `fetch`, `pull` | `--all --prune --tags`; `pull --rebase --ff-only --no-rebase --no-ff --autostash` |
| `push` | `-u --force --force-with-lease --tags --follow-tags --delete --all -n`, `src:dst`, `:ветка` |
| `rm`, `mv`, `clean` | `rm --cached -r -f`; `clean -n -f -d -x -X` |
| `bisect` | `start [bad [good…]]`, `good`, `bad`, `skip`, `reset`, `log`, `run` |
| `blame` | `-L`, `-s`, ревизия |
| `worktree` | `add [-b] [--detach]`, `list`, `remove`, `prune` |
| `submodule` | `add`, `status`, `init`, `update [--init] [--recursive]`, `foreach` |

Сообщение коммита без `-m` и план интерактивного rebase передаются через heredoc (в браузере откроется редактор). Коммит в плане — номер из исходного плана (1 — самый старый), хеш или `HEAD~2`; для `reword` новое сообщение пишется в той же строке:

```sh
git rebase -i HEAD~3 <<'PLAN'
pick 1
squash 2
reword 3 Новое сообщение
PLAN
```

Действия: `pick reword edit squash fixup drop exec break`. Пропущенная строка = удалённый коммит, порядок строк = порядок коммитов.

Хуки: исполняемый (`chmod +x`) файл `.git/hooks/<имя>` или папка из `core.hooksPath`; работают `pre-commit`, `prepare-commit-msg`, `commit-msg`, `post-commit`, `pre-push`, `post-checkout`, `post-merge`, `pre-rebase`. Тело — команды оболочки выше.

Не поддерживается (сообщит об этом явно, код 129): `add -p` и другие `-p`-режимы выбора кусков, `am`, `format-patch`, `apply`, `notes`, `filter-branch`, `gc`, `sparse-checkout`, LFS, подписи GPG, реальная сеть, `push --mirror`, `rerere`. Объясняйте их в теории.

### `verify.json`

Массив условий, все должны выполниться. Общие поля: `type`; `name` — текст для ученика, **обязателен** («Ветка feature слита в main»); `not: true` — отрицание; `repo` — путь к репозиторию (абсолютный или от рабочей папки ученика после setup; по умолчанию она сама). Удалённый: `"repo": "/remotes/github.com/team/app.git"`.
`ref` — любая ревизия (`HEAD`, `main~1`, `origin/main`, `v1.0`), по умолчанию `HEAD`. Текст сравнивается без пробелов в конце строк и пустых строк в конце. `matches` — регулярное выражение JS (флаг `m`).

| `type` | Поля | Истинно, когда |
|---|---|---|
| `repo` | `bare?` | по пути есть репозиторий |
| `head` | `branch` или `detached: true` | HEAD на ветке / отсоединён |
| `branch` | `branch` | локальная ветка существует (`origin/x` — удалённая) |
| `branches` | `equals: [...]` | набор локальных веток точно такой |
| `commits` | `ref?`, `range?` (`main..feature`), `count` / `min` / `max`, `noMerges?`, `firstParent?` | число коммитов |
| `commit` | `ref?`, `message?`, `matches?`, `parents?` (число), `author?` (подстрока `Имя <email>`), `files?` (точный набор изменённых файлов), `empty?` | коммит подходит под все заданные поля; `message` — точный заголовок, `matches` — по всему сообщению |
| `log` | `ref?`, `range?`, `subjects: [...]`, `firstParent?`, `contains?: true` | заголовки от новых к старым; с `contains` — все перечисленные есть в любом порядке |
| `same` | `a`, `b` | ревизии указывают на один коммит |
| `same-tree` | `a`, `b` | содержимое ревизий одинаково |
| `ancestor` | `ancestor`, `descendant?` | первый — предок второго (или равен) |
| `file` | `path`, `in?`: `worktree` (по умолчанию), `index` или ревизия; `content?`, `contains?`, `matches?` | файл есть и его текст подходит; `contains` — строка или массив |
| `conflict-free` | `paths?` | нет неслитых путей и маркеров `<<<<<<<` / `>>>>>>>` в отслеживаемых файлах |
| `status` | `clean: true` или любые из `staged`, `modified`, `deleted`, `untracked`, `conflicted` (массивы путей, точное совпадение) | состояние рабочей папки |
| `operation` | `is`: `none`, `merge`, `rebase`, `cherry-pick`, `revert`, `bisect` | незавершённая операция |
| `tracked` / `ignored` | `path` | файл отслеживается / игнорируется |
| `tag` | `tag`, `annotated?`, `at?`, `message?` | тег есть и подходит |
| `config` | `key`, `value?`, `matches?`, `scope?`: `local` / `global` | значение настройки |
| `remote` | `remote`, `url?` | удалённый репозиторий подключён |
| `upstream` | `branch`, `upstream` (`origin/main`) | отслеживаемая ветка |
| `stash` | `count?`, `min?`, `message?` (подстрока `stash@{0}`) | список stash |
| `worktree` | `path`, `branch?` | подключённое рабочее дерево |
| `submodule` | `path`, `url?` | подмодуль записан в `.gitmodules` и в индексе |
| `hook` | `hook` | исполняемый хук есть |
| `reflog` | `matches`, `ref?` | есть запись reflog |
| `command` | `matches`, `ok?: true` | ученик ввёл команду (строка целиком), `ok` — и она завершилась с кодом 0 |
| `output` | `matches` или `contains` | вывод какой-либо команды ученика содержит текст |

`command` и `output` — для заданий «посмотрите, найдите», где состояние не меняется; в остальных проверяйте результат, а не способ.

```json
[
  { "type": "head", "branch": "main", "name": "Вы на ветке main" },
  { "type": "commit", "ref": "main", "parents": 2, "name": "Последний коммит main — merge-коммит" },
  { "type": "file", "path": "app.js", "in": "main", "contains": ["login", "logout"], "name": "В app.js обе функции" },
  { "type": "status", "clean": true, "name": "Рабочая папка чистая" }
]
```
<!-- git:end -->

<!-- react:start -->
## React: модуль ученика и тесты

React 19 (сборка для разработки), JSX через Sucrase, DOM в Worker. Общий код: `frontend/src/runners/react/`. Типы TypeScript допустимы: стираются, но не проверяются.

### Импорты

Разрешены только: `react`, `react-dom` (`createPortal`, `flushSync`, `useFormStatus`), `react-dom/client`, `react-router` (`MemoryRouter`, `createMemoryRouter`, `RouterProvider`, `Routes`, `Link`, `useParams`…), `zustand`, `zustand/middleware`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers/zod`, `zod`. Остальное, в том числе относительные пути и CSS, — ошибка с понятным текстом. `BrowserRouter` не используйте: адресной строки в песочнице нет.

### Код ученика

- Один модуль. Компонент и вспомогательные функции — на верхнем уровне, компонент экспортируется по умолчанию.
- В живом просмотре показывается именованный экспорт `Preview`, если он есть, иначе экспорт по умолчанию без props. Если компоненту нужны props, дайте `Preview` прямо в starter и solution: `export function Preview() { return <Card title="Пример" /> }`.
- Без сети: `fetch` бросает ошибку. Асинхронные данные — функция в самом модуле или в props; в тестах есть `mockFetch`.
- `localStorage` есть в тестах и просмотре, но живёт только один запуск.

### Тестовый файл

JSX, выполняется после кода ученика, видит все его объявления верхнего уровня. **Импорты ученика не видны**: нужное импортируйте в самом тесте. `Default` — экспорт по умолчанию. После каждого `test` всё отрендеренное размонтируется, `document.body`, `localStorage` и `mockFetch` очищаются. На один `test` — 3 секунды, на всё — 10.

| Помощник | Что делает |
|---|---|
| `await test(имя, fn)` | тест; `await` обязателен. В имени не используйте `: ` |
| `assert(cond, msg)`, `assertEqual(actual, expected, msg)` | сравнение глубокое |
| `render(<X/>, {wrapper?})` | `{container, rerender(el), unmount()}`, обёрнуто в `act` |
| `renderHook(cb, {initialProps?, wrapper?})` | `{result: {current}, rerender(props), unmount()}` |
| `screen.getBy* / getAllBy* / queryBy* / queryAllBy* / findBy* / findAllBy*` | `Text`, `Role` (`{name, level, checked, selected, expanded, pressed, disabled, hidden}`), `LabelText`, `PlaceholderText`, `DisplayValue`, `AltText`, `Title`, `TestId`. Строка — точное совпадение после схлопывания пробелов, `RegExp` — поиск, `{exact:false}` — подстрока без регистра. `findBy*` ждёт до 1 с |
| `within(el)` | те же запросы внутри элемента |
| `await click(el)`, `dblClick(el)`, `hover(el)`, `unhover(el)` | события мыши и действие по умолчанию (checkbox, label, submit) |
| `await type(el, "текст")` | посимвольный ввод в конец поля; `{Enter}`, `{Backspace}`, `{Escape}`, `{Tab}` — клавиши |
| `await clear(el)`, `await selectOption(el, value)`, `await press(el, "Enter")`, `await submit(form)`, `focus(el)`, `blur(el)` | остальной ввод |
| `fireEvent(el, type, init?)` | произвольное событие в `act` |
| `await waitFor(fn, {timeout: 1000})` | ждёт, пока `fn` перестанет бросать ошибку (или возвращать `false`) |
| `await sleep(ms)`, `act(fn)` | ожидание и ручной `act` |
| `mockFn(impl?)` | функция с `.calls` (массив массивов аргументов) |
| `mockFetch({"GET /api/todos": [...]})` | ответ: данные JSON, `{status, body}` или функция `(url, init) => …`; `.calls` |
| `renderCount(Component)` | `[Обёрнутый, счётчик]`, `счётчик()` — сколько раз вызван компонент |
| `consoleErrors()` | сообщения `console.error` с начала теста (например про `key`) |

Необработанная ошибка в коде, обработчике или эффекте без error boundary проваливает тест.

```jsx
await test("увеличивает счётчик", async () => {
  render(<Counter />)
  await click(screen.getByRole("button", { name: "+1" }))
  assert(screen.getByText("Счёт: 1"), "после клика должно быть «Счёт: 1»")
})
```
<!-- react:end -->

## python

`python.mjs` запускает `frontend/src/runners/python/driver.py` локальным Python 3.13 (другая версия — ошибка, путь задаёт `PYTHON`). Тот же файл работает в браузере внутри Pyodide (тоже Python 3.13). Таймаут 10 с, вывод до 512 КБ.

Что важно автору:

- `input("Имя: ")` печатает приглашение в stdout, и оно попадёт в сравнение. В задачах `stdout` пишите `input()` без текста.
- Недоступны: `threading`, `concurrent.futures`, `multiprocessing`, `subprocess`, `signal`, `socket`, `ssl`, `select`, `http.client`, `http.server`, `urllib.request`, `smtplib`, `sqlite3`, `lzma`, `ctypes`, `zoneinfo`, `tkinter`, `turtle`, `curses`, `getpass` и всё из pip (numpy, pytest, requests). Полный список — `_BLOCKED` в `driver.py`. Валидатор находит такие импорты сам.
- `asyncio` работает целиком, кроме сокетов, подпроцессов, `to_thread` и `run_in_executor`: `asyncio.run(main())`, `await` верхнего уровня, `gather`, `TaskGroup`, `timeout`, `Queue`. Взаимная блокировка сразу даёт ошибку.
- Файлы работают: у каждого запуска своя пустая папка. Можно создать модуль файлом и импортировать его.
- Порядок элементов `set` со строками случайный. Эталон запускается с двумя разными значениями хеша; печатайте `sorted(...)`.
- В harness код ученика выполняется с `__name__ == "__main__"` до проверок, `sys.exit()` в нём прервёт и проверки. `test(...)` вызывается без `await`, даже если функция асинхронная. Строка с `assert` без сообщения попадает в текст ошибки.
- Браузер медленнее в несколько раз: эталон должен укладываться в 2 с, иначе будет предупреждение.

## csharp

Нужен SDK .NET 10: `DOTNET10=/путь/к/sdk node tools/validate-content.mjs csharp`, без переменной берётся `dotnet` из PATH. Первый запуск собирает проверяющую программу в `tools/checkers/csharp/.build/` (около 20 с), дальше один процесс компилирует все задачи. Компилятор и запуск общие с браузером: `frontend/src/runners/csharp/core/`.

Что важно автору:

- C# 14, Nullable и ImplicitUsings включены. Сообщения компилятора на русском. Код ученика — `Program.cs`, проверка — `Tests.cs`.
- Библиотеки перечислены в `core/references.props`: коллекции (включая Concurrent и Immutable), LINQ, `System.Text.Json`, `Regex`, `Channels`, `DataAnnotations`, `BigInteger`, `SHA256`, `dynamic`, `Expression`. Остального нет: `HttpClient`, EF Core, ASP.NET Core, `ILogger`, DI, xUnit.
- Ошибкой компиляции `SS0001` станут `File`, `Directory`, `Thread.Start`, `Task.Wait`, `Environment.Exit`, а также всё, что .NET помечает неподдерживаемым в браузере (`Console.Clear`, `ReadKey`, `ForegroundColor` и другие).
- Поток один. Ждите задачи только через `await`: `.Result` и `GetAwaiter().GetResult()` у незавершённой задачи не сработают. `Task.Run`, `Task.Delay`, `WhenAll`, `SemaphoreSlim.WaitAsync` работают.
- Культура инвариантная (`1.5`, `1,234.50`, месяцы по-английски), часовой пояс UTC. Другие культуры (`ru-RU`) создаются, но форматируют как инвариантная.
- `JsonSerializer` пишет кириллицу как `\u0410`; для читаемого вывода задайте `Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping`.
- В harness: `Check.Test(name, () => {...})` или с `async`, `Equal(expected, actual, message = "")` (коллекции и словари — по содержимому), `Equal(double, double, tolerance)`, `NotEqual`, `True`, `False`, `Throws<T>(...)` (возвращает исключение; для асинхронного кода `await Check.Throws<T>(async () => ...)`). Вызовы `Check.Test` всегда с `await`. Порядок в `Equal`: сначала ожидаемое.
- Бесконечная рекурсия и исключение в `async void` останавливают программу целиком, перехватить их нельзя.

## Среды в браузере

`frontend/scripts/build-python-runtime.sh` и `build-csharp-runtime.sh` собирают `frontend/public/runtimes/<python|csharp>/<hash>/` и `manifest.json`. Файлы не коммитятся. Загрузка: Python 6,0 МБ, C# 8,8 МБ (gzip), один раз. Каждая программа на Python получает новый интерпретатор; программы на C# выполняет один воркер, который заменяется после таймаута или падения.
