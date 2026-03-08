# Ekaterina Agent Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Создать модульный CLI-агент на базе Claude API для автономного мониторинга, исправления багов и обсуждения дизайн-решений проекта Екатерины Галстян.

**Architecture:** Python CLI-приложение с архитектурой плагинов. Агент работает в бесконечном цикле, сканирует файлы, анализирует их через Claude API, применяет исправления и коммитит изменения. Интерактивный режим для обсуждения дизайна с пользователем.

**Tech Stack:** Python 3.10+, Claude API (anthropic), GitPython, watchdog, rich, prompt-toolkit, YAML

---

## Task 1: Project Setup and Structure

**Files:**
- Create: `ekaterina-agent/` (root directory)
- Create: `ekaterina-agent/requirements.txt`
- Create: `ekaterina-agent/config.yaml`
- Create: `ekaterina-agent/README.md`

**Step 1: Create project directory structure**

```bash
mkdir -p ekaterina-agent/{core,plugins,prompts,scripts}
cd ekaterina-agent
```

**Step 2: Create requirements.txt**

Create: `ekaterina-agent/requirements.txt`

```txt
anthropic>=0.18.0
gitpython>=3.1.40
pyyaml>=6.0.1
watchdog>=4.0.0
rich>=13.7.0
prompt-toolkit>=3.0.43
```

**Step 3: Create config.yaml**

Create: `ekaterina-agent/config.yaml`

```yaml
project:
  path: "/Users/antonfedorov/Desktop/проект Екатерины Галстян"
  watch_files: ["*.html", "*.css", "*.js"]

llm:
  api_key: "${ANTHROPIC_API_KEY}"
  model: "claude-sonnet-4-20250514"
  max_tokens: 4096
  temperature: 0.3

agent:
  check_interval: 60
  auto_commit: true
  commit_message_prefix: "[agent] "

plugins:
  code_reviewer:
    enabled: true
    severity: "medium"
  bug_detector:
    enabled: true
    file_types: ["html", "js", "css"]
  content_fixer:
    enabled: true

interactive:
  enabled: true
  prompt_on_changes: true
  design_questions: true

design_context:
  style: "elegant opera vocal coach"
  colors: ["#b8944f", "#c9a55c", "#f5f3ed"]
  fonts: ["Playfair Display", "Inter"]

logging:
  level: "INFO"
  file: "agent.log"
```

**Step 4: Create README.md**

Create: `ekaterina-agent/README.md`

```markdown
# Ekaterina Agent

Автономный агент для мониторинга и исправления проекта Екатерины Галстян.

## Установка

```bash
pip install -r requirements.txt
export ANTHROPIC_API_KEY="your-key-here"
```

## Запуск

```bash
python agent.py
```

## Архитектура

- Core: оркестратор, сканер, git-менеджер, LLM-клиент
- Plugins: code_reviewer, bug_detector, content_fixer
- Interactive mode: обсуждение дизайна с пользователем
```

**Step 5: Create __init__.py files**

```bash
touch core/__init__.py plugins/__init__.py
```

**Step 6: Commit**

```bash
git add ekaterina-agent/
git commit -m "feat: create ekaterina-agent project structure

- Add requirements.txt with all dependencies
- Add config.yaml with full configuration
- Add README.md with setup instructions
- Create directory structure for core, plugins, prompts"
```

---

## Task 2: LLM Client Implementation

**Files:**
- Create: `ekaterina-agent/core/llm_client.py`

**Step 1: Write the failing test**

Create: `ekaterina-agent/tests/test_llm_client.py`

```python
import os
import pytest
from core.llm_client import LLMClient

def test_llm_client_init():
    config = {
        "api_key": os.getenv("ANTHROPIC_API_KEY", "test-key"),
        "model": "claude-sonnet-4-20250514",
        "max_tokens": 4096,
        "temperature": 0.3
    }
    client = LLMClient(config)
    assert client.model == "claude-sonnet-4-20250514"
    assert client.max_tokens == 4096

def test_llm_client_analyze(monkeypatch):
    # Mock response
    class MockResponse:
        content = [type('Text', (), {'text': 'Test response'})()]

    class MockMessages:
        def create(self, **kwargs):
            return MockResponse()

    monkeypatch.setattr("core.llm_client.Anthropic", lambda **kw: type('Anthropic', (), {'messages': MockMessages()})())

    config = {
        "api_key": "test-key",
        "model": "claude-sonnet-4-20250514",
        "max_tokens": 4096,
        "temperature": 0.3
    }
    client = LLMClient(config)
    result = client.analyze("Hello")
    assert result == "Test response"
```

**Step 2: Run test to verify it fails**

```bash
cd ekaterina-agent
pytest tests/test_llm_client.py -v
```

Expected: `ModuleNotFoundError: No module named 'core.llm_client'`

**Step 3: Write minimal implementation**

Create: `ekaterina-agent/core/llm_client.py`

```python
import os
from anthropic import Anthropic

class LLMClient:
    """Клиент для взаимодействия с Claude API"""

    def __init__(self, config):
        self.api_key = config.get("api_key", os.getenv("ANTHROPIC_API_KEY"))
        self.model = config.get("model", "claude-sonnet-4-20250514")
        self.max_tokens = config.get("max_tokens", 4096)
        self.temperature = config.get("temperature", 0.3)
        self.client = Anthropic(api_key=self.api_key)

    def analyze(self, prompt, context=None):
        """
        Отправить промпт в Claude API и вернуть ответ

        Args:
            prompt: Текст запроса
            context: Дополнительный контекст (опционально)

        Returns:
            str: Ответ от Claude
        """
        try:
            response = self.client.messages.create(
                model=self.model,
                max_tokens=self.max_tokens,
                temperature=self.temperature,
                messages=[{"role": "user", "content": prompt}]
            )
            return response.content[0].text
        except Exception as e:
            return f"Error: {str(e)}"
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_llm_client.py -v
```

Expected: `PASS`

**Step 5: Commit**

```bash
git add core/llm_client.py tests/test_llm_client.py
git commit -m "feat: implement LLM client with Claude API

- Add LLMClient class for Claude API interaction
- Add analyze() method with error handling
- Add tests for initialization and analyze method"
```

---

## Task 3: Git Manager Implementation

**Files:**
- Create: `ekaterina-agent/core/git_manager.py`

**Step 1: Write the failing test**

Create: `ekaterina-agent/tests/test_git_manager.py`

```python
import os
import tempfile
import shutil
import pytest
from git import Repo
from core.git_manager import GitManager

@pytest.fixture
def temp_repo(tmp_path):
    """Create a temporary git repo for testing"""
    repo = Repo.init(tmp_path)
    # Create initial commit
    test_file = tmp_path / "test.txt"
    test_file.write_text("initial")
    repo.index.add(["test.txt"])
    repo.index.commit("initial commit")
    return tmp_path

def test_git_manager_init(temp_repo):
    config = {"path": str(temp_repo), "commit_prefix": "[test] "}
    manager = GitManager(config)
    assert manager.repo is not None

def test_git_manager_has_changes(temp_repo):
    config = {"path": str(temp_repo), "commit_prefix": "[test] "}
    manager = GitManager(config)
    # Initially no changes
    assert not manager.has_changes()
    # Make a change
    test_file = temp_repo / "test.txt"
    test_file.write_text("modified")
    assert manager.has_changes()
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_git_manager.py -v
```

Expected: `ModuleNotFoundError: No module named 'core.git_manager'`

**Step 3: Write minimal implementation**

Create: `ekaterina-agent/core/git_manager.py`

```python
import os
from git import Repo, InvalidGitRepositoryError

class GitManager:
    """Менеджер для работы с Git"""

    def __init__(self, config):
        self.project_path = config.get("project", {}).get("path", os.getcwd())
        self.commit_prefix = config.get("agent", {}).get("commit_message_prefix", "[agent] ")

        try:
            self.repo = Repo(self.project_path)
        except InvalidGitRepositoryError:
            raise ValueError(f"Not a git repository: {self.project_path}")

    def has_changes(self):
        """Проверить есть ли незакоммиченные изменения"""
        return self.repo.is_dirty() or len(self.repo.untracked_files) > 0

    def commit(self, message):
        """Создать коммит с сообщением"""
        if not self.has_changes():
            return False

        # Добавить все изменения
        self.repo.git.add(A=True)

        # Создать коммит
        full_message = f"{self.commit_prefix}{message}"
        self.repo.index.commit(full_message)
        return True

    def get_diff(self, file_path=None):
        """Получить diff изменений"""
        if file_path:
            return self.repo.git.diff(file_path)
        return self.repo.git.diff()

    def status(self):
        """Получить статус репозитория"""
        return self.repo.git.status()
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_git_manager.py -v
```

Expected: `PASS`

**Step 5: Commit**

```bash
git add core/git_manager.py tests/test_git_manager.py
git commit -m "feat: implement git manager

- Add GitManager class for repo operations
- Add has_changes() to detect modifications
- Add commit() with prefix support
- Add get_diff() and status() methods"
```

---

## Task 4: File Scanner Implementation

**Files:**
- Create: `ekaterina-agent/core/scanner.py`

**Step 1: Write the failing test**

Create: `ekaterina-agent/tests/test_scanner.py`

```python
import os
import tempfile
import pytest
from core.scanner import Scanner

def test_scanner_init():
    config = {
        "project": {
            "path": tempfile.gettempdir(),
            "watch_files": ["*.html", "*.css", "*.js"]
        }
    }
    scanner = Scanner(config)
    assert scanner.project_path == tempfile.gettempdir()
    assert "*.html" in scanner.watch_patterns

def test_scanner_find_files(tmp_path):
    # Create test files
    (tmp_path / "test.html").write_text("<html></html>")
    (tmp_path / "test.css").write_text("body{}")
    (tmp_path / "test.txt").write_text("ignored")
    (tmp_path / "subdir").mkdir()
    (tmp_path / "subdir" / "script.js").write_text("console.log('hi')")

    config = {
        "project": {
            "path": str(tmp_path),
            "watch_files": ["*.html", "*.css", "*.js"]
        }
    }
    scanner = Scanner(config)
    files = scanner.find_files()
    assert len(files) == 3
    assert any(f.endswith("test.html") for f in files)
    assert any(f.endswith("test.css") for f in files)
    assert any(f.endswith("script.js") for f in files)
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_scanner.py -v
```

Expected: `ModuleNotFoundError: No module named 'core.scanner'`

**Step 3: Write minimal implementation**

Create: `ekaterina-agent/core/scanner.py`

```python
import os
from pathlib import Path
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

class Scanner:
    """Сканер файловой системы для отслеживания изменений"""

    def __init__(self, config):
        self.project_path = config.get("project", {}).get("path", os.getcwd())
        watch_patterns = config.get("project", {}).get("watch_files", ["*.html"])
        self.watch_patterns = watch_patterns if isinstance(watch_patterns, list) else [watch_patterns]
        self.last_check_time = None

    def find_files(self):
        """Найти все файлы по шаблонам"""
        matched_files = []
        project_path = Path(self.project_path)

        for pattern in self.watch_patterns:
            # Извлечь расширение из шаблона (*.html -> .html)
            ext = pattern.replace("*", "")
            matched_files.extend(str(p) for p in project_path.rglob(f"*{ext}") if p.is_file())

        return matched_files

    def scan(self):
        """Сканировать и вернуть изменённые файлы"""
        import time
        current_time = time.time()

        if self.last_check_time is None:
            self.last_check_time = current_time
            return self.find_files()

        # Находим файлы, изменённые с последней проверки
        changed_files = []
        for file_path in self.find_files():
            mtime = os.path.getmtime(file_path)
            if mtime > self.last_check_time:
                changed_files.append(file_path)

        self.last_check_time = current_time
        return changed_files

class FileChangeHandler(FileSystemEventHandler):
    """Обработчик событий файловой системы для watchdog"""

    def __init__(self, callback):
        self.callback = callback
        self.changed_files = set()

    def on_modified(self, event):
        if not event.is_directory:
            self.changed_files.add(event.src_path)

    def on_created(self, event):
        if not event.is_directory:
            self.changed_files.add(event.src_path)
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_scanner.py -v
```

Expected: `PASS`

**Step 5: Commit**

```bash
git add core/scanner.py tests/test_scanner.py
git commit -m "feat: implement file scanner

- Add Scanner class for file system monitoring
- Add find_files() to match patterns (*.html, *.css, *.js)
- Add scan() to detect changed files since last check
- Add FileChangeHandler for watchdog integration"
```

---

## Task 5: Base Plugin Class

**Files:**
- Create: `ekaterina-agent/plugins/base.py`

**Step 1: Write the failing test**

Create: `ekaterina-agent/tests/test_base_plugin.py`

```python
import pytest
from plugins.base import BasePlugin, PluginResult

def test_plugin_result():
    result = PluginResult(
        plugin_name="test",
        issues_found=["Issue 1"],
        fixes={"file.py": "new content"},
        message="Test complete"
    )
    assert result.plugin_name == "test"
    assert len(result.issues_found) == 1
    assert result.has_fixes() == True

def test_base_plugin_not_implemented():
    plugin = BasePlugin({})
    with pytest.raises(NotImplementedError):
        plugin.analyze("test.html", None)
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_base_plugin.py -v
```

Expected: `ModuleNotFoundError: No module named 'plugins.base'`

**Step 3: Write minimal implementation**

Create: `ekaterina-agent/plugins/base.py`

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Dict, List, Optional

@dataclass
class PluginResult:
    """Результат работы плагина"""
    plugin_name: str
    issues_found: List[str]
    fixes: Dict[str, str]  # file_path -> new_content
    message: str
    metadata: Optional[Dict] = None

    def has_fixes(self) -> bool:
        """Есть ли исправления для применения"""
        return bool(self.fixes)

    def apply(self):
        """Применить исправления (записать новые версии файлов)"""
        for file_path, new_content in self.fixes.items():
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)

class BasePlugin(ABC):
    """Базовый класс для всех плагинов"""

    def __init__(self, config):
        self.enabled = config.get("enabled", True)
        self.config = config

    @abstractmethod
    def analyze(self, file_path: str, llm_client) -> PluginResult:
        """
        Анализировать файл и вернуть результат

        Args:
            file_path: Путь к файлу для анализа
            llm_client: Клиент LLM для анализа

        Returns:
            PluginResult с найденными проблемами и исправлениями
        """
        raise NotImplementedError("Subclasses must implement analyze()")
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_base_plugin.py -v
```

Expected: `PASS`

**Step 5: Commit**

```bash
git add plugins/base.py tests/test_base_plugin.py
git commit -m "feat: implement base plugin class

- Add BasePlugin abstract class
- Add PluginResult dataclass with fixes handling
- Add apply() method to write fixes to files
- Add tests for result and base plugin"
```

---

## Task 6: Code Reviewer Plugin

**Files:**
- Create: `ekaterina-agent/plugins/code_reviewer.py`
- Create: `ekaterina-agent/prompts/review.txt`

**Step 1: Create prompt file**

Create: `ekaterina-agent/prompts/review.txt`

```text
Ты — эксперт по code review для HTML/CSS/JS проекта лендинга оперного вокального коуча.

Проанализируй этот файл на предмет:
1. Битых ссылок (особенно WhatsApp, Telegram, социальные сети)
2. Устаревшего контента (даты мероприятий, цены)
3. HTML ошибок (незакрытые теги, некорректная nesting)
4. CSS проблем (дублирование, конфликтующие стили)
5. JS ошибок (синтаксис, логика)

Если нашёл проблемы — верни JSON:
{
  "issues_found": ["описание проблемы 1", "описание проблемы 2"],
  "fixes": {
    "путь/к/файлу": "новое содержимое файла"
  },
  "message": "Краткое описание того, что сделано"
}

Если проблем нет — верни:
{
  "issues_found": [],
  "fixes": {},
  "message": "No issues found"
}

Контекст проекта:
- Стиль: элегантный оперный вокальный коуч
- Цвета: #b8944f (золотой), #c9a55c, #f5f3ed (бежевый)
- Шрифты: Playfair Display (заголовки), Inter (текст)

Файл для анализа:
```

**Step 2: Write the failing test**

Create: `ekaterina-agent/tests/test_code_reviewer_plugin.py`

```python
import pytest
from plugins.code_reviewer import CodeReviewerPlugin
from unittest.mock import Mock

def test_code_reviewer_init():
    config = {"enabled": True, "severity": "medium"}
    plugin = CodeReviewerPlugin(config)
    assert plugin.enabled == True
    assert plugin.severity == "medium"

def test_code_reviewer_analyze(tmp_path, monkeypatch):
    # Create test HTML file
    test_file = tmp_path / "test.html"
    test_file.write_text("<html><body>Broken <a href='bad-link'>link</a></body></html>")

    # Mock LLM response
    def mock_analyze(prompt, context=None):
        return '{"issues_found": ["Bad link found"], "fixes": {}, "message": "Found issues"}'

    plugin = CodeReviewerPlugin({"enabled": True})
    llm_mock = Mock()
    llm_mock.analyze = mock_analyze

    result = plugin.analyze(str(test_file), llm_mock)
    assert result.plugin_name == "code_reviewer"
    assert len(result.issues_found) == 1
```

**Step 3: Run test to verify it fails**

```bash
pytest tests/test_code_reviewer_plugin.py -v
```

Expected: `ModuleNotFoundError: No module named 'plugins.code_reviewer'`

**Step 4: Write minimal implementation**

Create: `ekaterina-agent/plugins/code_reviewer.py`

```python
import json
import os
from plugins.base import BasePlugin, PluginResult

class CodeReviewerPlugin(BasePlugin):
    """Плагин для анализа кода через Claude"""

    def __init__(self, config):
        super().__init__(config)
        self.severity = config.get("severity", "medium")
        self.prompt_file = os.path.join(
            os.path.dirname(__file__),
            "..",
            "prompts",
            "review.txt"
        )

    def analyze(self, file_path: str, llm_client) -> PluginResult:
        """Анализировать файл на наличие проблем"""

        # Прочитать файл
        with open(file_path, 'r', encoding='utf-8') as f:
            file_content = f.read()

        # Прочитать промпт
        with open(self.prompt_file, 'r', encoding='utf-8') as f:
            prompt_template = f.read()

        # Собрать полный промпт
        full_prompt = prompt_template + f"\n\n```\n{file_content}\n```"

        # Отправить в LLM
        response = llm_client.analyze(full_prompt)

        # Распарсить JSON ответ
        try:
            result_data = json.loads(response)
            return PluginResult(
                plugin_name="code_reviewer",
                issues_found=result_data.get("issues_found", []),
                fixes=result_data.get("fixes", {}),
                message=result_data.get("message", "Analysis complete")
            )
        except json.JSONDecodeError:
            # Если LLM вернул не JSON, вернём как сообщение
            return PluginResult(
                plugin_name="code_reviewer",
                issues_found=[response],
                fixes={},
                message="Could not parse response as JSON"
            )
```

**Step 5: Run test to verify it passes**

```bash
pytest tests/test_code_reviewer_plugin.py -v
```

Expected: `PASS`

**Step 6: Commit**

```bash
git add plugins/code_reviewer.py prompts/review.txt tests/test_code_reviewer_plugin.py
git commit -m "feat: implement code reviewer plugin

- Add CodeReviewerPlugin for code analysis
- Add review.txt prompt template for Claude
- Add JSON parsing for structured responses
- Add tests for plugin functionality"
```

---

## Task 7: Bug Detector Plugin

**Files:**
- Create: `ekaterina-agent/plugins/bug_detector.py`
- Create: `ekaterina-agent/prompts/fix_bug.txt`

**Step 1: Create prompt file**

Create: `ekaterina-agent/prompts/fix_bug.txt`

```text
Ты — эксперт по поиску и исправлению багов в HTML/CSS/JS.

Проанализируй этот файл на конкретные баги:
1. Синтаксические ошибки
2. Логические ошибки
3. Проблемы с отображением
4. Битые ссылки (href, src)
5. Некорректные значения атрибутов

Для каждого найденного бага:
- Опиши проблему (на русском)
- Предложи исправление
- Укажи строку (если возможно)

Верни JSON:
{
  "issues_found": ["Баг 1: описание", "Баг 2: описание"],
  "fixes": {"путь/к/файлу": "исправленное содержимое"},
  "message": "Найдено и исправлено X багов"
}

Файл:
```

**Step 2: Write the failing test**

Create: `ekaterina-agent/tests/test_bug_detector_plugin.py`

```python
import pytest
from plugins.bug_detector import BugDetectorPlugin
from unittest.mock import Mock

def test_bug_detector_init():
    config = {"enabled": True, "file_types": ["html", "js", "css"]}
    plugin = BugDetectorPlugin(config)
    assert plugin.enabled == True

def test_bug_detector_analyze(tmp_path, monkeypatch):
    test_file = tmp_path / "buggy.html"
    test_file.write_text("<html><body><a href='invalid link'>test</body></html>")

    def mock_analyze(prompt, context=None):
        return '{"issues_found": ["Malformed HTML"], "fixes": {}, "message": "Found bug"}'

    plugin = BugDetectorPlugin({"enabled": True})
    llm_mock = Mock()
    llm_mock.analyze = mock_analyze

    result = plugin.analyze(str(test_file), llm_mock)
    assert result.plugin_name == "bug_detector"
```

**Step 3: Run test to verify it fails**

```bash
pytest tests/test_bug_detector_plugin.py -v
```

Expected: `ModuleNotFoundError`

**Step 4: Write minimal implementation**

Create: `ekaterina-agent/plugins/bug_detector.py`

```python
import json
import os
from plugins.base import BasePlugin, PluginResult

class BugDetectorPlugin(BasePlugin):
    """Плагин для поиска багов через Claude"""

    def __init__(self, config):
        super().__init__(config)
        self.file_types = config.get("file_types", ["html", "js", "css"])
        self.prompt_file = os.path.join(
            os.path.dirname(__file__),
            "..",
            "prompts",
            "fix_bug.txt"
        )

    def analyze(self, file_path: str, llm_client) -> PluginResult:
        """Искать баги в файле"""

        # Проверить расширение
        ext = file_path.split('.')[-1]
        if ext not in self.file_types:
            return PluginResult(
                plugin_name="bug_detector",
                issues_found=[],
                fixes={},
                message=f"File type {ext} not in scope"
            )

        with open(file_path, 'r', encoding='utf-8') as f:
            file_content = f.read()

        with open(self.prompt_file, 'r', encoding='utf-8') as f:
            prompt_template = f.read()

        full_prompt = prompt_template + f"\n\n```\n{file_content}\n```"

        response = llm_client.analyze(full_prompt)

        try:
            result_data = json.loads(response)
            return PluginResult(
                plugin_name="bug_detector",
                issues_found=result_data.get("issues_found", []),
                fixes=result_data.get("fixes", {}),
                message=result_data.get("message", "Bug detection complete")
            )
        except json.JSONDecodeError:
            return PluginResult(
                plugin_name="bug_detector",
                issues_found=[response],
                fixes={},
                message="Could not parse response"
            )
```

**Step 5: Run test to verify it passes**

```bash
pytest tests/test_bug_detector_plugin.py -v
```

Expected: `PASS`

**Step 6: Commit**

```bash
git add plugins/bug_detector.py prompts/fix_bug.txt tests/test_bug_detector_plugin.py
git commit -m "feat: implement bug detector plugin

- Add BugDetectorPlugin for finding bugs
- Add fix_bug.txt prompt template
- Add file type filtering
- Add JSON response parsing"
```

---

## Task 8: Content Fixer Plugin

**Files:**
- Create: `ekaterina-agent/plugins/content_fixer.py`
- Create: `ekaterina-agent/prompts/content_fix.txt`

**Step 1: Create prompt file**

Create: `ekaterina-agent/prompts/content_fix.txt`

```text
Ты — контент-редактор для сайта оперного вокального коуча.

Проанализируй контент на:
1. Устаревшие даты (мероприятия, мастер-классы)
2. Неточности в описаниях
3. Опечатки и грамматические ошибки
4. Соответствие стилю (элегантно, профессионально)

Верни JSON:
{
  "issues_found": ["Проблема 1", "Проблема 2"],
  "fixes": {"путь/к/файлу": "обновлённое содержимое"},
  "message": "Краткое описание изменений"
}

Контекст:
- Екатерина Галстян — оперный вокальный коуч
- 7 лет опыта, 150+ учеников
- Стиль: премиальный, но доступный

Файл:
```

**Step 2: Write the failing test**

Create: `ekaterina-agent/tests/test_content_fixer_plugin.py`

```python
import pytest
from plugins.content_fixer import ContentFixerPlugin
from unittest.mock import Mock

def test_content_fixer_init():
    plugin = ContentFixerPlugin({"enabled": True})
    assert plugin.enabled == True

def test_content_fixer_analyze(tmp_path):
    test_file = tmp_path / "index.html"
    test_file.write_text("<p>Masterclass on 15 March 2025</p>")

    def mock_analyze(prompt, context=None):
        return '{"issues_found": ["Old date"], "fixes": {}, "message": "Content checked"}'

    plugin = ContentFixerPlugin({"enabled": True})
    llm_mock = Mock()
    llm_mock.analyze = mock_analyze

    result = plugin.analyze(str(test_file), llm_mock)
    assert result.plugin_name == "content_fixer"
```

**Step 3: Run test to verify it fails**

```bash
pytest tests/test_content_fixer_plugin.py -v
```

Expected: `ModuleNotFoundError`

**Step 4: Write minimal implementation**

Create: `ekaterina-agent/plugins/content_fixer.py`

```python
import json
import os
from plugins.base import BasePlugin, PluginResult

class ContentFixerPlugin(BasePlugin):
    """Плагин для проверки и исправления контента"""

    def __init__(self, config):
        super().__init__(config)
        self.prompt_file = os.path.join(
            os.path.dirname(__file__),
            "..",
            "prompts",
            "content_fix.txt"
        )

    def analyze(self, file_path: str, llm_client) -> PluginResult:
        """Проверить контент файла"""

        with open(file_path, 'r', encoding='utf-8') as f:
            file_content = f.read()

        with open(self.prompt_file, 'r', encoding='utf-8') as f:
            prompt_template = f.read()

        full_prompt = prompt_template + f"\n\n```\n{file_content}\n```"

        response = llm_client.analyze(full_prompt)

        try:
            result_data = json.loads(response)
            return PluginResult(
                plugin_name="content_fixer",
                issues_found=result_data.get("issues_found", []),
                fixes=result_data.get("fixes", {}),
                message=result_data.get("message", "Content fix complete")
            )
        except json.JSONDecodeError:
            return PluginResult(
                plugin_name="content_fixer",
                issues_found=[response],
                fixes={},
                message="Could not parse response"
            )
```

**Step 5: Run test to verify it passes**

```bash
pytest tests/test_content_fixer_plugin.py -v
```

Expected: `PASS`

**Step 6: Commit**

```bash
git add plugins/content_fixer.py prompts/content_fix.txt tests/test_content_fixer_plugin.py
git commit -m "feat: implement content fixer plugin

- Add ContentFixerPlugin for content validation
- Add content_fix.txt prompt template
- Focus on dates, typos, style consistency
- Add JSON response parsing"
```

---

## Task 9: Interactive Mode

**Files:**
- Create: `ekaterina-agent/core/interactive.py`

**Step 1: Write the failing test**

Create: `ekaterina-agent/tests/test_interactive.py`

```python
import pytest
from core.interactive import InteractiveMode
from unittest.mock import Mock, patch

def test_interactive_mode_init():
    config = {"enabled": True, "prompt_on_changes": True}
    mode = InteractiveMode(config)
    assert mode.enabled == True

def test_ask_user(monkeypatch, capsys):
    # Mock user input
    monkeypatch.setattr("builtins.input", lambda _: "1")

    mode = InteractiveMode({"enabled": True})
    result = mode.ask_user(
        "Found issue",
        ["Option 1: Fix it", "Option 2: Skip"]
    )
    assert result.choice == "1"

@patch('builtins.input')
def test_discuss_design(mock_input):
    mock_input.side_effect = ["dark mode", "exit"]

    mode = InteractiveMode({"enabled": True})
    llm_mock = Mock()
    llm_mock.analyze = lambda p: "Dark mode would look great"

    mode.discuss_design("Should I add dark mode?", llm_mock)
    assert mock_input.call_count >= 2
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_interactive.py -v
```

Expected: `ModuleNotFoundError`

**Step 3: Write minimal implementation**

Create: `ekaterina-agent/core/interactive.py`

```python
from rich.console import Console
from rich.prompt import Prompt
from rich.panel import Panel

class InteractiveMode:
    """Интерактивный режим для общения с пользователем"""

    def __init__(self, config):
        self.enabled = config.get("interactive", {}).get("enabled", True)
        self.prompt_on_changes = config.get("interactive", {}).get("prompt_on_changes", True)
        self.design_questions = config.get("interactive", {}).get("design_questions", True)
        self.console = Console()

    def ask_user(self, issue: str, options: list):
        """
        Показать проблему и получить выбор пользователя

        Returns:
            UserDecision с выбором пользователя
        """
        if not self.enabled or not self.prompt_on_changes:
            return UserDecision(approved=True, choice="auto")

        self.console.print(Panel(f"[yellow]{issue}[/yellow]"))

        for i, option in enumerate(options, 1):
            self.console.print(f"{i}. {option}")

        choice = Prompt.ask(
            "\n[gold1]Ваш выбор[/gold1]",
            choices=[str(i) for i in range(1, len(options) + 1)] + ["skip"]
        )

        return UserDecision(
            approved=choice != "skip",
            choice=choice,
            selected_option=options[int(choice) - 1] if choice != "skip" else None
        )

    def discuss_design(self, topic: str, llm_client):
        """
        Интерактивное обсуждение дизайна

        Args:
            topic: Тема для обсуждения
            llm_client: LLM клиент для получения советов
        """
        if not self.enabled or not self.design_questions:
            return

        self.console.print(Panel(f"[bold blue]Design Discussion[/bold blue]\n{topic}"))

        while True:
            user_input = Prompt.ask(
                "\n[gold1]Введите вопрос или 'exit' для выхода[/gold1]"
            )

            if user_input.lower() == "exit":
                break

            # Получить совет от LLM
            prompt = f"Дизайн вопрос: {user_input}\n\nКонтекст: {topic}"
            response = llm_client.analyze(prompt)

            self.console.print(Panel(response, title="[bold green]Claude[/bold green]"))

class UserDecision:
    """Решение пользователя"""

    def __init__(self, approved: bool, choice: str, selected_option: str = None):
        self.approved = approved
        self.choice = choice
        self.selected_option = selected_option
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_interactive.py -v
```

Expected: `PASS`

**Step 5: Commit**

```bash
git add core/interactive.py tests/test_interactive.py
git commit -m "feat: implement interactive mode

- Add InteractiveMode for user communication
- Add ask_user() for decision prompts
- Add discuss_design() for design consultations
- Add rich console output for better UX"
```

---

## Task 10: Orchestrator — Main Loop

**Files:**
- Create: `ekaterina-agent/core/orchestrator.py`
- Create: `ekaterina-agent/agent.py` (entry point)

**Step 1: Write the failing test**

Create: `ekaterina-agent/tests/test_orchestrator.py`

```python
import pytest
import tempfile
import os
from core.orchestrator import Orchestrator

def test_orchestrator_init():
    config = {
        "project": {"path": tempfile.gettempdir()},
        "agent": {"check_interval": 1, "auto_commit": False}
    }
    orch = Orchestrator(config)
    assert orch.config == config
    assert orch.plugins is not None

def test_orchestrator_load_plugins():
    config = {
        "project": {"path": tempfile.gettempdir()},
        "plugins": {
            "code_reviewer": {"enabled": True},
            "bug_detector": {"enabled": False}
        }
    }
    orch = Orchestrator(config)
    assert len(orch.plugins) == 1  # Only enabled plugin
    assert orch.plugins[0].__class__.__name__ == "CodeReviewerPlugin"
```

**Step 2: Run test to verify it fails**

```bash
pytest tests/test_orchestrator.py -v
```

Expected: `ModuleNotFoundError`

**Step 3: Write minimal implementation**

Create: `ekaterina-agent/core/orchestrator.py`

```python
import time
import os
from typing import List
from rich.console import Console

from core.scanner import Scanner
from core.git_manager import GitManager
from core.llm_client import LLMClient
from core.interactive import InteractiveMode
from plugins.base import BasePlugin, PluginResult

# Import all plugins
from plugins.code_reviewer import CodeReviewerPlugin
from plugins.bug_detector import BugDetectorPlugin
from plugins.content_fixer import ContentFixerPlugin

PLUGIN_CLASSES = {
    "code_reviewer": CodeReviewerPlugin,
    "bug_detector": BugDetectorPlugin,
    "content_fixer": ContentFixerPlugin,
}

class Orchestrator:
    """Главный оркестратор агента"""

    def __init__(self, config):
        self.config = config
        self.console = Console()

        # Инициализировать компоненты
        self.scanner = Scanner(config)
        self.git = GitManager(config)
        self.llm = LLMClient(config.get("llm", {}))
        self.interactive = InteractiveMode(config)

        # Загрузить плагины
        self.plugins = self._load_plugins()

    def _load_plugins(self) -> List[BasePlugin]:
        """Загрузить включённые плагины"""
        plugins_config = self.config.get("plugins", {})
        loaded = []

        for plugin_name, plugin_config in plugins_config.items():
            if not plugin_config.get("enabled", False):
                continue

            plugin_class = PLUGIN_CLASSES.get(plugin_name)
            if plugin_class:
                loaded.append(plugin_class(plugin_config))
            else:
                self.console.print(f"[yellow]Unknown plugin: {plugin_name}[/yellow]")

        return loaded

    def run(self):
        """Главный цикл агента"""
        check_interval = self.config.get("agent", {}).get("check_interval", 60)

        self.console.print(Panel(
            "[bold green]🎭 Ekaterina Agent Started[/bold green]\n"
            f"Monitoring: {self.config['project']['path']}\n"
            f"Plugins: {len(self.plugins)} active\n"
            f"Interval: {check_interval}s\n\n"
            "[dim]Press Ctrl+C to stop[/dim]"
        ))

        try:
            while True:
                self._run_cycle()
                time.sleep(check_interval)
        except KeyboardInterrupt:
            self.console.print("\n[yellow]Agent stopped by user[/yellow]")

    def _run_cycle(self):
        """Один цикл проверки"""
        # Сканировать изменения
        changed_files = self.scanner.scan()

        if not changed_files:
            return

        self.console.print(f"[cyan]Found {len(changed_files)} changed file(s)[/cyan]")

        for file_path in changed_files:
            self._process_file(file_path)

    def _process_file(self, file_path: str):
        """Обработать один файл"""
        self.console.print(f"[dim]Processing: {file_path}[/dim]")

        all_results = []
        all_fixes = {}

        # Запустить все плагины
        for plugin in self.plugins:
            try:
                result = plugin.analyze(file_path, self.llm)
                all_results.append(result)

                if result.has_fixes():
                    all_fixes.update(result.fixes)

                # Показать результаты
                if result.issues_found:
                    self.console.print(f"  [yellow]{plugin.__class__.__name__}:[/yellow]")
                    for issue in result.issues_found:
                        self.console.print(f"    • {issue}")

            except Exception as e:
                self.console.print(f"  [red]Error in {plugin.__class__.__name__}: {e}[/red]")

        # Применить исправления
        if all_fixes:
            self._apply_fixes(file_path, all_fixes, all_results)

    def _apply_fixes(self, file_path: str, fixes: dict, results: List[PluginResult]):
        """Применить исправления с подтверждением"""

        # Собрать описание изменений
        issues = []
        for result in results:
            issues.extend(result.issues_found)

        # Спросить пользователя
        decision = self.interactive.ask_user(
            f"Найдено {len(issues)} проблем в {file_path}. Применить исправления?",
            [
                f"Да, применить ({len(fixes)} файлов)",
                "Нет, пропустить",
                "Показать детали"
            ]
        )

        if not decision.approved:
            self.console.print("[dim]Skipped[/dim]")
            return

        # Применить
        for result in results:
            if result.has_fixes():
                result.apply()

        self.console.print(f"[green]Applied fixes to {file_path}[/green]")

        # Коммит если включено
        if self.config.get("agent", {}).get("auto_commit", True):
            commit_msg = f"Fix issues in {os.path.basename(file_path)}"
            if self.git.commit(commit_msg):
                self.console.print(f"[dim]Committed: {commit_msg}[/dim]")
```

**Step 4: Run test to verify it passes**

```bash
pytest tests/test_orchestrator.py -v
```

Expected: `PASS`

**Step 5: Create entry point**

Create: `ekaterina-agent/agent.py`

```python
#!/usr/bin/env python3
"""
Ekaterina Agent — Автономный агент для мониторинга проекта Екатерины Галстян
"""

import sys
import os
import argparse
import yaml
from pathlib import Path

def load_config(config_path: str) -> dict:
    """Загрузить конфигурацию из YAML файла"""

    # Заменить переменные окружения
    def env_var_constructor(loader, node):
        return os.path.expandvars(node.value)

    yaml.SafeLoader.add_constructor("!env", env_var_constructor)

    with open(config_path, 'r') as f:
        return yaml.safe_load(f)

def main():
    parser = argparse.ArgumentParser(
        description="Ekaterina Agent — Мониторинг и исправление проекта"
    )
    parser.add_argument(
        "--config",
        default="config.yaml",
        help="Путь к конфигурационному файлу (default: config.yaml)"
    )
    parser.add_argument(
        "--project-path",
        help="Переопределить путь к проекту"
    )
    parser.add_argument(
        "--once",
        action="store_true",
        help="Запустить одну проверку и выйти"
    )

    args = parser.parse_args()

    # Загрузить конфиг
    try:
        config = load_config(args.config)
    except FileNotFoundError:
        print(f"Ошибка: Конфигурационный файл не найден: {args.config}")
        sys.exit(1)
    except yaml.YAMLError as e:
        print(f"Ошибка в конфигурационном файле: {e}")
        sys.exit(1)

    # Переопределить путь если указан
    if args.project_path:
        config["project"]["path"] = args.project_path

    # Проверить путь проекта
    project_path = config["project"]["path"]
    if not os.path.exists(project_path):
        print(f"Ошибка: Путь проекта не существует: {project_path}")
        sys.exit(1)

    # Импортировать и запустить оркестратор
    from core.orchestrator import Orchestrator

    orchestrator = Orchestrator(config)

    if args.once:
        orchestrator._run_cycle()
    else:
        orchestrator.run()

if __name__ == "__main__":
    main()
```

**Step 6: Make executable**

```bash
chmod +x ekaterina-agent/agent.py
```

**Step 7: Run test to verify it passes**

```bash
pytest tests/test_orchestrator.py -v
```

Expected: `PASS`

**Step 8: Commit**

```bash
git add core/orchestrator.py agent.py tests/test_orchestrator.py
git commit -m "feat: implement orchestrator main loop

- Add Orchestrator class for main agent loop
- Load and manage plugins dynamically
- Interactive confirmation for fixes
- Auto-commit with descriptive messages
- Add agent.py entry point with CLI args"
```

---

## Task 11: Install Scripts

**Files:**
- Create: `ekaterina-agent/scripts/install.sh`
- Create: `ekaterina-agent/scripts/run.sh`

**Step 1: Create install.sh**

Create: `ekaterina-agent/scripts/install.sh`

```bash
#!/bin/bash
# Установка зависимостей Ekaterina Agent

echo "🎭 Installing Ekaterina Agent..."

# Check Python version
python_version=$(python3 --version 2>&1 | awk '{print $2}')
echo "Python version: $python_version"

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Check for ANTHROPIC_API_KEY
if [ -z "$ANTHROPIC_API_KEY" ]; then
    echo ""
    echo "⚠️  Warning: ANTHROPIC_API_KEY not set!"
    echo "   Set it with: export ANTHROPIC_API_KEY='your-key-here'"
fi

echo ""
echo "✅ Installation complete!"
echo ""
echo "To start the agent:"
echo "  export ANTHROPIC_API_KEY='your-key-here'"
echo "  ./scripts/run.sh"
```

**Step 2: Create run.sh**

Create: `ekaterina-agent/scripts/run.sh`

```bash
#!/bin/bash
# Запуск Ekaterina Agent

# Проверить API ключ
if [ -z "$ANTHROPIC_API_KEY" ]; then
    echo "❌ Error: ANTHROPIC_API_KEY not set!"
    echo "   Set it with: export ANTHROPIC_API_KEY='your-key-here'"
    exit 1
fi

# Запустить агента
cd "$(dirname "$0")/.."
python3 agent.py "$@"
```

**Step 3: Make executable**

```bash
chmod +x ekaterina-agent/scripts/install.sh
chmod +x ekaterina-agent/scripts/run.sh
```

**Step 4: Commit**

```bash
git add ekaterina-agent/scripts/
git commit -m "feat: add install and run scripts

- Add install.sh for dependency setup
- Add run.sh for easy agent launch
- Check for ANTHROPIC_API_KEY
- Make scripts executable"
```

---

## Task 12: Final Testing and Documentation

**Files:**
- Modify: `ekaterina-agent/README.md` (expand)

**Step 1: Update README**

Update: `ekaterina-agent/README.md`

```markdown
# Ekaterina Agent

🎭 Автономный агент для мониторинга, исправления багов и обсуждения дизайн-решений проекта Екатерины Галстян.

## Возможности

- 🔍 **Автоматическая проверка кода** — находит битые ссылки, устаревший контент, ошибки HTML/CSS/JS
- 🤖 **Умные исправления** — использует Claude API для анализа и генерации фиксов
- 💬 **Интерактивный режим** — обсуждает дизайн-решения с вами перед применением
- 🔄 **Автоматические коммиты** — каждое изменение сохраняется в Git
- 🔌 **Плагины** — расширяемая архитектура для добавления новых проверок

## Установка

```bash
# 1. Клонировать или перейти в директорию агента
cd ekaterina-agent

# 2. Запустить установку
./scripts/install.sh

# 3. Установить API ключ Claude
export ANTHROPIC_API_KEY="your-key-here"

# 4. Настроить путь к проекту в config.yaml
```

## Использование

**Базовый запуск:**
```bash
./scripts/run.sh
```

**Одна проверка и выход:**
```bash
./scripts/run.sh --once
```

**Указать другой проект:**
```bash
./scripts/run.sh --project-path /path/to/project
```

## Конфигурация

`config.yaml` содержит все настройки:

```yaml
project:
  path: "/path/to/project"
  watch_files: ["*.html", "*.css", "*.js"]

llm:
  api_key: "${ANTHROPIC_API_KEY}"
  model: "claude-sonnet-4-20250514"
  # или claude-opus-4 для более качественного анализа

agent:
  check_interval: 60  # секунд между проверками
  auto_commit: true

plugins:
  code_reviewer:
    enabled: true
  bug_detector:
    enabled: true
  content_fixer:
    enabled: true

interactive:
  enabled: true  # спрашивать перед изменениями
  prompt_on_changes: true
  design_questions: true  # обсуждать дизайн
```

## Плагины

### Code Reviewer
Общий анализ кода — проверка на синтаксические ошибки, соответствие стандартам.

### Bug Detector
Поиск конкретных багов — битые ссылки, некорректные значения, логические ошибки.

### Content Fixer
Проверка контента — устаревшие даты, опечатки, соответствие стилю.

## Создание собственных плагинов

```python
from plugins.base import BasePlugin, PluginResult

class MyPlugin(BasePlugin):
    def analyze(self, file_path: str, llm_client) -> PluginResult:
        # Ваша логика анализа
        return PluginResult(
            plugin_name="my_plugin",
            issues_found=[],
            fixes={},
            message="Analysis complete"
        )
```

## Требования

- Python 3.10+
- Claude API ключ
- Git репозиторий

## Лицензия

MIT
```

**Step 2: Run all tests**

```bash
cd ekaterina-agent
pytest tests/ -v
```

**Step 3: Manual test**

```bash
# В отдельном терминале
export ANTHROPIC_API_KEY="your-key"
cd ekaterina-agent
./scripts/run.sh --once
```

**Step 4: Commit**

```bash
git add README.md
git commit -m "docs: expand README with full documentation

- Add features overview
- Add installation instructions
- Add usage examples
- Add configuration guide
- Add plugin documentation
- Add custom plugin guide"
```

---

## Summary

План создания модульного CLI-агента на базе Claude API:

1. ✅ Project structure and configuration
2. ✅ LLM client for Claude API
3. ✅ Git manager for version control
4. ✅ File scanner for change detection
5. ✅ Base plugin class
6. ✅ Code reviewer plugin
7. ✅ Bug detector plugin
8. ✅ Content fixer plugin
9. ✅ Interactive mode
10. ✅ Orchestrator main loop
11. ✅ Install and run scripts
12. ✅ Documentation and testing

**Estimated time:** 2-3 часа выполнения

**Next:** Использовать @superpowers:executing-plans для поэтапной реализации.
