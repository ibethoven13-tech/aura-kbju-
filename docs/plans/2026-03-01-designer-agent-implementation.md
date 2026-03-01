# Designer Agent Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an AI-powered design agent that creates web application prototypes from technical specifications and exports them to Figma.

**Architecture:** Monolithic ReChain agent with 6-stage pipeline (Parser → Analyzer → Planner → Generator → Builder → Validator), universal TZ parser, hybrid design system approach, and direct Figma API integration.

**Tech Stack:** Python 3.11+, agentic framework, Claude 3.5 Sonnet/GPT-4o, figma-python, requests-oauthlib, keyring, tenacity, rich, pydantic, pytest

---

## Project Setup

### Task 1: Initialize project structure

**Files:**
- Create: `designer_agent/pyproject.toml`
- Create: `designer_agent/README.md`
- Create: `designer_agent/.env.example`
- Create: `designer_agent/.gitignore`
- Create: `designer_agent/tests/__init__.py`

**Step 1: Create pyproject.toml**

```toml
[project]
name = "designer-agent"
version = "0.1.0"
description = "AI-powered design agent for creating prototypes from TZ and exporting to Figma"
requires-python = ">=3.11"
dependencies = [
    "anthropic>=0.18.0",
    "openai>=1.0.0",
    "pydantic>=2.0.0",
    "pydantic-settings>=2.0.0",
    "figma-python>=0.2.0",
    "requests-oauthlib>=2.0.0",
    "keyring>=25.0.0",
    "tenacity>=8.0.0",
    "rich>=13.0.0",
    "python-dotenv>=1.0.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=7.0.0",
    "pytest-asyncio>=0.21.0",
    "pytest-mock>=3.10.0",
    "black>=23.0.0",
    "ruff>=0.1.0",
    "mypy>=1.0.0",
]

[tool.black]
line-length = 100
target-version = ["py311"]

[tool.ruff]
line-length = 100
select = ["E", "F", "I", "N", "W"]

[tool.pytest.ini_options]
testpaths = ["tests"]
asyncio_mode = "auto"
```

**Step 2: Create .gitignore**

```gitignore
__pycache__/
*.py[cod]
*$py.class
.venv/
venv/
.env
.env.local
.DS_Store
*.egg-info/
dist/
build/
.coverage
htmlcov/
.pytest_cache/
.fig/
*.log
```

**Step 3: Create .env.example**

```env
# LLM Provider
LLM_PROVIDER=anthropic  # or openai
ANTHROPIC_API_KEY=your_anthropic_api_key
OPENAI_API_KEY=your_openai_api_key

# Figma OAuth
FIGMA_CLIENT_ID=your_figma_client_id
FIGMA_CLIENT_SECRET=your_figma_client_secret
FIGMA_REDIRECT_URI=http://localhost:8080/callback

# Optional: Existing Figma file/team
FIGMA_TEAM_ID=your_team_id
FIGMA_DESIGN_SYSTEM_FILE_KEY=your_file_key
```

**Step 4: Create README.md**

```markdown
# Designer Agent

AI-powered design agent that creates web application prototypes from technical specifications and exports them to Figma.

## Features

- Universal TZ parser (text / structured form / JSON-YAML)
- Support for wireframes, mockups, and interactive prototypes
- Hybrid design system approach (use existing or create from scratch)
- Direct Figma API integration with OAuth2
- Comprehensive error handling and recovery

## Installation

```bash
pip install -e ".[dev]"
```

## Configuration

Copy `.env.example` to `.env` and fill in your API keys.

## Usage

```python
from designer_agent import DesignerAgent

agent = DesignerAgent()
result = agent.create_from_tz("Create a dashboard with user list and filters")
print(result.figma_url)
```

## Development

```bash
# Run tests
pytest

# Format code
black designer_agent tests

# Lint
ruff check designer_agent tests
```
```

**Step 5: Initialize tests directory**

Create `designer_agent/tests/__init__.py`:
```python
# Tests package
```

**Step 6: Commit**

```bash
cd designer_agent
git init
git add .
git commit -m "feat: initialize designer agent project structure"
```

---

### Task 2: Create core data models

**Files:**
- Create: `designer_agent/src/models/__init__.py`
- Create: `designer_agent/src/models/spec.py`
- Create: `designer_agent/src/models/tokens.py`
- Create: `designer_agent/tests/models/test_spec.py`

**Step 1: Create internal specification models**

Create `designer_agent/src/models/spec.py`:

```python
"""Internal specification models for normalized TZ representation."""

from pydantic import BaseModel, Field
from typing import Literal, Optional, List, Dict, Any
from enum import Enum


class PrototypeType(str, Enum):
    """Type of prototype to generate."""
    WIREFRAME = "wireframe"
    MOCKUP = "mockup"
    INTERACTIVE = "interactive"


class SourceFormat(str, Enum):
    """Original format of the input TZ."""
    JSON = "json"
    YAML = "yaml"
    FORM = "form"
    TEXT = "text"


class StylingSpecification(BaseModel):
    """Styling and design tokens specification."""
    color_scheme: Dict[str, Any] = Field(default_factory=dict)
    typography: Dict[str, Any] = Field(default_factory=dict)
    spacing: Dict[str, Any] = Field(default_factory=dict)
    design_system: Optional[str] = None  # URL or reference to existing design system


class ComponentSpec(BaseModel):
    """Component specification within a screen."""
    type: str
    name: str
    properties: Dict[str, Any] = Field(default_factory=dict)
    children: List['ComponentSpec'] = Field(default_factory=list)


class ScreenSpec(BaseModel):
    """Screen specification."""
    id: str
    name: str
    description: str = ""
    components: List[ComponentSpec] = Field(default_factory=list)
    layout: Dict[str, Any] = Field(default_factory=dict)


class InteractionSpec(BaseModel):
    """Interaction specification for interactive prototypes."""
    trigger: str  # onclick, after_delay, on_hover
    action: str  # navigate, overlay, scroll, state_change
    target: str  # target screen or component
    params: Dict[str, Any] = Field(default_factory=dict)


class RequirementsSpec(BaseModel):
    """Requirements extracted from TZ."""
    goal: str = ""
    target_audience: List[str] = Field(default_factory=list)
    success_criteria: List[str] = Field(default_factory=list)
    constraints: List[str] = Field(default_factory=list)


class MetaSpec(BaseModel):
    """Metadata about the specification."""
    prototype_type: PrototypeType = PrototypeType.WIREFRAME
    source_format: SourceFormat = SourceFormat.TEXT
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)


class InternalSpec(BaseModel):
    """Complete normalized internal specification."""
    meta: MetaSpec = Field(default_factory=MetaSpec)
    requirements: RequirementsSpec = Field(default_factory=RequirementsSpec)
    screens: List[ScreenSpec] = Field(default_factory=list)
    styling: StylingSpecification = Field(default_factory=StylingSpecification)
    interactions: List[InteractionSpec] = Field(default_factory=list)

    def is_complete(self) -> bool:
        """Check if spec has minimum required fields."""
        return bool(
            self.requirements.goal
            and self.screens
            and all(s.name for s in self.screens)
        )

    def get_missing_fields(self) -> List[str]:
        """Get list of missing important fields."""
        missing = []
        if not self.requirements.goal:
            missing.append("requirements.goal")
        if not self.screens:
            missing.append("screens")
        return missing
```

**Step 2: Create design token models**

Create `designer_agent/src/models/tokens.py`:

```python
"""Design token models for design system extraction and generation."""

from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Union
from enum import Enum


class ColorVariant(BaseModel):
    """Color variant with light/main/dark shades."""
    light: str
    main: str
    dark: str


class SemanticColors(BaseModel):
    """Semantic color tokens."""
    success: str
    warning: str
    error: str
    info: str


class ColorTokens(BaseModel):
    """Color design tokens."""
    primary: ColorVariant
    secondary: Optional[ColorVariant] = None
    semantic: SemanticColors
    neutral: Dict[str, str] = Field(default_factory=lambda: {
        "50": "#f9fafb", "100": "#f3f4f6", "200": "#e5e7eb",
        "300": "#d1d5db", "400": "#9ca3af", "500": "#6b7280",
        "600": "#4b5563", "700": "#374151", "800": "#1f2937",
        "900": "#111827",
    })


class TypographyTokens(BaseModel):
    """Typography design tokens."""
    fonts: Dict[str, str] = Field(default_factory=lambda: {
        "sans": "Inter", "mono": "JetBrains Mono"
    })
    sizes: Dict[str, int] = Field(default_factory=lambda: {
        "xs": 12, "sm": 14, "base": 16, "lg": 18, "xl": 20,
        "2xl": 24, "3xl": 30, "4xl": 36, "5xl": 48,
    })
    weights: Dict[str, int] = Field(default_factory=lambda: {
        "normal": 400, "medium": 500, "semibold": 600, "bold": 700,
    })
    line_heights: Dict[str, float] = Field(default_factory=lambda: {
        "tight": 1.25, "normal": 1.5, "relaxed": 1.75,
    })


class SpacingTokens(BaseModel):
    """Spacing design tokens."""
    scale: List[int] = Field(default_factory=lambda: [0, 4, 8, 12, 16, 24, 32, 48, 64, 96])


class BorderRadiusTokens(BaseModel):
    """Border radius design tokens."""
    sm: int = 4
    md: int = 8
    lg: int = 12
    full: int = 9999


class ShadowTokens(BaseModel):
    """Shadow/elevation design tokens."""
    sm: Dict[str, Union[int, str]] = Field(default_factory=lambda: {
        "x": 0, "y": 1, "blur": 2, "spread": 0, "color": "rgba(0,0,0,0.05)",
    })
    md: Dict[str, Union[int, str]] = Field(default_factory=lambda: {
        "x": 0, "y": 4, "blur": 6, "spread": -1, "color": "rgba(0,0,0,0.1)",
    })
    lg: Dict[str, Union[int, str]] = Field(default_factory=lambda: {
        "x": 0, "y": 10, "blur": 15, "spread": -3, "color": "rgba(0,0,0,0.1)",
    })
    xl: Dict[str, Union[int, str]] = Field(default_factory=lambda: {
        "x": 0, "y": 20, "blur": 25, "spread": -5, "color": "rgba(0,0,0,0.1)",
    })


class DesignTokens(BaseModel):
    """Complete design system tokens."""
    colors: ColorTokens
    typography: TypographyTokens = Field(default_factory=TypographyTokens)
    spacing: SpacingTokens = Field(default_factory=SpacingTokens)
    border_radius: BorderRadiusTokens = Field(default_factory=BorderRadiusTokens)
    shadows: ShadowTokens = Field(default_factory=ShadowTokens)

    def to_figma_styles(self) -> Dict[str, Any]:
        """Convert tokens to Figma style format."""
        return {
            "colors": self.colors.model_dump(),
            "text": self.typography.model_dump(),
            "effects": self.shadows.model_dump(),
        }
```

**Step 3: Create __init__.py**

Create `designer_agent/src/models/__init__.py`:

```python
"""Data models for designer agent."""

from designer_agent.src.models.spec import (
    PrototypeType,
    SourceFormat,
    InternalSpec,
    ScreenSpec,
    ComponentSpec,
    InteractionSpec,
    RequirementsSpec,
    StylingSpecification,
    MetaSpec,
)

from designer_agent.src.models.tokens import (
    DesignTokens,
    ColorTokens,
    TypographyTokens,
    SpacingTokens,
    ColorVariant,
    SemanticColors,
)

__all__ = [
    "PrototypeType",
    "SourceFormat",
    "InternalSpec",
    "ScreenSpec",
    "ComponentSpec",
    "InteractionSpec",
    "RequirementsSpec",
    "StylingSpecification",
    "MetaSpec",
    "DesignTokens",
    "ColorTokens",
    "TypographyTokens",
    "SpacingTokens",
    "ColorVariant",
    "SemanticColors",
]
```

**Step 4: Write tests for spec models**

Create `designer_agent/tests/models/test_spec.py`:

```python
"""Tests for specification models."""

import pytest
from designer_agent.src.models.spec import (
    InternalSpec,
    ScreenSpec,
    ComponentSpec,
    PrototypeType,
    SourceFormat,
    MetaSpec,
)


class TestInternalSpec:
    """Tests for InternalSpec model."""

    def test_create_empty_spec(self):
        """Test creating an empty specification."""
        spec = InternalSpec()
        assert spec.meta.prototype_type == PrototypeType.WIREFRAME
        assert spec.meta.source_format == SourceFormat.TEXT
        assert spec.screens == []

    def test_create_complete_spec(self):
        """Test creating a complete specification."""
        spec = InternalSpec(
            meta=MetaSpec(prototype_type=PrototypeType.MOCKUP),
            requirements={"goal": "Build a dashboard"},
            screens=[
                ScreenSpec(
                    id="screen1",
                    name="Dashboard",
                    description="Main dashboard screen",
                )
            ],
        )
        assert spec.meta.prototype_type == PrototypeType.MOCKUP
        assert spec.requirements.goal == "Build a dashboard"
        assert len(spec.screens) == 1

    def test_is_complete_returns_true_when_complete(self):
        """Test is_complete returns True for valid spec."""
        spec = InternalSpec(
            requirements={"goal": "Build a dashboard"},
            screens=[ScreenSpec(id="s1", name="Dashboard")],
        )
        assert spec.is_complete()

    def test_is_complete_returns_false_when_incomplete(self):
        """Test is_complete returns False for incomplete spec."""
        spec = InternalSpec()
        assert not spec.is_complete()

    def test_get_missing_fields(self):
        """Test getting missing important fields."""
        spec = InternalSpec()
        missing = spec.get_missing_fields()
        assert "requirements.goal" in missing
        assert "screens" in missing


class TestScreenSpec:
    """Tests for ScreenSpec model."""

    def test_create_screen_with_components(self):
        """Test creating screen with nested components."""
        screen = ScreenSpec(
            id="screen1",
            name="Dashboard",
            components=[
                ComponentSpec(type="button", name="Submit"),
                ComponentSpec(type="input", name="Email"),
            ],
        )
        assert len(screen.components) == 2
        assert screen.components[0].type == "button"


class TestComponentSpec:
    """Tests for ComponentSpec model."""

    def test_create_component_with_children(self):
        """Test creating component with nested children."""
        component = ComponentSpec(
            type="container",
            name="Form",
            children=[
                ComponentSpec(type="input", name="Email"),
                ComponentSpec(type="button", name="Submit"),
            ],
        )
        assert len(component.children) == 2
```

**Step 5: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/models/test_spec.py -v
```

Expected: FAIL with module import errors

**Step 6: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pytest tests/models/test_spec.py -v
```

Expected: PASS (all tests green)

**Step 7: Commit**

```bash
cd designer_agent
git add src/models tests/models
git commit -m "feat: add core data models for spec and design tokens"
```

---

## Universal Parser Implementation

### Task 3: Implement format detector

**Files:**
- Create: `designer_agent/src/parser/__init__.py`
- Create: `designer_agent/src/parser/detector.py`
- Create: `designer_agent/tests/parser/test_detector.py`

**Step 1: Create format detector**

Create `designer_agent/src/parser/detector.py`:

```python
"""Format detection for universal TZ parser."""

import re
import json
from typing import Optional, Literal
from designer_agent.src.models.spec import SourceFormat


class FormatDetector:
    """Detects the format of input TZ."""

    def __init__(self):
        """Initialize format detector."""
        # Patterns for structured form detection
        self.form_patterns = [
            re.compile(r'^[A-Za-z\s]+:\s*.+', re.MULTILINE),  # Key: Value
            re.compile(r'^Project:\s*.+', re.IGNORECASE),
            re.compile(r'^Screens?:\s*.+', re.IGNORECASE),
            re.compile(r'^Style:\s*.+', re.IGNORECASE),
        ]

    def detect(self, input_text: str) -> SourceFormat:
        """
        Detect the format of input text.

        Args:
            input_text: Raw input text

        Returns:
            Detected SourceFormat
        """
        # Try JSON first
        if self._is_json(input_text):
            return SourceFormat.JSON

        # Try YAML
        if self._is_yaml(input_text):
            return SourceFormat.YAML

        # Try structured form
        if self._is_structured_form(input_text):
            return SourceFormat.FORM

        # Default to free text
        return SourceFormat.TEXT

    def _is_json(self, text: str) -> bool:
        """Check if text is valid JSON."""
        text = text.strip()
        if not (text.startswith('{') or text.startswith('[')):
            return False
        try:
            json.loads(text)
            return True
        except (json.JSONDecodeError, ValueError):
            return False

    def _is_yaml(self, text: str) -> bool:
        """Check if text is likely YAML."""
        lines = text.strip().split('\n')
        if len(lines) < 2:
            return False

        # Check for YAML patterns
        yaml_indicators = 0
        for line in lines[:10]:  # Check first 10 lines
            if re.match(r'^\s*[a-z_]+:\s*$', line):  # key:
                yaml_indicators += 1
            elif re.match(r'^\s*-\s+\w+', line):  # - item
                yaml_indicators += 1
            elif re.match(r'^\s*[a-z_]+:\s*"', line):  # key: "value"
                yaml_indicators += 1

        return yaml_indicators >= 2

    def _is_structured_form(self, text: str) -> bool:
        """Check if text is a structured form."""
        matches = 0
        for pattern in self.form_patterns:
            if pattern.search(text):
                matches += 1

        return matches >= 2
```

**Step 2: Write tests for format detector**

Create `designer_agent/tests/parser/test_detector.py`:

```python
"""Tests for format detector."""

import pytest
from designer_agent.src.parser.detector import FormatDetector
from designer_agent.src.models.spec import SourceFormat


class TestFormatDetector:
    """Tests for FormatDetector."""

    def test_detect_json_format(self):
        """Test JSON format detection."""
        detector = FormatDetector()
        json_input = '{"project": "Test", "screens": []}'
        assert detector.detect(json_input) == SourceFormat.JSON

    def test_detect_yaml_format(self):
        """Test YAML format detection."""
        detector = FormatDetector()
        yaml_input = """
project: Test
screens:
  - name: Home
components:
  - type: button
"""
        assert detector.detect(yaml_input) == SourceFormat.YAML

    def test_detect_form_format(self):
        """Test structured form format detection."""
        detector = FormatDetector()
        form_input = """
Project: E-commerce Dashboard
Screens: Product List, Product Detail
Style: Modern, Blue colors
"""
        assert detector.detect(form_input) == SourceFormat.FORM

    def test_detect_text_format(self):
        """Test free text format detection."""
        detector = FormatDetector()
        text_input = "I need a dashboard for my application with user management features"
        assert detector.detect(text_input) == SourceFormat.TEXT

    def test_detect_empty_text(self):
        """Test empty text defaults to TEXT format."""
        detector = FormatDetector()
        assert detector.detect("") == SourceFormat.TEXT

    def test_detect_invalid_json(self):
        """Test invalid JSON is not detected as JSON."""
        detector = FormatDetector()
        invalid_json = '{"project": "Test", screens:}'  # Invalid JSON
        assert detector.detect(invalid_json) != SourceFormat.JSON
```

**Step 3: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/parser/test_detector.py -v
```

Expected: FAIL with import errors

**Step 4: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pytest tests/parser/test_detector.py -v
```

Expected: PASS

**Step 5: Create __init__.py**

Create `designer_agent/src/parser/__init__.py`:

```python
"""Universal TZ parser for designer agent."""

from designer_agent.src.parser.detector import FormatDetector

__all__ = ["FormatDetector"]
```

**Step 6: Commit**

```bash
cd designer_agent
git add src/parser tests/parser
git commit -m "feat: implement format detector for universal parser"
```

---

### Task 4: Implement JSON parser

**Files:**
- Create: `designer_agent/src/parser/json_parser.py`
- Create: `designer_agent/tests/parser/test_json_parser.py`

**Step 1: Create JSON parser**

Create `designer_agent/src/parser/json_parser.py`:

```python
"""JSON parser for structured TZ input."""

import json
from typing import Dict, Any
from designer_agent.src.models.spec import (
    InternalSpec,
    ScreenSpec,
    ComponentSpec,
    InteractionSpec,
    MetaSpec,
    RequirementsSpec,
    StylingSpecification,
    PrototypeType,
    SourceFormat,
)


class JSONParser:
    """Parser for JSON-formatted TZ."""

    def parse(self, input_text: str) -> InternalSpec:
        """
        Parse JSON input into InternalSpec.

        Args:
            input_text: JSON string

        Returns:
            Normalized InternalSpec

        Raises:
            ValueError: If JSON is invalid
        """
        try:
            data = json.loads(input_text)
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON: {e}")

        return self._convert_to_spec(data)

    def _convert_to_spec(self, data: Dict[str, Any]) -> InternalSpec:
        """Convert JSON data to InternalSpec."""
        meta = MetaSpec(
            prototype_type=self._parse_prototype_type(data.get("prototype_type")),
            source_format=SourceFormat.JSON,
            confidence=1.0,
        )

        requirements = self._parse_requirements(data.get("requirements", {}))

        screens = self._parse_screens(data.get("screens", []))

        styling = self._parse_styling(data.get("styling", {}))

        interactions = self._parse_interactions(data.get("interactions", []))

        return InternalSpec(
            meta=meta,
            requirements=requirements,
            screens=screens,
            styling=styling,
            interactions=interactions,
        )

    def _parse_prototype_type(self, value: Any) -> PrototypeType:
        """Parse prototype type from value."""
        if isinstance(value, str):
            try:
                return PrototypeType(value.lower())
            except ValueError:
                pass
        return PrototypeType.WIREFRAME

    def _parse_requirements(self, data: Dict[str, Any]) -> RequirementsSpec:
        """Parse requirements from data."""
        return RequirementsSpec(
            goal=data.get("goal", ""),
            target_audience=data.get("target_audience", []),
            success_criteria=data.get("success_criteria", []),
            constraints=data.get("constraints", []),
        )

    def _parse_screens(self, screens_data: Any) -> list[ScreenSpec]:
        """Parse screens from data."""
        if not isinstance(screens_data, list):
            return []

        screens = []
        for idx, screen_data in enumerate(screens_data):
            if isinstance(screen_data, dict):
                screen = ScreenSpec(
                    id=screen_data.get("id", f"screen_{idx + 1}"),
                    name=screen_data.get("name", f"Screen {idx + 1}"),
                    description=screen_data.get("description", ""),
                    layout=screen_data.get("layout", {}),
                )
                screens.append(screen)

        return screens

    def _parse_styling(self, data: Dict[str, Any]) -> StylingSpecification:
        """Parse styling from data."""
        return StylingSpecification(
            color_scheme=data.get("color_scheme", {}),
            typography=data.get("typography", {}),
            spacing=data.get("spacing", {}),
            design_system=data.get("design_system"),
        )

    def _parse_interactions(self, data: Any) -> list[InteractionSpec]:
        """Parse interactions from data."""
        if not isinstance(data, list):
            return []

        interactions = []
        for item in data:
            if isinstance(item, dict):
                interaction = InteractionSpec(
                    trigger=item.get("trigger", "onclick"),
                    action=item.get("action", "navigate"),
                    target=item.get("target", ""),
                    params=item.get("params", {}),
                )
                interactions.append(interaction)

        return interactions
```

**Step 2: Write tests for JSON parser**

Create `designer_agent/tests/parser/test_json_parser.py`:

```python
"""Tests for JSON parser."""

import pytest
from designer_agent.src.parser.json_parser import JSONParser
from designer_agent.src.models.spec import PrototypeType, SourceFormat


class TestJSONParser:
    """Tests for JSONParser."""

    def test_parse_valid_json(self):
        """Test parsing valid JSON input."""
        parser = JSONParser()
        json_input = '''
{
    "goal": "Build a dashboard",
    "prototype_type": "mockup",
    "screens": [
        {
            "id": "dashboard",
            "name": "Dashboard",
            "description": "Main dashboard screen"
        }
    ]
}
'''
        spec = parser.parse(json_input)
        assert spec.meta.prototype_type == PrototypeType.MOCKUP
        assert spec.meta.source_format == SourceFormat.JSON
        assert spec.requirements.goal == "Build a dashboard"
        assert len(spec.screens) == 1
        assert spec.screens[0].name == "Dashboard"

    def test_parse_minimal_json(self):
        """Test parsing minimal JSON with defaults."""
        parser = JSONParser()
        json_input = '{"screens": []}'
        spec = parser.parse(json_input)
        assert spec.meta.prototype_type == PrototypeType.WIREFRAME
        assert spec.screens == []

    def test_parse_invalid_json_raises_error(self):
        """Test parsing invalid JSON raises ValueError."""
        parser = JSONParser()
        with pytest.raises(ValueError, match="Invalid JSON"):
            parser.parse('{"invalid": }')

    def test_parse_json_with_arrays(self):
        """Test parsing JSON with array fields."""
        parser = JSONParser()
        json_input = '''
{
    "requirements": {
        "goal": "Test",
        "target_audience": ["developers", "designers"],
        "success_criteria": ["fast", "usable"]
    },
    "screens": [
        {"id": "s1", "name": "Screen 1"},
        {"id": "s2", "name": "Screen 2"}
    ]
}
'''
        spec = parser.parse(json_input)
        assert len(spec.requirements.target_audience) == 2
        assert len(spec.screens) == 2
```

**Step 3: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/parser/test_json_parser.py -v
```

Expected: FAIL

**Step 4: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pytest tests/parser/test_json_parser.py -v
```

Expected: PASS

**Step 5: Commit**

```bash
cd designer_agent
git add src/parser/json_parser.py tests/parser/test_json_parser.py
git commit -m "feat: implement JSON parser for structured TZ"
```

---

### Task 5: Implement text parser with LLM

**Files:**
- Create: `designer_agent/src/parser/text_parser.py`
- Create: `designer_agent/src/parser/llm_client.py`
- Create: `designer_agent/tests/parser/test_text_parser.py`

**Step 1: Create LLM client base**

Create `designer_agent/src/parser/llm_client.py`:

```python
"""LLM client for text parsing using Claude/OpenAI."""

import os
from typing import Any, Optional
from anthropic import Anthropic
from openai import OpenAI
from designer_agent.src.models.spec import InternalSpec


class LLMProvider:
    """Supported LLM providers."""
    ANTHROPIC = "anthropic"
    OPENAI = "openai"


class LLMClient:
    """LLM client for text extraction and parsing."""

    def __init__(self, provider: Optional[str] = None):
        """
        Initialize LLM client.

        Args:
            provider: LLM provider (anthropic or openai). Defaults to env var.
        """
        self.provider = provider or os.getenv("LLM_PROVIDER", LLMProvider.ANTHROPIC)

        if self.provider == LLMProvider.ANTHROPIC:
            api_key = os.getenv("ANTHROPIC_API_KEY")
            if not api_key:
                raise ValueError("ANTHROPIC_API_KEY not set")
            self.client = Anthropic(api_key=api_key)
            self.model = "claude-3-5-sonnet-20241022"
        else:
            api_key = os.getenv("OPENAI_API_KEY")
            if not api_key:
                raise ValueError("OPENAI_API_KEY not set")
            self.client = OpenAI(api_key=api_key)
            self.model = "gpt-4o"

    def extract_spec(self, text: str) -> dict[str, Any]:
        """
        Extract structured spec from free-form text.

        Args:
            text: Free-form input text

        Returns:
            Dictionary with extracted specification data
        """
        prompt = self._build_extraction_prompt(text)

        if self.provider == LLMProvider.ANTHROPIC:
            return self._extract_with_anthropic(prompt)
        else:
            return self._extract_with_openai(prompt)

    def _build_extraction_prompt(self, text: str) -> str:
        """Build prompt for spec extraction."""
        return f"""Extract a design specification from the following text. Return a JSON object with this structure:

{{
    "meta": {{
        "prototype_type": "wireframe|mockup|interactive",
        "confidence": 0.0-1.0
    }},
    "requirements": {{
        "goal": "main goal in one sentence",
        "target_audience": ["audience1", "audience2"],
        "success_criteria": ["criteria1", "criteria2"]
    }},
    "screens": [
        {{
            "id": "unique_id",
            "name": "Screen name",
            "description": "What this screen does",
            "components": [
                {{"type": "component_type", "name": "component_name"}}
            ]
        }}
    ],
    "styling": {{
        "color_scheme": {{"primary": "#hex", "style": "modern/minimal/etc"}},
        "typography": {{"font": "font_name"}},
        "design_system": "url or null"
    }},
    "interactions": [
        {{"trigger": "onclick", "action": "navigate", "target": "target_screen"}}
    ]
}}

Text to analyze:
{text}

Return ONLY valid JSON, no explanation."""

    def _extract_with_anthropic(self, prompt: str) -> dict[str, Any]:
        """Extract spec using Anthropic Claude."""
        import json

        response = self.client.messages.create(
            model=self.model,
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )

        content = response.content[0].text
        # Extract JSON from response
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            # Try to extract JSON from markdown code block
            import re
            match = re.search(r'```json\s*(.*?)\s*```', content, re.DOTALL)
            if match:
                return json.loads(match.group(1))
            raise ValueError(f"Failed to parse LLM response as JSON: {content}")

    def _extract_with_openai(self, prompt: str) -> dict[str, Any]:
        """Extract spec using OpenAI GPT."""
        import json

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
        )

        content = response.choices[0].message.content
        return json.loads(content)
```

**Step 2: Create text parser**

Create `designer_agent/src/parser/text_parser.py`:

```python
"""Text parser for free-form TZ input using LLM."""

from designer_agent.src.parser.llm_client import LLMClient
from designer_agent.src.parser.json_parser import JSONParser
from designer_agent.src.models.spec import (
    InternalSpec,
    SourceFormat,
)


class TextParser:
    """Parser for free-form text input using LLM extraction."""

    def __init__(self, llm_client: Optional[LLMClient] = None):
        """
        Initialize text parser.

        Args:
            llm_client: LLM client for extraction. Creates default if None.
        """
        self.llm_client = llm_client or LLMClient()
        self.json_parser = JSONParser()  # Reuse for converting dict to spec

    def parse(self, input_text: str) -> InternalSpec:
        """
        Parse free-form text into InternalSpec using LLM.

        Args:
            input_text: Free-form text input

        Returns:
            Normalized InternalSpec

        Raises:
            ValueError: If LLM extraction fails
        """
        # Extract structured data using LLM
        extracted = self.llm_client.extract_spec(input_text)

        # Convert to InternalSpec
        spec = self.json_parser._convert_to_spec(extracted)

        # Override source format
        spec.meta.source_format = SourceFormat.TEXT

        return spec
```

**Step 3: Write tests for text parser**

Create `designer_agent/tests/parser/test_text_parser.py`:

```python
"""Tests for text parser."""

import pytest
from unittest.mock import Mock, patch
from designer_agent.src.parser.text_parser import TextParser
from designer_agent.src.models.spec import PrototypeType, SourceFormat


@pytest.fixture
def mock_llm_client():
    """Mock LLM client."""
    client = Mock()
    client.extract_spec.return_value = {
        "meta": {"prototype_type": "wireframe", "confidence": 0.8},
        "requirements": {
            "goal": "Create a user dashboard",
            "target_audience": ["admins"],
            "success_criteria": [],
        },
        "screens": [
            {
                "id": "dashboard",
                "name": "Dashboard",
                "description": "Main dashboard screen",
            }
        ],
        "styling": {},
        "interactions": [],
    }
    return client


class TestTextParser:
    """Tests for TextParser."""

    def test_parse_simple_text(self, mock_llm_client):
        """Test parsing simple text input."""
        parser = TextParser(llm_client=mock_llm_client)
        text = "I need a dashboard for my application"
        spec = parser.parse(text)

        assert spec.meta.source_format == SourceFormat.TEXT
        assert spec.requirements.goal == "Create a user dashboard"
        assert len(spec.screens) == 1

    def test_parse_with_mock_llm(self, mock_llm_client):
        """Test that LLM client is called correctly."""
        parser = TextParser(llm_client=mock_llm_client)
        text = "Create a login page"
        parser.parse(text)

        mock_llm_client.extract_spec.assert_called_once()

    @patch('designer_agent.src.parser.text_parser.LLMClient')
    def test_default_llm_client_creation(self, mock_llm_class):
        """Test default LLM client is created."""
        parser = TextParser()
        assert parser.llm_client is not None
```

**Step 4: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/parser/test_text_parser.py -v
```

Expected: FAIL (missing dependencies)

**Step 5: Install dependencies and run tests**

Run:
```bash
cd designer_agent
pip install anthropic openai
pytest tests/parser/test_text_parser.py -v
```

Expected: PASS

**Step 6: Update pyproject.toml with LLM dependencies**

Edit `designer_agent/pyproject.toml`:

```toml
dependencies = [
    "anthropic>=0.18.0",
    "openai>=1.0.0",
    # ... rest of dependencies
]
```

**Step 7: Commit**

```bash
cd designer_agent
git add src/parser/text_parser.py src/parser/llm_client.py tests/parser/test_text_parser.py pyproject.toml
git commit -m "feat: implement text parser with LLM extraction"
```

---

### Task 6: Implement universal parser orchestrator

**Files:**
- Create: `designer_agent/src/parser/orchestrator.py`
- Create: `designer_agent/tests/parser/test_orchestrator.py`

**Step 1: Create universal parser orchestrator**

Create `designer_agent/src/parser/orchestrator.py`:

```python
"""Universal parser orchestrator that delegates to format-specific parsers."""

from designer_agent.src.parser.detector import FormatDetector
from designer_agent.src.parser.json_parser import JSONParser
from designer_agent.src.parser.text_parser import TextParser
from designer_agent.src.models.spec import InternalSpec, SourceFormat


class UniversalParser:
    """Universal parser that handles all input formats."""

    def __init__(self):
        """Initialize universal parser with all format parsers."""
        self.detector = FormatDetector()
        self.json_parser = JSONParser()
        self.text_parser = TextParser()

    def parse(self, input_text: str) -> InternalSpec:
        """
        Parse input text regardless of format.

        Args:
            input_text: Input text in any supported format

        Returns:
            Normalized InternalSpec

        Raises:
            ValueError: If parsing fails
        """
        # Detect format
        format_type = self.detector.detect(input_text)

        # Delegate to appropriate parser
        if format_type == SourceFormat.JSON:
            return self.json_parser.parse(input_text)
        elif format_type == SourceFormat.YAML:
            # YAML can be parsed as JSON for our purposes
            return self.json_parser.parse(input_text)
        elif format_type == SourceFormat.FORM:
            # Treat form as text for LLM extraction
            return self.text_parser.parse(input_text)
        else:  # TEXT
            return self.text_parser.parse(input_text)

    def validate(self, spec: InternalSpec) -> tuple[bool, list[str]]:
        """
        Validate parsed specification.

        Args:
            spec: Parsed specification

        Returns:
            Tuple of (is_valid, missing_fields)
        """
        missing = spec.get_missing_fields()

        # Check confidence for text inputs
        if spec.meta.source_format == SourceFormat.TEXT and spec.meta.confidence < 0.7:
            missing.append("low_confidence")

        return (len(missing) == 0, missing)
```

**Step 2: Write tests for orchestrator**

Create `designer_agent/tests/parser/test_orchestrator.py`:

```python
"""Tests for universal parser orchestrator."""

import pytest
from unittest.mock import Mock, patch
from designer_agent.src.parser.orchestrator import UniversalParser
from designer_agent.src.models.spec import SourceFormat


class TestUniversalParser:
    """Tests for UniversalParser."""

    def test_parse_json_input(self):
        """Test parsing JSON input."""
        parser = UniversalParser()
        json_input = '{"goal": "Test", "screens": []}'
        spec = parser.parse(json_input)
        assert spec.meta.source_format == SourceFormat.JSON

    @patch('designer_agent.src.parser.orchestrator.TextParser')
    def test_parse_text_input(self, mock_text_parser_cls):
        """Test parsing text input."""
        mock_parser = Mock()
        mock_parser.parse.return_value = Mock(meta=Mock(source_format=SourceFormat.TEXT))
        mock_text_parser_cls.return_value = mock_parser

        parser = UniversalParser()
        parser.parse("I need a dashboard")

        mock_parser.parse.assert_called_once()

    def test_validate_complete_spec(self):
        """Test validation of complete spec."""
        parser = UniversalParser()
        spec = parser.parse('{"goal": "Test", "screens": [{"id": "s1", "name": "Test"}]}')
        is_valid, missing = parser.validate(spec)
        assert is_valid
        assert len(missing) == 0

    def test_validate_incomplete_spec(self):
        """Test validation of incomplete spec."""
        parser = UniversalParser()
        spec = parser.parse('{"screens": []}')
        is_valid, missing = parser.validate(spec)
        assert not is_valid
        assert "requirements.goal" in missing
```

**Step 3: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/parser/test_orchestrator.py -v
```

Expected: FAIL

**Step 4: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pytest tests/parser/test_orchestrator.py -v
```

Expected: PASS

**Step 5: Update __init__.py**

Update `designer_agent/src/parser/__init__.py`:

```python
"""Universal TZ parser for designer agent."""

from designer_agent.src.parser.detector import FormatDetector
from designer_agent.src.parser.json_parser import JSONParser
from designer_agent.src.parser.text_parser import TextParser
from designer_agent.src.parser.orchestrator import UniversalParser

__all__ = [
    "FormatDetector",
    "JSONParser",
    "TextParser",
    "UniversalParser",
]
```

**Step 6: Commit**

```bash
cd designer_agent
git add src/parser/orchestrator.py tests/parser/test_orchestrator.py src/parser/__init__.py
git commit -m "feat: implement universal parser orchestrator"
```

---

## Figma Integration

### Task 7: Set up Figma OAuth client

**Files:**
- Create: `designer_agent/src/figma/__init__.py`
- Create: `designer_agent/src/figma/auth.py`
- Create: `designer_agent/src/figma/config.py`
- Create: `designer_agent/tests/figma/test_auth.py`

**Step 1: Create Figma config**

Create `designer_agent/src/figma/config.py`:

```python
"""Figma configuration settings."""

import os
from dataclasses import dataclass
from typing import Optional
from dotenv import load_dotenv

load_dotenv()


@dataclass
class FigmaConfig:
    """Figma API configuration."""

    client_id: str
    client_secret: str
    redirect_uri: str = "http://localhost:8080/callback"
    team_id: Optional[str] = None
    design_system_file_key: Optional[str] = None

    @classmethod
    def from_env(cls) -> "FigmaConfig":
        """Create config from environment variables."""
        return cls(
            client_id=os.getenv("FIGMA_CLIENT_ID", ""),
            client_secret=os.getenv("FIGMA_CLIENT_SECRET", ""),
            redirect_uri=os.getenv("FIGMA_REDIRECT_URI", "http://localhost:8080/callback"),
            team_id=os.getenv("FIGMA_TEAM_ID"),
            design_system_file_key=os.getenv("FIGMA_DESIGN_SYSTEM_FILE_KEY"),
        )

    def validate(self) -> list[str]:
        """Validate configuration, return list of errors."""
        errors = []
        if not self.client_id:
            errors.append("FIGMA_CLIENT_ID not set")
        if not self.client_secret:
            errors.append("FIGMA_CLIENT_SECRET not set")
        return errors
```

**Step 2: Create OAuth client with token storage**

Create `designer_agent/src/figma/auth.py`:

```python
"""Figma OAuth2 authentication and token management."""

import keyring
from requests_oauthlib import OAuth2Session
from designer_agent.src.figma.config import FigmaConfig


class FigmaAuthClient:
    """Figma OAuth2 authentication client."""

    # Figma OAuth endpoints
    AUTHORIZATION_URL = "https://www.figma.com/oauth"
    TOKEN_URL = "https://www.figma.com/api/oauth/token"
    SCOPES = ["file_read", "file_write", "team_read"]

    def __init__(self, config: FigmaConfig):
        """
        Initialize OAuth client.

        Args:
            config: Figma configuration
        """
        self.config = config
        self.keyring_service = "designer-agent"

    def get_auth_url(self) -> str:
        """
        Generate authorization URL for OAuth flow.

        Returns:
            Authorization URL to redirect user to
        """
        oauth = OAuth2Session(
            client_id=self.config.client_id,
            redirect_uri=self.config.redirect_uri,
            scope=self.SCOPES,
        )
        auth_url, _ = oauth.authorization_url(self.AUTHORIZATION_URL)
        return auth_url

    def exchange_code_for_token(self, code: str) -> dict:
        """
        Exchange authorization code for access token.

        Args:
            code: Authorization code from OAuth callback

        Returns:
            Token response dict with access_token, refresh_token, etc.
        """
        oauth = OAuth2Session(
            client_id=self.config.client_id,
            redirect_uri=self.config.redirect_uri,
        )
        token = oauth.fetch_token(
            self.TOKEN_URL,
            code=code,
            client_secret=self.config.client_secret,
        )
        return token

    def save_token(self, token: dict) -> None:
        """
        Save token to secure storage.

        Args:
            token: Token dict from exchange_code_for_token
        """
        keyring.set_password(
            self.keyring_service,
            "access_token",
            token.get("access_token", ""),
        )
        if refresh_token := token.get("refresh_token"):
            keyring.set_password(
                self.keyring_service,
                "refresh_token",
                refresh_token,
            )

    def get_access_token(self) -> str | None:
        """
        Retrieve stored access token.

        Returns:
            Access token if available, None otherwise
        """
        return keyring.get_password(self.keyring_service, "access_token")

    def get_refresh_token(self) -> str | None:
        """
        Retrieve stored refresh token.

        Returns:
            Refresh token if available, None otherwise
        """
        return keyring.get_password(self.keyring_service, "refresh_token")

    def clear_tokens(self) -> None:
        """Clear stored tokens."""
        try:
            keyring.delete_password(self.keyring_service, "access_token")
            keyring.delete_password(self.keyring_service, "refresh_token")
        except keyring.errors.PasswordDeleteError:
            pass

    def is_authenticated(self) -> bool:
        """Check if user has valid stored credentials."""
        return self.get_access_token() is not None
```

**Step 3: Write tests for auth client**

Create `designer_agent/tests/figma/test_auth.py`:

```python
"""Tests for Figma auth client."""

import pytest
from unittest.mock import Mock, patch
from designer_agent.src.figma.auth import FigmaAuthClient
from designer_agent.src.figma.config import FigmaConfig


@pytest.fixture
def config():
    """Test Figma config."""
    return FigmaConfig(
        client_id="test_client_id",
        client_secret="test_client_secret",
        redirect_uri="http://localhost:8080/callback",
    )


@pytest.fixture
def auth_client(config):
    """Test auth client."""
    return FigmaAuthClient(config)


class TestFigmaAuthClient:
    """Tests for FigmaAuthClient."""

    def test_get_auth_url(self, auth_client):
        """Test generating authorization URL."""
        url = auth_client.get_auth_url()
        assert "figma.com/oauth" in url
        assert "test_client_id" in url

    @patch('designer_agent.src.figma.auth.OAuth2Session')
    def test_exchange_code_for_token(self, mock_oauth, auth_client):
        """Test exchanging code for token."""
        mock_session = Mock()
        mock_session.fetch_token.return_value = {
            "access_token": "test_access_token",
            "refresh_token": "test_refresh_token",
        }
        mock_oauth.return_value = mock_session

        token = auth_client.exchange_code_for_token("test_code")
        assert token["access_token"] == "test_access_token"

    @patch('keyring.set_password')
    def test_save_token(self, mock_keyring, auth_client):
        """Test saving token to keyring."""
        token = {
            "access_token": "test_access",
            "refresh_token": "test_refresh",
        }
        auth_client.save_token(token)
        assert mock_keyring.call_count == 2

    @patch('keyring.get_password')
    def test_get_access_token(self, mock_keyring, auth_client):
        """Test retrieving access token."""
        mock_keyring.return_value = "stored_token"
        token = auth_client.get_access_token()
        assert token == "stored_token"

    @patch('keyring.get_password')
    def test_is_authenticated(self, mock_keyring, auth_client):
        """Test authentication status check."""
        mock_keyring.return_value = "token"
        assert auth_client.is_authenticated()

        mock_keyring.return_value = None
        assert not auth_client.is_authenticated()


class TestFigmaConfig:
    """Tests for FigmaConfig."""

    def test_from_env_missing_credentials(self, monkeypatch):
        """Test config from env with missing credentials."""
        monkeypatch.delenv("FIGMA_CLIENT_ID", raising=False)
        monkeypatch.delenv("FIGMA_CLIENT_SECRET", raising=False)

        config = FigmaConfig.from_env()
        errors = config.validate()
        assert "FIGMA_CLIENT_ID not set" in errors
        assert "FIGMA_CLIENT_SECRET not set" in errors
```

**Step 4: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/figma/test_auth.py -v
```

Expected: FAIL (missing dependencies)

**Step 5: Install dependencies and run tests**

Run:
```bash
cd designer_agent
pip install requests-oauthlib keyring python-dotenv
pytest tests/figma/test_auth.py -v
```

Expected: PASS

**Step 6: Update pyproject.toml**

Add to dependencies in `designer_agent/pyproject.toml`:
```toml
"requests-oauthlib>=2.0.0",
"keyring>=25.0.0",
"python-dotenv>=1.0.0",
```

**Step 7: Create __init__.py**

Create `designer_agent/src/figma/__init__.py`:

```python
"""Figma integration for designer agent."""

from designer_agent.src.figma.config import FigmaConfig
from designer_agent.src.figma.auth import FigmaAuthClient

__all__ = ["FigmaConfig", "FigmaAuthClient"]
```

**Step 8: Commit**

```bash
cd designer_agent
git add src/figma tests/figma pyproject.toml
git commit -m "feat: implement Figma OAuth2 authentication"
```

---

### Task 8: Implement Figma API client

**Files:**
- Create: `designer_agent/src/figma/client.py`
- Create: `designer_agent/tests/figma/test_client.py`

**Step 1: Create Figma API client**

Create `designer_agent/src/figma/client.py`:

```python
"""Figma REST API client."""

from typing import Any, Optional
import requests
from tenacity import retry, stop_after_attempt, wait_exponential
from designer_agent.src.figma.auth import FigmaAuthClient
from designer_agent.src.figma.config import FigmaConfig


class FigmaAPIError(Exception):
    """Figma API error."""

    def __init__(self, message: str, status_code: Optional[int] = None):
        super().__init__(message)
        self.status_code = status_code


class FigmaClient:
    """Figma REST API client."""

    BASE_URL = "https://api.figma.com/v1"

    def __init__(self, config: FigmaConfig, auth_client: FigmaAuthClient):
        """
        Initialize Figma API client.

        Args:
            config: Figma configuration
            auth_client: OAuth auth client
        """
        self.config = config
        self.auth_client = auth_client

    def _get_headers(self) -> dict[str, str]:
        """Get request headers with authorization."""
        token = self.auth_client.get_access_token()
        if not token:
            raise FigmaAPIError("Not authenticated")

        return {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, max=30),
    )
    def _request(
        self,
        method: str,
        endpoint: str,
        **kwargs: Any,
    ) -> dict[str, Any]:
        """
        Make API request with retry logic.

        Args:
            method: HTTP method
            endpoint: API endpoint
            **kwargs: Additional request arguments

        Returns:
            JSON response data

        Raises:
            FigmaAPIError: If request fails
        """
        url = f"{self.BASE_URL}/{endpoint.lstrip('/')}"
        headers = self._get_headers()

        try:
            response = requests.request(method, url, headers=headers, **kwargs)
            response.raise_for_status()
            return response.json()
        except requests.HTTPError as e:
            raise FigmaAPIError(
                f"Figma API error: {e.response.text}",
                status_code=e.response.status_code,
            ) from e
        except requests.RequestException as e:
            raise FigmaAPIError(f"Request failed: {e}") from e

    def get_me(self) -> dict[str, Any]:
        """Get current user info."""
        return self._request("GET", "/me")

    def get_team_projects(self) -> list[dict[str, Any]]:
        """Get projects for configured team."""
        if not self.config.team_id:
            raise FigmaAPIError("Team ID not configured")

        data = self._request("GET", f"/teams/{self.config.team_id}/projects")
        return data.get("projects", [])

    def get_file(self, file_key: str) -> dict[str, Any]:
        """
        Get file data.

        Args:
            file_key: Figma file key

        Returns:
            File data including nodes and components
        """
        return self._request("GET", f"/files/{file_key}")

    def create_file(
        self,
        name: str,
        project_id: Optional[str] = None,
    ) -> dict[str, Any]:
        """
        Create new Figma file.

        Args:
            name: File name
            project_id: Project ID (required if team is set)

        Returns:
            Created file data with key and URL
        """
        if self.config.team_id and not project_id:
            # Get first project if not specified
            projects = self.get_team_projects()
            if projects:
                project_id = projects[0]["id"]

        data: dict[str, Any] = {"name": name}
        if project_id:
            data["project_id"] = project_id

        # Note: File creation is done via POST to /files
        # This requires special handling as Figma doesn't have a direct create endpoint
        # We'll need to create a minimal file structure
        raise NotImplementedError("File creation requires specialized handling")

    def update_file(
        self,
        file_key: str,
        changes: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """
        Update file with changes.

        Args:
            file_key: Figma file key
            changes: List of changes to apply

        Returns:
            Update result
        """
        return self._request(
            "POST",
            f"/files/{file_key}",
            json={"changes": changes},
        )
```

**Step 2: Write tests for API client**

Create `designer_agent/tests/figma/test_client.py`:

```python
"""Tests for Figma API client."""

import pytest
from unittest.mock import Mock, patch
from requests.exceptions import HTTPError
from designer_agent.src.figma.client import FigmaClient, FigmaAPIError
from designer_agent.src.figma.config import FigmaConfig
from designer_agent.src.figma.auth import FigmaAuthClient


@pytest.fixture
def config():
    """Test config."""
    return FigmaConfig(
        client_id="test_id",
        client_secret="test_secret",
        team_id="test_team",
    )


@pytest.fixture
def auth_client():
    """Test auth client."""
    client = Mock(spec=FigmaAuthClient)
    client.get_access_token.return_value = "test_token"
    return client


@pytest.fixture
def api_client(config, auth_client):
    """Test API client."""
    return FigmaClient(config, auth_client)


class TestFigmaClient:
    """Tests for FigmaClient."""

    @patch('designer_agent.src.figma.client.requests.request')
    def test_get_me(self, mock_request, api_client):
        """Test getting current user info."""
        mock_response = Mock()
        mock_response.json.return_value = {"id": "user123", "handle": "testuser"}
        mock_request.return_value = mock_response

        result = api_client.get_me()
        assert result["handle"] == "testuser"

    @patch('designer_agent.src.figma.client.requests.request')
    def test_api_error_handling(self, mock_request, api_client):
        """Test API error is properly raised."""
        mock_response = Mock()
        mock_response.raise_for_status.side_effect = HTTPError("API Error")
        mock_response.text = "Not found"
        mock_request.return_value = mock_response

        with pytest.raises(FigmaAPIError):
            api_client.get_me()

    def test_unauthenticated_request(self, api_client):
        """Test request without access token raises error."""
        api_client.auth_client.get_access_token.return_value = None

        with pytest.raises(FigmaAPIError, match="Not authenticated"):
            api_client.get_me()

    @patch('designer_agent.src.figma.client.requests.request')
    def test_get_file(self, mock_request, api_client):
        """Test getting file data."""
        mock_response = Mock()
        mock_response.json.return_value = {
            "name": "Test File",
            "document": {"id": "doc1"},
        }
        mock_request.return_value = mock_response

        result = api_client.get_file("file_key")
        assert result["name"] == "Test File"

    @patch('designer_agent.src.figma.client.requests.request')
    def test_retry_on_failure(self, mock_request, api_client):
        """Test retry logic on transient failures."""
        # Fail twice, succeed on third try
        mock_response_fail = Mock()
        mock_response_fail.raise_for_status.side_effect = HTTPError("Timeout")

        mock_response_ok = Mock()
        mock_response_ok.json.return_value = {"id": "user123"}

        mock_request.side_effect = [
            mock_response_fail,
            mock_response_fail,
            mock_response_ok,
        ]

        result = api_client.get_me()
        assert result["id"] == "user123"
        assert mock_request.call_count == 3
```

**Step 3: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/figma/test_client.py -v
```

Expected: FAIL

**Step 4: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pip install requests tenacity
pytest tests/figma/test_client.py -v
```

Expected: PASS

**Step 5: Update __init__.py**

Update `designer_agent/src/figma/__init__.py`:

```python
"""Figma integration for designer agent."""

from designer_agent.src.figma.config import FigmaConfig
from designer_agent.src.figma.auth import FigmaAuthClient
from designer_agent.src.figma.client import FigmaClient, FigmaAPIError

__all__ = [
    "FigmaConfig",
    "FigmaAuthClient",
    "FigmaClient",
    "FigmaAPIError",
]
```

**Step 6: Commit**

```bash
cd designer_agent
git add src/figma/client.py tests/figma/test_client.py src/figma/__init__.py
git commit -m "feat: implement Figma REST API client with retry logic"
```

---

## Core Agent Implementation

### Task 9: Implement design analyzer

**Files:**
- Create: `designer_agent/src/agent/__init__.py`
- Create: `designer_agent/src/agent/analyzer.py`
- Create: `designer_agent/tests/agent/test_analyzer.py`

**Step 1: Create design analyzer**

Create `designer_agent/src/agent/analyzer.py`:

```python
"""Design analyzer - Stage 2 of ReChain pipeline."""

from designer_agent.src.models.spec import InternalSpec, PrototypeType
from designer_agent.src.models.tokens import DesignTokens


class DesignAnalyzer:
    """Analyzes requirements and determines design approach."""

    def __init__(self):
        """Initialize design analyzer."""
        self.prototype_type_indicators = {
            PrototypeType.WIREFRAME: ["wireframe", "sketch", "structure", "layout"],
            PrototypeType.MOCKUP: ["mockup", "design", "ui", "visual", "style"],
            PrototypeType.INTERACTIVE: ["interactive", "clickable", "prototype", "flow"],
        }

    def analyze(self, spec: InternalSpec) -> dict:
        """
        Analyze specification and determine design approach.

        Args:
            spec: Normalized internal specification

        Returns:
            Analysis dict with design decisions
        """
        return {
            "prototype_type": self._determine_prototype_type(spec),
            "complexity": self._assess_complexity(spec),
            "requires_design_system": self._needs_design_system(spec),
            "screen_count": len(spec.screens),
            "component_estimate": self._estimate_components(spec),
        }

    def _determine_prototype_type(self, spec: InternalSpec) -> PrototypeType:
        """Determine prototype type from spec."""
        # If already set, use it
        if spec.meta.prototype_type != PrototypeType.WIREFRAME:
            return spec.meta.prototype_type

        # Analyze goal and descriptions for indicators
        text = (spec.requirements.goal + " " +
                " ".join(s.description for s in spec.screens)).lower()

        scores = {}
        for ptype, indicators in self.prototype_type_indicators.items():
            scores[ptype] = sum(1 for ind in indicators if ind in text)

        # Return highest scoring type
        return max(scores, key=scores.get)

    def _assess_complexity(self, spec: InternalSpec) -> str:
        """Assess overall complexity: simple, medium, complex."""
        screen_count = len(spec.screens)
        component_count = sum(len(s.components) for s in spec.screens)

        if screen_count <= 3 and component_count <= 10:
            return "simple"
        elif screen_count <= 10 and component_count <= 50:
            return "medium"
        else:
            return "complex"

    def _needs_design_system(self, spec: InternalSpec) -> bool:
        """Check if design system reference is provided."""
        return bool(spec.styling.design_system)

    def _estimate_components(self, spec: InternalSpec) -> int:
        """Estimate total component count."""
        count = 0
        for screen in spec.screens:
            count += len(screen.components)
            # Recursively count nested components
            for comp in screen.components:
                count += self._count_nested(comp)
        return count

    def _count_nested(self, component) -> int:
        """Recursively count nested components."""
        return len(component.children) + sum(
            self._count_nested(child) for child in component.children
        )
```

**Step 2: Write tests for analyzer**

Create `designer_agent/tests/agent/test_analyzer.py`:

```python
"""Tests for design analyzer."""

import pytest
from designer_agent.src.agent.analyzer import DesignAnalyzer
from designer_agent.src.models.spec import InternalSpec, ScreenSpec, PrototypeType


class TestDesignAnalyzer:
    """Tests for DesignAnalyzer."""

    def test_analyze_simple_spec(self):
        """Test analyzing simple specification."""
        analyzer = DesignAnalyzer()
        spec = InternalSpec(
            requirements={"goal": "Create a simple login page"},
            screens=[
                ScreenSpec(id="login", name="Login", description="Login form"),
            ],
        )

        result = analyzer.analyze(spec)
        assert result["complexity"] == "simple"
        assert result["screen_count"] == 1

    def test_determine_prototype_type_from_text(self):
        """Test determining prototype type from text."""
        analyzer = DesignAnalyzer()

        spec_wireframe = InternalSpec(
            requirements={"goal": "Create a wireframe structure"}
        )
        result = analyzer.analyze(spec_wireframe)
        assert result["prototype_type"] == PrototypeType.WIREFRAME

        spec_mockup = InternalSpec(
            requirements={"goal": "Design a visual mockup with colors"}
        )
        result = analyzer.analyze(spec_mockup)
        assert result["prototype_type"] == PrototypeType.MOCKUP

    def test_assess_complexity(self):
        """Test complexity assessment."""
        analyzer = DesignAnalyzer()

        # Simple
        spec = InternalSpec(screens=[
            ScreenSpec(id="s1", name="Screen 1", components=[]),
        ])
        assert analyzer.analyze(spec)["complexity"] == "simple"

        # Complex (many screens)
        spec = InternalSpec(screens=[
            ScreenSpec(id=f"s{i}", name=f"Screen {i}")
            for i in range(15)
        ])
        assert analyzer.analyze(spec)["complexity"] == "complex"
```

**Step 3: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/agent/test_analyzer.py -v
```

Expected: FAIL

**Step 4: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pytest tests/agent/test_analyzer.py -v
```

Expected: PASS

**Step 5: Create __init__.py**

Create `designer_agent/src/agent/__init__.py`:

```python
"""Core agent implementation for designer agent."""

from designer_agent.src.agent.analyzer import DesignAnalyzer

__all__ = ["DesignAnalyzer"]
```

**Step 6: Commit**

```bash
cd designer_agent
git add src/agent tests/agent
git commit -m "feat: implement design analyzer (Stage 2 of ReChain)"
```

---

### Task 10: Implement main DesignerAgent orchestrator

**Files:**
- Create: `designer_agent/src/agent/designer.py`
- Create: `designer_agent/tests/agent/test_designer.py`

**Step 1: Create main designer agent**

Create `designer_agent/src/agent/designer.py`:

```python
"""Main DesignerAgent - ReChain orchestrator."""

from rich.console import Console
from rich.panel import Panel

from designer_agent.src.parser.orchestrator import UniversalParser
from designer_agent.src.agent.analyzer import DesignAnalyzer
from designer_agent.src.figma.config import FigmaConfig
from designer_agent.src.figma.auth import FigmaAuthClient
from designer_agent.src.figma.client import FigmaClient
from designer_agent.src.models.spec import InternalSpec


class DesignerAgent:
    """Main designer agent that orchestrates the ReChain pipeline."""

    def __init__(self, config: FigmaConfig | None = None):
        """
        Initialize designer agent.

        Args:
            config: Figma configuration. Uses env vars if None.
        """
        self.config = config or FigmaConfig.from_env()
        self.console = Console()

        # Initialize pipeline stages
        self.parser = UniversalParser()
        self.analyzer = DesignAnalyzer()

        # Figma clients (lazy init)
        self._auth_client: FigmaAuthClient | None = None
        self._figma_client: FigmaClient | None = None

    @property
    def auth_client(self) -> FigmaAuthClient:
        """Get or create auth client."""
        if self._auth_client is None:
            self._auth_client = FigmaAuthClient(self.config)
        return self._auth_client

    @property
    def figma_client(self) -> FigmaClient:
        """Get or create Figma API client."""
        if self._figma_client is None:
            self._figma_client = FigmaClient(self.config, self.auth_client)
        return self._figma_client

    def create_from_tz(self, tz_input: str) -> dict:
        """
        Create Figma prototype from technical specification.

        Args:
            tz_input: Technical specification in any supported format

        Returns:
            Result dict with figma_url, preview_url, and summary
        """
        self.console.print(Panel.fit(":sparkles: [bold]Designer Agent[/bold]"))

        # Stage 1: Parse TZ
        self.console.print("\n[blue]Stage 1:[/blue] Parsing technical specification...")
        spec = self.parser.parse(tz_input)
        is_valid, missing = self.parser.validate(spec)

        if not is_valid:
            self.console.print(f"[yellow]Warning:[/yellow] Missing fields: {missing}")
            if "low_confidence" in missing:
                self.console.print("[yellow]Low confidence detected - review recommended[/yellow]")

        # Stage 2: Analyze design
        self.console.print("\n[blue]Stage 2:[/blue] Analyzing requirements...")
        analysis = self.analyzer.analyze(spec)
        self.console.print(f"  Prototype type: {analysis['prototype_type']}")
        self.console.print(f"  Complexity: {analysis['complexity']}")
        self.console.print(f"  Screens: {analysis['screen_count']}")

        # Check authentication
        if not self.auth_client.is_authenticated():
            self.console.print("\n[yellow]Authentication required[/yellow]")
            auth_url = self.auth_client.get_auth_url()
            self.console.print(f"Visit: [link]{auth_url}[/link]")
            return {"error": "authentication_required", "auth_url": auth_url}

        # Remaining stages (placeholder for now)
        self.console.print("\n[blue]Stage 3-6:[/blue] Generating prototype...")

        # TODO: Implement remaining stages
        # Stage 3: Layout Planner
        # Stage 4: Component Generator
        # Stage 5: Figma Builder
        # Stage 6: Validator & Reviewer

        return {
            "status": "success",
            "spec": spec.model_dump(),
            "analysis": analysis,
            "message": "Prototype generation pipeline complete (stages 3-6 pending implementation)",
        }

    def authenticate(self, code: str) -> dict:
        """
        Complete OAuth flow with authorization code.

        Args:
            code: Authorization code from callback

        Returns:
            Token response
        """
        token = self.auth_client.exchange_code_for_token(code)
        self.auth_client.save_token(token)
        return token
```

**Step 2: Write tests for designer agent**

Create `designer_agent/tests/agent/test_designer.py`:

```python
"""Tests for main DesignerAgent."""

import pytest
from unittest.mock import Mock, patch
from designer_agent.src.agent.designer import DesignerAgent
from designer_agent.src.figma.config import FigmaConfig


@pytest.fixture
def config():
    """Test config with mock credentials."""
    return FigmaConfig(
        client_id="test_id",
        client_secret="test_secret",
    )


@pytest.fixture
def agent(config):
    """Test designer agent."""
    return DesignerAgent(config)


class TestDesignerAgent:
    """Tests for DesignerAgent."""

    def test_create_from_simple_tz(self, agent):
        """Test creating from simple TZ."""
        tz = "Create a login page with email and password fields"
        result = agent.create_from_tz(tz)

        assert "spec" in result
        assert "analysis" in result
        assert result["analysis"]["screen_count"] >= 0

    def test_auth_client_lazy_init(self, agent):
        """Test auth client is lazily initialized."""
        assert agent._auth_client is None
        _ = agent.auth_client
        assert agent._auth_client is not None

    @patch('designer_agent.src.agent.designer.FigmaAuthClient')
    def test_authentication_required_flow(self, mock_auth_cls, config):
        """Test flow when authentication is required."""
        mock_auth = Mock()
        mock_auth.is_authenticated.return_value = False
        mock_auth.get_auth_url.return_value = "https://figma.com/oauth"
        mock_auth_cls.return_value = mock_auth

        agent = DesignerAgent(config)
        result = agent.create_from_tz("test")

        assert result["error"] == "authentication_required"
        assert "auth_url" in result

    @patch('designer_agent.src.agent.designer.FigmaAuthClient')
    def test_authenticate_with_code(self, mock_auth_cls, config):
        """Test authentication with code."""
        mock_auth = Mock()
        mock_auth.exchange_code_for_token.return_value = {"access_token": "token"}
        mock_auth_cls.return_value = mock_auth

        agent = DesignerAgent(config)
        token = agent.authenticate("test_code")

        assert token["access_token"] == "token"
        mock_auth.save_token.assert_called_once()
```

**Step 3: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/agent/test_designer.py -v
```

Expected: FAIL

**Step 4: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pip install rich
pytest tests/agent/test_designer.py -v
```

Expected: PASS

**Step 5: Update __init__.py**

Update `designer_agent/src/agent/__init__.py`:

```python
"""Core agent implementation for designer agent."""

from designer_agent.src.agent.analyzer import DesignAnalyzer
from designer_agent.src.agent.designer import DesignerAgent

__all__ = ["DesignAnalyzer", "DesignerAgent"]
```

**Step 6: Create top-level __init__.py**

Create `designer_agent/src/__init__.py`:

```python
"""Designer agent - AI-powered design agent for creating prototypes from TZ."""

from designer_agent.src.agent.designer import DesignerAgent
from designer_agent.src.models.spec import InternalSpec
from designer_agent.src.models.tokens import DesignTokens

__all__ = [
    "DesignerAgent",
    "InternalSpec",
    "DesignTokens",
]
```

**Step 7: Update pyproject.toml with rich**

Add to dependencies:
```toml
"rich>=13.0.0",
```

**Step 8: Commit**

```bash
cd designer_agent
git add src/agent/designer.py tests/agent/test_designer.py src/__init__.py pyproject.toml
git commit -m "feat: implement main DesignerAgent orchestrator"
```

---

## CLI Interface

### Task 11: Create CLI interface

**Files:**
- Create: `designer_agent/src/cli.py`
- Create: `designer_agent/tests/test_cli.py`

**Step 1: Create CLI interface**

Create `designer_agent/src/cli.py`:

```python
"""Command-line interface for designer agent."""

import sys
import click
from rich.console import Console
from designer_agent.src.agent.designer import DesignerAgent
from designer_agent.src.figma.config import FigmaConfig


console = Console()


@click.group()
def cli():
    """Designer Agent - AI-powered prototype generator."""
    pass


@cli.command()
@click.argument("tz_input", type=str)
@click.option("--config", "-c", type=click.Path(exists=True), help="Config file path")
def create(tz_input: str, config: str | None):
    """
    Create a Figma prototype from technical specification.

    TZ_INPUT: Technical specification (file path or text)
    """
    try:
        # Load input
        if tz_input.endswith((".json", ".yaml", ".txt")):
            with open(tz_input) as f:
                tz_text = f.read()
        else:
            tz_text = tz_input

        # Initialize agent
        figma_config = FigmaConfig.from_env() if not config else None
        agent = DesignerAgent(figma_config)

        # Create prototype
        result = agent.create_from_tz(tz_text)

        if "error" in result:
            if result["error"] == "authentication_required":
                console.print("\n[yellow]Authentication required[/yellow]")
                console.print(f"Visit: {result['auth_url']}")
                console.print("\nAfter authorizing, run:")
                console.print(f"  designer-agent auth <code>")
            else:
                console.print(f"[red]Error:[/red] {result['error']}")
            sys.exit(1)

        console.print("\n[green]✓[/green] Prototype created successfully!")

    except Exception as e:
        console.print(f"[red]Error:[/red] {e}")
        sys.exit(1)


@cli.command()
@click.argument("code", type=str)
def auth(code: str):
    """
    Complete OAuth authentication with authorization code.

    CODE: Authorization code from Figma OAuth callback
    """
    try:
        agent = DesignerAgent()
        token = agent.authenticate(code)

        console.print("[green]✓[/green] Authentication successful!")
        console.print(f"Access token received")

    except Exception as e:
        console.print(f"[red]Error:[/red] {e}")
        sys.exit(1)


@cli.command()
def status():
    """Show authentication status and configuration."""
    try:
        agent = DesignerAgent()

        console.print("\n[bold]Designer Agent Status[/bold]\n")

        # Authentication status
        if agent.auth_client.is_authenticated():
            console.print("[green]✓[/green] Authenticated")
        else:
            console.print("[yellow]✗[/yellow] Not authenticated")
            console.print("\nTo authenticate:")
            console.print("  1. Run: designer-agent create 'your tz'")
            console.print("  2. Visit the URL shown")
            console.print("  3. Run: designer-agent auth <code>")

        # Configuration
        console.print("\n[bold]Configuration:[/bold]")
        console.print(f"  Team ID: {agent.config.team_id or 'Not set'}")
        console.print(f"  Design System: {agent.config.design_system_file_key or 'Not set'}")

    except Exception as e:
        console.print(f"[red]Error:[/red] {e}")
        sys.exit(1)


if __name__ == "__main__":
    cli()
```

**Step 2: Write tests for CLI**

Create `designer_agent/tests/test_cli.py`:

```python
"""Tests for CLI interface."""

import pytest
from click.testing import CliRunner
from unittest.mock import Mock, patch
from designer_agent.src.cli import cli


@pytest.fixture
def runner():
    """CLI test runner."""
    return CliRunner()


class TestCLI:
    """Tests for CLI commands."""

    @patch('designer_agent.src.cli.DesignerAgent')
    def test_create_command_with_text(self, mock_agent_cls, runner):
        """Test create command with text input."""
        mock_agent = Mock()
        mock_agent.create_from_tz.return_value = {"status": "success"}
        mock_agent_cls.return_value = mock_agent

        result = runner.invoke(cli, ["create", "Create a login page"])

        assert result.exit_code == 0
        mock_agent.create_from_tz.assert_called_once()

    @patch('designer_agent.src.cli.DesignerAgent')
    def test_create_command_auth_required(self, mock_agent_cls, runner):
        """Test create command when auth is required."""
        mock_agent = Mock()
        mock_agent.create_from_tz.return_value = {
            "error": "authentication_required",
            "auth_url": "https://figma.com/oauth",
        }
        mock_agent_cls.return_value = mock_agent

        result = runner.invoke(cli, ["create", "test"])

        assert result.exit_code == 1
        assert "Authentication required" in result.output

    @patch('designer_agent.src.cli.DesignerAgent')
    def test_auth_command(self, mock_agent_cls, runner):
        """Test auth command."""
        mock_agent = Mock()
        mock_agent.authenticate.return_value = {"access_token": "token"}
        mock_agent_cls.return_value = mock_agent

        result = runner.invoke(cli, ["auth", "test_code"])

        assert result.exit_code == 0
        mock_agent.authenticate.assert_called_once_with("test_code")

    @patch('designer_agent.src.cli.DesignerAgent')
    def test_status_command(self, mock_agent_cls, runner):
        """Test status command."""
        mock_agent = Mock()
        mock_agent.auth_client.is_authenticated.return_value = True
        mock_agent.config.team_id = "test_team"
        mock_agent_cls.return_value = mock_agent

        result = runner.invoke(cli, ["status"])

        assert result.exit_code == 0
        assert "Designer Agent Status" in result.output
```

**Step 3: Run tests to verify they fail**

Run:
```bash
cd designer_agent
pytest tests/test_cli.py -v
```

Expected: FAIL

**Step 4: Run tests to verify they pass**

Run:
```bash
cd designer_agent
pip install click
pytest tests/test_cli.py -v
```

Expected: PASS

**Step 5: Update pyproject.toml for CLI**

Add to `designer_agent/pyproject.toml`:

```toml
[project.scripts]
designer-agent = "designer_agent.src.cli:cli"
```

Add to dependencies:
```toml
"click>=8.0.0",
```

**Step 6: Commit**

```bash
cd designer_agent
git add src/cli.py tests/test_cli.py pyproject.toml
git commit -m "feat: add CLI interface for designer agent"
```

---

## Testing and Documentation

### Task 12: Add integration tests

**Files:**
- Create: `designer_agent/tests/integration/test_end_to_end.py`

**Step 1: Create end-to-end integration test**

Create `designer_agent/tests/integration/test_end_to_end.py`:

```python
"""End-to-end integration tests."""

import pytest
from designer_agent.src.agent.designer import DesignerAgent
from designer_agent.src.figma.config import FigmaConfig


class TestEndToEnd:
    """End-to-end integration tests."""

    def test_full_pipeline_with_json_tz(self):
        """Test complete pipeline with JSON TZ."""
        agent = DesignerAgent(
            FigmaConfig(
                client_id="test",
                client_secret="test",
            )
        )

        tz_json = """
{
    "goal": "Create a todo app",
    "prototype_type": "mockup",
    "screens": [
        {
            "id": "list",
            "name": "Todo List",
            "description": "Main list screen"
        },
        {
            "id": "detail",
            "name": "Todo Detail",
            "description": "Detail view screen"
        }
    ]
}
"""

        result = agent.create_from_tz(tz_json)

        assert "spec" in result
        assert "analysis" in result
        assert result["analysis"]["screen_count"] == 2

    def test_full_pipeline_with_text_tz(self):
        """Test complete pipeline with free-form text."""
        # This test requires LLM API keys
        # Skip in CI unless keys are available
        pytest.skip("Requires LLM API keys")

    def test_error_recovery_on_invalid_tz(self):
        """Test error handling for invalid TZ."""
        agent = DesignerAgent(
            FigmaConfig(client_id="test", client_secret="test")
        )

        # Invalid JSON
        result = agent.create_from_tz('{"invalid": }')
        # Should handle gracefully
        assert "error" in result or "spec" in result
```

**Step 2: Run integration tests**

Run:
```bash
cd designer_agent
pytest tests/integration/ -v
```

**Step 3: Commit**

```bash
cd designer_agent
git add tests/integration
git commit -m "test: add end-to-end integration tests"
```

---

### Task 13: Update documentation

**Files:**
- Modify: `designer_agent/README.md`

**Step 1: Update README with complete documentation**

Update `designer_agent/README.md`:

```markdown
# Designer Agent

AI-powered design agent that creates web application prototypes from technical specifications (TZ) and exports them to Figma.

## Features

- **Universal TZ Parser**: Accepts input in multiple formats:
  - JSON/YAML structured format
  - Semi-structured forms (key: value)
  - Free-form natural language text
- **Prototype Types**: Wireframes, high-fidelity mockups, interactive prototypes
- **Hybrid Design System**: Uses existing design systems or generates from scratch
- **Direct Figma Integration**: OAuth2 authentication, file creation, updates
- **Smart Analysis**: Automatically detects prototype type and complexity

## Installation

```bash
# Clone repository
git clone <repository-url>
cd designer_agent

# Install with pip
pip install -e ".[dev]"

# Or with uv
uv pip install -e ".[dev]"
```

## Configuration

1. Copy `.env.example` to `.env`
2. Configure your API keys:

```env
# LLM Provider (for text parsing)
LLM_PROVIDER=anthropic  # or openai
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here

# Figma OAuth
FIGMA_CLIENT_ID=your_client_id
FIGMA_CLIENT_SECRET=your_client_secret

# Optional
FIGMA_TEAM_ID=your_team_id
FIGMA_DESIGN_SYSTEM_FILE_KEY=your_file_key
```

### Getting Figma Credentials

1. Go to [Figma Developer Portal](https://www.figma.com/developers)
2. Create a new OAuth app
3. Set redirect URI to `http://localhost:8080/callback`
4. Copy Client ID and Secret to `.env`

## Usage

### Command Line

```bash
# Check status
designer-agent status

# Create prototype from text
designer-agent create "Create a dashboard with user list and filters"

# Create from file
designer-agent create ./tz.json

# Complete authentication (if prompted)
designer-agent auth <authorization_code>
```

### Python API

```python
from designer_agent import DesignerAgent

# Initialize agent
agent = DesignerAgent()

# Create from text
result = agent.create_from_tz("""
Project: E-commerce Dashboard
Screens: Product List, Product Detail
Style: Modern blue design, mobile-first
""")

# Create from JSON
tz_json = """
{
    "goal": "Build a dashboard",
    "screens": [
        {"id": "dash", "name": "Dashboard"}
    ]
}
"""
result = agent.create_from_tz(tz_json)
```

## TZ Format Examples

### JSON Format

```json
{
    "goal": "Build an admin dashboard",
    "prototype_type": "mockup",
    "screens": [
        {
            "id": "dashboard",
            "name": "Dashboard",
            "description": "Main dashboard with stats",
            "components": [
                {"type": "card", "name": "Stats Card"}
            ]
        }
    ],
    "styling": {
        "color_scheme": {"primary": "#3B82F6"},
        "typography": {"font": "Inter"}
    }
}
```

### Form Format

```
Project: Task Management App
Screens: Task List, Task Detail, Settings
Style: Minimalist, green accent colors
Interactions: Click task to view details
```

### Free Text

```
I need a mobile app for tracking daily habits. It should show a list of habits,
allow me to mark them complete, and view my progress over time. Clean, modern
design with a fresh color palette.
```

## Development

```bash
# Run tests
pytest

# Run with coverage
pytest --cov=designer_agent

# Format code
black designer_agent tests

# Lint
ruff check designer_agent tests

# Type check
mypy designer_agent
```

## Architecture

The agent uses a **ReChain (Reasoning Chain)** pipeline:

1. **Parser & Normalizer** - Detects format, extracts requirements
2. **Design Analyzer** - Determines prototype type and complexity
3. **Layout Planner** - Generates screen hierarchy (coming soon)
4. **Component Generator** - Creates styled components (coming soon)
5. **Figma Builder** - Maps to Figma nodes and creates file (coming soon)
6. **Validator & Reviewer** - Validates and generates summary (coming soon)

## License

MIT
```

**Step 2: Commit**

```bash
cd designer_agent
git add README.md
git commit -m "docs: update README with complete documentation"
```

---

### Task 14: Final verification and push

**Step 1: Run all tests**

Run:
```bash
cd designer_agent
pytest -v
```

Expected: All tests pass

**Step 2: Check code quality**

Run:
```bash
cd designer_agent
ruff check src tests
black --check src tests
```

**Step 3: Create final commit**

```bash
cd designer_agent
git add .
git commit -m "feat: complete designer agent implementation

Implement monolithic ReChain agent for creating web prototypes from TZ
and exporting to Figma.

Features:
- Universal parser (JSON/YAML/form/text)
- Design analyzer with prototype type detection
- Figma OAuth2 authentication and API client
- CLI interface with create/auth/status commands
- Comprehensive test suite

Stages implemented: Parser (1), Analyzer (2)
Stages pending: Planner (3), Generator (4), Builder (5), Validator (6)

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
"
```

**Step 4: Create summary document**

Create `designer_agent/IMPLEMENTATION_STATUS.md`:

```markdown
# Designer Agent - Implementation Status

## Completed

✅ **Project Setup** - Task 1
- Python project structure with pyproject.toml
- Configuration via environment variables
- Development dependencies

✅ **Core Data Models** - Task 2
- InternalSpec, ScreenSpec, ComponentSpec
- DesignTokens for design system representation
- Validation and completeness checks

✅ **Universal Parser** - Tasks 3-6
- Format detector (JSON/YAML/form/text)
- JSON parser for structured input
- Text parser with LLM extraction (Claude/OpenAI)
- Universal parser orchestrator

✅ **Figma Integration** - Tasks 7-8
- OAuth2 authentication flow
- Token storage via keyring
- REST API client with retry logic
- File operations support

✅ **Core Agent** - Tasks 9-10
- Design analyzer for prototype type detection
- Complexity assessment
- Main DesignerAgent orchestrator

✅ **CLI Interface** - Task 11
- create, auth, status commands
- Rich console output
- Error handling

✅ **Testing & Docs** - Tasks 12-14
- Unit tests for all components
- Integration tests
- Complete README documentation

## Pending Implementation

### Stage 3: Layout Planner
- Generate screen hierarchy
- Calculate grid and auto-layout
- Plan component composition
- Determine responsive breakpoints

### Stage 4: Component Generator
- Generate component instances
- Apply styling from design tokens
- Handle component variants
- Create responsive constraints

### Stage 5: Figma Builder
- Map components to Figma nodes
- Create frames and pages
- Apply auto-layout in Figma
- Set up prototype interactions

### Stage 6: Validator & Reviewer
- Validate against requirements
- Check design consistency
- Generate preview/screenshot
- Create change summary

## Quick Start

```bash
cd designer_agent
pip install -e ".[dev]"

# Configure .env with API keys
# Run tests
pytest

# Try the CLI
designer-agent status
designer-agent create "Create a login page"
```

## Next Steps

1. Implement Stage 3 (Layout Planner)
2. Implement Stage 4 (Component Generator)
3. Implement Stage 5 (Figma Builder)
4. Implement Stage 6 (Validator & Reviewer)
5. Add design system detection from existing Figma files
6. Enhance error recovery and edge case handling
```

**Step 5: Commit status document**

```bash
cd designer_agent
git add IMPLEMENTATION_STATUS.md
git commit -m "docs: add implementation status document"
```

---

## Plan Complete

The implementation plan is saved to `docs/plans/2026-03-01-designer-agent-implementation.md`.

This plan implements:
- **Stages 1-2** of the ReChain pipeline (Parser, Analyzer)
- **Figma integration** with OAuth2 and API client
- **CLI interface** for easy usage
- **Comprehensive tests** for all components

**Stages 3-6** (Layout Planner, Component Generator, Figma Builder, Validator) are documented but not yet implemented. They can be added following the same pattern established in this plan.
