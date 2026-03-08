# Ekaterina Agent — Design Document

**Date:** 2026-03-09
**Project:** Екатерина Галстян — оперный вокальный коуч
**Type:** Модульный CLI-агент на базе Claude API

## Overview

Автономный агент для мониторинга, исправления багов и обсуждения дизайн-решений проекта лендинга Екатерины Галстян. Работает в бесконечном цикле, использует Claude API для анализа кода и применения исправлений.

## Architecture

```
ekaterina-agent/
├── agent.py                  # Точка входа
├── core/
│   ├── __init__.py
│   ├── orchestrator.py       # Главный цикл оркестрации
│   ├── scanner.py            # Сканер файловой системы
│   ├── git_manager.py        # Работа с Git
│   ├── llm_client.py         # Клиент Claude API
│   └── interactive.py        # Интерактивный режим с пользователем
├── plugins/
│   ├── __init__.py
│   ├── base.py               # BasePlugin класс
│   ├── code_reviewer.py      # Анализ кода через Claude
│   ├── bug_detector.py       # Поиск багов через Claude
│   └── content_fixer.py      # Исправление контента через Claude
├── prompts/
│   ├── review.txt            # Промпт для code review
│   ├── fix_bug.txt           # Промпт для исправления багов
│   └── design_consult.txt    # Промпт для обсуждения дизайна
├── scripts/
│   ├── install.sh            # Установка зависимостей
│   └── run.sh                # Быстрый запуск
├── config.yaml               # Конфигурация
├── requirements.txt          # Зависимости
└── README.md                 # Инструкция
```

## Components

### 1. Orchestrator (core/orchestrator.py)

Главный цикл агента:

```python
class Orchestrator:
    def __init__(self, config):
        self.config = config
        self.scanner = Scanner(config)
        self.git = GitManager(config)
        self.llm = LLMClient(config)
        self.plugins = self._load_plugins()

    def run(self):
        while True:
            # 1. Сканировать изменения
            changes = self.scanner.scan()

            # 2. Для каждого изменения запустить плагины
            for file_path in changes:
                results = []
                for plugin in self.plugins:
                    result = plugin.analyze(file_path, self.llm)
                    results.append(result)

                # 3. Интерактивное подтверждение (если включено)
                if self.config.interactive.prompt_on_changes:
                    user_decision = self._ask_user(results)
                    if not user_decision.approved:
                        continue

                # 4. Применить исправления
                for result in results:
                    if result.fixes:
                        result.apply()

                # 5. Коммит если есть изменения
                if self.git.has_changes():
                    self.git.commit()

            # 6. Подождать перед следующей итерацией
            time.sleep(self.config.agent.check_interval)
```

### 2. LLM Client (core/llm_client.py)

Обёртка над Claude API:

```python
class LLMClient:
    def __init__(self, config):
        self.client = Anthropic(api_key=config.llm.api_key)
        self.model = config.llm.model

    def analyze(self, prompt, context=None):
        response = self.client.messages.create(
            model=self.model,
            max_tokens=config.llm.max_tokens,
            temperature=config.llm.temperature,
            messages=[{"role": "user", "content": prompt}]
        )
        return response.content
```

### 3. Scanner (core/scanner.py)

Мониторинг файловой системы:

```python
class Scanner:
    def scan(self):
        """Возвращает список изменённых файлов с момента последней проверки"""
        # Использует watchdog для отслеживания изменений
        pass
```

### 4. Git Manager (core/git_manager.py)

Работа с Git:

```python
class GitManager:
    def commit(self, message):
        """Создать коммит с сообщением [agent] ..."""

    def has_changes(self):
        """Проверить есть ли незакоммиченные изменения"""
```

### 5. Plugins (plugins/)

Базовый класс:

```python
class BasePlugin:
    def analyze(self, file_path: str, llm: LLMClient) -> PluginResult:
        """Анализировать файл через LLM"""
        pass

    def apply_fixes(self, result: PluginResult):
        """Применить исправления"""
        pass
```

Плагины:
- **CodeReviewer** — общий анализ кода
- **BugDetector** — поиск конкретных багов
- **ContentFixer** — исправление контента

### 6. Interactive Mode (core/interactive.py)

Диалог с пользователем:

```python
class InteractiveMode:
    def ask_user(self, issue: str, options: list) -> UserDecision:
        """Показать проблему и варианты решения"""
        # Выводит options и ждёт ввод пользователя
        pass

    def discuss_design(self, topic: str, llm: LLMClient):
        """Интерактивное обсуждение дизайна"""
        pass
```

## Configuration

**config.yaml:**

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
  check_interval: 60  # секунд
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

## Dependencies

**requirements.txt:**

```txt
anthropic>=0.18.0
gitpython>=3.1.40
pyyaml>=6.0.1
watchdog>=4.0.0
rich>=13.7.0
prompt-toolkit>=3.0.43
```

## Usage

**Установка:**
```bash
cd ekaterina-agent
pip install -r requirements.txt
export ANTHROPIC_API_KEY="your-key-here"
```

**Запуск:**
```bash
python agent.py
# или
./scripts/run.sh
```

## Design Context

Агент знает контекст проекта Екатерины Галстян:
- Стиль: элегантный оперный вокальный коуч
- Цвета: золотой (#b8944f), бежевый (#f5f3ed)
- Шрифты: Playfair Display (заголовки), Inter (текст)
- Цель: создать ощущение премиальности и профессионализма

## Next Steps

1. Создать структуру проекта
2. Реализовать базовые компоненты
3. Написать промпты для Claude
4. Тестирование на реальном проекте
5. Доработка по результатам

---

**Status:** Design approved, ready for implementation
**Next:** Create detailed implementation plan
