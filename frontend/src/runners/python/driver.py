"""Выполняет программу ученика. Один и тот же файл работает в браузере (Pyodide)
и в tools/checkers/python.mjs, поэтому вердикты совпадают.

run(source, harness, stdin) возвращает код завершения; вывод идёт в дескрипторы 1 и 2.
"""
import ast
import asyncio
import atexit
import builtins
import gc
import inspect
import io
import linecache
import os
import sys
import threading
import time
import traceback
import types
import _thread

MAIN, CHECK = "main.py", "check.py"

# Есть в обычном Python, но не работает или отсутствует в браузере.
_BLOCKED = {
    "threading": "потоки", "_thread": "потоки", "concurrent": "потоки и процессы",
    "multiprocessing": "процессы", "_multiprocessing": "процессы", "subprocess": "процессы", "pty": "процессы",
    "signal": "сигналы ОС", "faulthandler": "сигналы ОС",
    "socket": "сеть", "_socket": "сеть", "socketserver": "сеть", "ssl": "сеть", "select": "сеть", "selectors": "сеть",
    "http.client": "сеть", "http.server": "сеть", "http.cookiejar": "сеть", "urllib.request": "сеть",
    "urllib.robotparser": "сеть", "ftplib": "сеть", "smtplib": "сеть", "poplib": "сеть", "imaplib": "сеть",
    "xmlrpc": "сеть", "webbrowser": "сеть", "wsgiref": "сеть",
    "tkinter": "графика", "turtle": "графика", "turtledemo": "графика", "idlelib": "графика", "curses": "терминал",
    "readline": "терминал", "termios": "терминал", "tty": "терминал", "getpass": "терминал",
    "sqlite3": "модуль", "lzma": "модуль", "dbm": "модуль", "ctypes": "модуль", "mmap": "модуль", "resource": "модуль",
    "syslog": "модуль", "fcntl": "модуль", "grp": "модуль", "pwd": "модуль", "ensurepip": "модуль", "venv": "модуль",
    "zoneinfo": "база часовых поясов",
    "js": "доступ к странице", "pyodide": "доступ к странице", "pyodide_js": "доступ к странице",
    "_pyodide": "доступ к странице", "_pyodide_core": "доступ к странице",
}


def _blocked(name):
    parts = name.split(".")
    for i in range(1, len(parts) + 1):
        reason = _BLOCKED.get(".".join(parts[:i]))
        if reason:
            return reason
    return None


def _refuse(name):
    return ImportError(f"модуль {name} недоступен: в браузере не поддерживается ({_blocked(name)})", name=name)


def scan(source):
    """Имена импортов, которые не сработают в браузере."""
    found = []
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return found
    for node in ast.walk(tree):
        names = []
        if isinstance(node, ast.Import):
            names = [a.name for a in node.names]
        elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
            names = [node.module] + [f"{node.module}.{a.name}" for a in node.names]
        elif isinstance(node, ast.Call) and node.args and isinstance(node.args[0], ast.Constant):
            fn = node.func
            called = fn.id if isinstance(fn, ast.Name) else fn.attr if isinstance(fn, ast.Attribute) else ""
            if called in ("import_module", "__import__") and isinstance(node.args[0].value, str):
                names = [node.args[0].value]
        bad = [n for n in names if _blocked(n)]
        if bad and bad[0] not in found:
            found.append(bad[0])
    return found


class _Out(io.RawIOBase):
    """Дескриптор вывода, который помнит, закончена ли строка."""

    def __init__(self, fd):
        self._fd = fd
        self.line_open = False

    def writable(self):
        return True

    def fileno(self):
        return self._fd

    def write(self, data):
        data = bytes(data)
        if data:
            done = 0
            while done < len(data):
                done += os.write(self._fd, data[done:])
            self.line_open = not data.endswith(b"\n")
        return len(data)


class _Selector:
    def select(self, timeout):
        if timeout is None:
            raise RuntimeError("asyncio: все задачи ждут друг друга, программа никогда не завершится")
        if timeout > 0:
            time.sleep(timeout)
        return []


class _Loop(asyncio.BaseEventLoop):
    """Цикл событий без сокетов. Ждёт блокируя поток, поэтому asyncio.run работает и в браузере."""

    def __init__(self):
        super().__init__()
        self._selector = _Selector()

    def _process_events(self, events):
        pass

    def _write_to_self(self):
        pass


class _Policy(asyncio.events.BaseDefaultEventLoopPolicy):
    _loop_factory = _Loop


def _no_threads(*args, **kwargs):
    raise RuntimeError("потоки недоступны: в браузере программа выполняется в одном потоке")


def _prepare(stdin):
    _thread.start_new_thread = _thread.start_joinable_thread = _no_threads
    threading._start_new_thread = threading._start_joinable_thread = _no_threads
    # Pyodide подменяет цикл событий своим, который не умеет ждать синхронно.
    asyncio._set_running_loop(None)
    asyncio.run = asyncio.runners.run
    asyncio.set_event_loop_policy(_Policy())

    out = _Out(1)
    sys.stdin = io.TextIOWrapper(io.BytesIO(stdin.encode()), encoding="utf-8")
    sys.stdout = io.TextIOWrapper(io.BufferedWriter(out), encoding="utf-8", newline="\n", line_buffering=True)
    sys.stderr = io.TextIOWrapper(io.BufferedWriter(_Out(2)), encoding="utf-8", errors="backslashreplace",
                                  newline="\n", line_buffering=True)
    sys.__stdin__, sys.__stdout__, sys.__stderr__ = sys.stdin, sys.stdout, sys.stderr
    sys.argv = [MAIN]
    sys.path = [os.getcwd()] + [p for p in sys.path if p and "site-packages" not in p]

    native = builtins.__import__

    def guarded(name, globals=None, locals=None, fromlist=(), level=0):
        if level == 0 and globals is not None and globals.get("__name__") == "__main__":
            for full in [name, *(f"{name}.{f}" for f in fromlist or ())]:
                if _blocked(full):
                    raise _refuse(full)
        return native(name, globals, locals, fromlist, level)

    builtins.__import__ = guarded
    return out


def _trim(te, seen=None):
    """Оставляет в трассировке только строки ученика и проверки."""
    seen = set() if seen is None else seen
    if te is None or id(te) in seen:
        return
    seen.add(id(te))
    te.stack = traceback.StackSummary.from_list([f for f in te.stack if f.filename in (MAIN, CHECK)])
    _trim(te.__cause__, seen)
    _trim(te.__context__, seen)
    for inner in getattr(te, "exceptions", None) or ():
        _trim(inner, seen)


def _report(error):
    te = traceback.TracebackException.from_exception(error, compact=True)
    _trim(te)
    sys.stderr.write("".join(te.format()))


def _first_line(text):
    return " ".join(str(text).split())


def _explain(error):
    frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename in (MAIN, CHECK)]
    last = frames[-1] if frames else None
    text = _first_line(error)
    if isinstance(error, AssertionError):
        text = text or "условие не выполнено" + (f": {last.line}" if last and last.line else "")
    else:
        text = type(error).__name__ + (f": {text}" if text else "")
    own = [f for f in frames if f.filename == MAIN]
    return f"{text} ({MAIN}, строка {own[-1].lineno})" if own else text


class _Session:
    def __init__(self, out):
        self.out = out
        self.loop = None
        self.module = types.ModuleType("__main__")
        self.ns = self.module.__dict__
        self.ns["__builtins__"] = builtins
        self.ns["__file__"] = MAIN
        sys.modules["__main__"] = self.module

    def wait(self, awaitable):
        async def main():
            return await awaitable

        outer = asyncio._get_running_loop()
        if outer is None:
            if self.loop is None:
                self.loop = _Loop()
            asyncio.set_event_loop(self.loop)
            return self.loop.run_until_complete(main())
        # test() вызван из await верхнего уровня: вложенный цикл на время теста.
        task = asyncio.current_task(outer)
        nested = _Loop()
        asyncio._set_running_loop(None)
        if task is not None:
            asyncio._leave_task(outer, task)
        try:
            return nested.run_until_complete(main())
        finally:
            nested.close()
            asyncio._set_running_loop(outer)
            if task is not None:
                asyncio._enter_task(outer, task)

    def execute(self, source, filename):
        lines = [line + "\n" for line in source.split("\n")]
        linecache.cache[filename] = (len(source), None, lines, filename)
        code = compile(source, filename, "exec", ast.PyCF_ALLOW_TOP_LEVEL_AWAIT, dont_inherit=True)
        if code.co_flags & inspect.CO_COROUTINE:
            self.wait(eval(code, self.ns))
        else:
            exec(code, self.ns)

    def add_helpers(self):
        def emit(line):
            sys.stdout.flush()
            if self.out.line_open:
                self.out.write(b"\n")
            self.out.write((line + "\n").encode("utf-8", "backslashreplace"))

        def test(name, fn):
            captured = sys.stdout
            try:
                result = fn()
                if inspect.isawaitable(result):
                    self.wait(result)
            except KeyboardInterrupt:
                raise
            except BaseException as error:
                line = f"##FAIL {_first_line(name)}: {_explain(error)}"
            else:
                line = f"##PASS {_first_line(name)}"
            sys.stdout = captured
            emit(line)

        def assert_equal(actual, expected, msg=""):
            if not (actual == expected):
                raise AssertionError((f"{msg}: " if msg else "") + f"получено {actual!r}, ожидалось {expected!r}")

        self.ns["test"], self.ns["assert_equal"] = test, assert_equal

    def close(self):
        """То, что обычный Python делает при выходе: atexit, затем удаление глобальных имён."""
        if self.loop is not None:
            try:
                tasks = asyncio.all_tasks(self.loop)
                for task in tasks:
                    task.cancel()
                if tasks:
                    self.loop.run_until_complete(asyncio.gather(*tasks, return_exceptions=True))
                self.loop.run_until_complete(self.loop.shutdown_asyncgens())
            finally:
                self.loop.close()
        atexit._run_exitfuncs()
        names = [n for n in self.ns if not n.startswith("__")]
        for name in sorted(names, key=lambda n: not n.startswith("_")):
            self.ns[name] = None
        gc.collect()


def _exit_code(error):
    code = error.code
    if code is None:
        return 0
    if isinstance(code, int):
        return code & 0xFF
    print(code, file=sys.stderr)
    return 1


def _guard(action):
    try:
        action()
        return 0
    except SystemExit as error:
        return _exit_code(error)
    except BaseException as error:
        _report(error)
        return 1


def run(source, harness=None, stdin=""):
    out = _prepare(stdin or "")
    streams = sys.stdout, sys.stderr
    session = _Session(out)

    def program():
        session.execute(source, MAIN)
        if harness is not None:
            session.add_helpers()
            session.execute(harness, CHECK)

    code = _guard(program)
    closing = _guard(session.close)
    for stream in {sys.stdout, *streams}:
        try:
            stream.flush()
        except ValueError:
            pass
    return code or closing
