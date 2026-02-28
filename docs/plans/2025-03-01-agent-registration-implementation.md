# Agent Registration System Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add flexible agent registration system and 4 new agent types (Tester, Reviewer, DevOps, Analyst) to the hyper-symbiosis AI system.

**Architecture:** Introduce AgentRegistry class for dynamic agent management, modify AgentOrchestrator to use registry, implement 4 new agent classes inheriting from BaseAgent.

**Tech Stack:** Python 3.11+, Pydantic, pytest, async/await, existing hyper-symbiosis codebase

---

### Task 1: Update AgentRole enum with new agent types

**Files:**
- Modify: `src/api/schemas.py`

**Step 1: Read current schemas file**

Run: `git show HEAD:src/api/schemas.py`

Find the AgentRole enum definition.

**Step 2: Add new enum values**

```python
class AgentRole(str, Enum):
    DEVELOPER = "developer"
    DESIGNER = "designer"
    TESTER = "tester"        # NEW
    REVIEWER = "reviewer"    # NEW
    DEVOPS = "devops"        # NEW
    ANALYST = "analyst"      # NEW
```

**Step 3: Verify syntax**

Run: `python -c "from src.api.schemas import AgentRole; print([r.value for r in AgentRole])"`
Expected: `['developer', 'designer', 'tester', 'reviewer', 'devops', 'analyst']`

**Step 4: Commit**

```bash
git add src/api/schemas.py
git commit -m "feat(schemas): add new agent role enum values

Add Tester, Reviewer, DevOps, and Analyst roles to support
new agent types in the system.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 2: Create AgentRegistry class

**Files:**
- Create: `src/agents/registry.py`
- Create: `tests/agents/test_registry.py`

**Step 1: Write failing tests first**

Create `tests/agents/test_registry.py`:

```python
import pytest
from src.agents.base import BaseAgent
from src.agents.registry import AgentRegistry
from src.api.schemas import AgentRole


class MockAgent(BaseAgent):
    def __init__(self):
        super().__init__("mock", AgentRole.DEVELOPER, "gpt-4")

    async def execute(self, input):
        from src.agents.base import AgentResult
        return AgentResult(output="mock output")


def test_register_agent():
    registry = AgentRegistry()
    agent = MockAgent()
    registry.register("mock", agent)
    assert registry.get("mock") is agent


def test_register_duplicate_raises_error():
    registry = AgentRegistry()
    agent = MockAgent()
    registry.register("mock", agent)
    with pytest.raises(ValueError, match="already registered"):
        registry.register("mock", agent)


def test_get_nonexistent_agent_returns_none():
    registry = AgentRegistry()
    assert registry.get("nonexistent") is None


def test_list_agents():
    registry = AgentRegistry()
    agent1 = MockAgent()
    agent2 = MockAgent()
    registry.register("agent1", agent1)
    registry.register("agent2", agent2)
    assert set(registry.list_agents()) == {"agent1", "agent2"}


def test_unregister_agent():
    registry = AgentRegistry()
    agent = MockAgent()
    registry.register("mock", agent)
    assert registry.unregister("mock") is True
    assert registry.get("mock") is None


def test_unregister_nonexistent_agent_returns_false():
    registry = AgentRegistry()
    assert registry.unregister("nonexistent") is False
```

**Step 2: Run tests to verify they fail**

Run: `pytest tests/agents/test_registry.py -v`
Expected: ModuleNotFoundError or ImportError for registry module

**Step 3: Create AgentRegistry implementation**

Create `src/agents/registry.py`:

```python
from typing import Optional
from src.agents.base import BaseAgent


class AgentAlreadyRegisteredError(ValueError):
    """Raised when attempting to register an agent with an existing type."""
    pass


class AgentRegistry:
    """Registry for managing available agents."""

    def __init__(self):
        self._agents: dict[str, BaseAgent] = {}

    def register(self, agent_type: str, agent: BaseAgent) -> None:
        """Register an agent with the given type.

        Args:
            agent_type: Unique identifier for the agent type
            agent: Agent instance to register

        Raises:
            AgentAlreadyRegisteredError: If agent_type already registered
        """
        if agent_type in self._agents:
            raise AgentAlreadyRegisteredError(
                f"Agent type '{agent_type}' is already registered"
            )
        self._agents[agent_type] = agent

    def get(self, agent_type: str) -> Optional[BaseAgent]:
        """Get agent by type.

        Args:
            agent_type: Agent type identifier

        Returns:
            Agent instance or None if not found
        """
        return self._agents.get(agent_type)

    def list_agents(self) -> list[str]:
        """List all registered agent types.

        Returns:
            List of agent type identifiers
        """
        return list(self._agents.keys())

    def unregister(self, agent_type: str) -> bool:
        """Unregister an agent type.

        Args:
            agent_type: Agent type to remove

        Returns:
            True if removed, False if not found
        """
        if agent_type in self._agents:
            del self._agents[agent_type]
            return True
        return False
```

**Step 4: Run tests to verify they pass**

Run: `pytest tests/agents/test_registry.py -v`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/agents/registry.py tests/agents/test_registry.py
git commit -m "feat(agents): add AgentRegistry class

Implement centralized agent registry with registration, retrieval,
and unregistration capabilities. Includes comprehensive unit tests.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 3: Refactor AgentOrchestrator to use AgentRegistry

**Files:**
- Modify: `src/agents/orchestrator.py`
- Create: `tests/agents/test_orchestrator.py`

**Step 1: Write failing tests**

Create `tests/agents/test_orchestrator.py`:

```python
import pytest
from src.agents.base import AgentInput
from src.agents.orchestrator import AgentOrchestrator
from src.agents.registry import AgentRegistry


def test_orchestrator_uses_registry():
    orchestrator = AgentOrchestrator()
    assert "developer" in orchestrator._registry.list_agents()
    assert "designer" in orchestrator._registry.list_agents()


def test_orchestrator_executes_known_agent():
    import asyncio

    orchestrator = AgentOrchestrator()
    input_data = AgentInput(task="test task")

    result = asyncio.run(orchestrator.execute(input_data, "developer"))
    assert result.metadata["agent_type"] == "developer"


def test_orchestrator_handles_unknown_agent():
    import asyncio

    orchestrator = AgentOrchestrator()
    input_data = AgentInput(task="test task")

    result = asyncio.run(orchestrator.execute(input_data, "unknown"))
    assert "Unknown agent type" in result.output
    assert result.metadata.get("error") == "agent_not_found"


def test_available_agents_returns_registry_agents():
    orchestrator = AgentOrchestrator()
    agents = orchestrator.available_agents()
    assert isinstance(agents, list)
    assert "developer" in agents
    assert "designer" in agents
```

**Step 2: Run tests to verify they fail**

Run: `pytest tests/agents/test_orchestrator.py -v`
Expected: Tests fail due to orchestrator not using registry

**Step 3: Update AgentOrchestrator**

Modify `src/agents/orchestrator.py`:

```python
from src.agents.base import AgentInput, AgentResult
from src.agents.developer import DeveloperAgent
from src.agents.designer import DesignerAgent
from src.agents.registry import AgentRegistry


class AgentOrchestrator:
    """Orchestrates agent execution using a registry."""

    def __init__(self, registry: AgentRegistry = None):
        """Initialize orchestrator with agent registry.

        Args:
            registry: Optional AgentRegistry instance. Creates new if None.
        """
        self._registry = registry or AgentRegistry()
        self._register_default_agents()

    def _register_default_agents(self) -> None:
        """Register default agents."""
        self._registry.register("developer", DeveloperAgent())
        self._registry.register("designer", DesignerAgent())

    async def execute(
        self,
        input: AgentInput,
        agent_type: str
    ) -> AgentResult:
        """Execute task with specified agent.

        Args:
            input: Task input
            agent_type: Type of agent to use

        Returns:
            AgentResult with output and metadata
        """
        agent = self._registry.get(agent_type)

        if not agent:
            return AgentResult(
                output=f"Unknown agent type: {agent_type}",
                metadata={"error": "agent_not_found"}
            )

        result = await agent.execute(input)
        result.metadata["agent_type"] = agent_type

        return result

    def available_agents(self) -> list[str]:
        """List available agent types.

        Returns:
            List of registered agent type identifiers
        """
        return self._registry.list_agents()
```

**Step 4: Run tests to verify they pass**

Run: `pytest tests/agents/test_orchestrator.py -v`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/agents/orchestrator.py tests/agents/test_orchestrator.py
git commit -m "refactor(orchestrator): use AgentRegistry for agent management

Refactor AgentOrchestrator to use AgentRegistry instead of
hardcoded agent dict. Enables dynamic agent registration.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 4: Create TesterAgent

**Files:**
- Create: `src/agents/tester.py`
- Create: `tests/agents/test_tester.py`

**Step 1: Write failing tests**

Create `tests/agents/test_tester.py`:

```python
import pytest
from src.agents.base import AgentInput
from src.agents.tester import TesterAgent


@pytest.mark.asyncio
async def test_tester_generates_unit_test():
    agent = TesterAgent()
    input_data = AgentInput(
        task="Write tests for a function that adds two numbers",
        context={"function": "def add(a, b): return a + b"}
    )

    result = await agent.execute(input_data)

    assert "test" in result.output.lower()
    assert "pytest" in result.output.lower() or "unittest" in result.output.lower()


@pytest.mark.asyncio
async def test_tester_capabilities():
    agent = TesterAgent()
    assert "pytest" in agent.capabilities
    assert "unittest" in agent.capabilities
    assert "coverage" in agent.capabilities


@pytest.mark.asyncio
async def test_tester_role():
    agent = TesterAgent()
    from src.api.schemas import AgentRole
    assert agent.role == AgentRole.TESTER
```

**Step 2: Run tests to verify they fail**

Run: `pytest tests/agents/test_tester.py -v`
Expected: ModuleNotFoundError for tester module

**Step 3: Implement TesterAgent**

Create `src/agents/tester.py`:

```python
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.api.schemas import AgentRole


class TesterAgent(BaseAgent):
    """Agent for writing and managing tests."""

    def __init__(self):
        super().__init__(
            name="tester",
            role=AgentRole.TESTER,
            model="gpt-4",
            capabilities=[
                "pytest",
                "unittest",
                "coverage",
                "test_generation",
                "test_execution",
                "mock_creation"
            ]
        )

    async def execute(self, input: AgentInput) -> AgentResult:
        """Execute testing task.

        Args:
            input: Task input with testing requirements

        Returns:
            AgentResult with test code or analysis
        """
        context = input.context or {}

        # Build prompt based on task type
        if "write" in input.task.lower() or "generate" in input.task.lower():
            prompt = self._build_test_generation_prompt(input, context)
        elif "run" in input.task.lower() or "execute" in input.task.lower():
            prompt = self._build_test_execution_prompt(input, context)
        else:
            prompt = f"""As a testing expert, help with this task: {input.task}

Context:
{context}

Provide:
1. Test approach
2. Test cases needed
3. Code examples where applicable
4. Coverage considerations
"""

        # In production, this would call an LLM
        output = self._generate_response(prompt)

        return AgentResult(
            output=output,
            metadata={
                "agent": "tester",
                "task_type": "testing"
            }
        )

    def _build_test_generation_prompt(self, input: AgentInput, context: dict) -> str:
        """Build prompt for test generation."""
        function_code = context.get("function", "")
        return f"""Generate comprehensive unit tests using pytest for:

```python
{function_code}
```

Task: {input.task}

Provide:
1. Test class/method structure
2. Test cases for normal flow
3. Test cases for edge cases
4. Test cases for error conditions
5. Mock setup if needed
"""

    def _build_test_execution_prompt(self, input: AgentInput, context: dict) -> str:
        """Build prompt for test execution guidance."""
        return f"""Guide for running tests: {input.task}

Context: {context}

Provide:
1. Command to run tests
2. Expected output
3. How to interpret results
4. Debugging tips if tests fail
"""

    def _generate_response(self, prompt: str) -> str:
        """Generate response (placeholder for LLM call)."""
        return f"""# Testing Response

{prompt}

Note: In production, this would call the configured LLM model
to generate actual test code and analysis.
"""
```

**Step 4: Run tests to verify they pass**

Run: `pytest tests/agents/test_tester.py -v`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/agents/tester.py tests/agents/test_tester.py
git commit -m "feat(agents): add TesterAgent

Implement agent for test generation and execution support.
Capabilities include pytest, unittest, coverage analysis.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 5: Create ReviewerAgent

**Files:**
- Create: `src/agents/reviewer.py`
- Create: `tests/agents/test_reviewer.py`

**Step 1: Write failing tests**

Create `tests/agents/test_reviewer.py`:

```python
import pytest
from src.agents.base import AgentInput
from src.agents.reviewer import ReviewerAgent


@pytest.mark.asyncio
async def test_reviewer_analyzes_code():
    agent = ReviewerAgent()
    input_data = AgentInput(
        task="Review this code",
        context={"code": "def foo():\n    x = 1\n    return x"}
    )

    result = await agent.execute(input_data)

    assert "review" in result.output.lower() or "analysis" in result.output.lower()


@pytest.mark.asyncio
async def test_reviewer_capabilities():
    agent = ReviewerAgent()
    assert "code_review" in agent.capabilities
    assert "linting" in agent.capabilities
    assert "refactoring" in agent.capabilities


@pytest.mark.asyncio
async def test_reviewer_role():
    agent = ReviewerAgent()
    from src.api.schemas import AgentRole
    assert agent.role == AgentRole.REVIEWER
```

**Step 2: Run tests to verify they fail**

Run: `pytest tests/agents/test_reviewer.py -v`
Expected: ModuleNotFoundError for reviewer module

**Step 3: Implement ReviewerAgent**

Create `src/agents/reviewer.py`:

```python
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.api.schemas import AgentRole


class ReviewerAgent(BaseAgent):
    """Agent for code review and analysis."""

    def __init__(self):
        super().__init__(
            name="reviewer",
            role=AgentRole.REVIEWER,
            model="gpt-4",
            capabilities=[
                "code_review",
                "linting",
                "static_analysis",
                "security_review",
                "performance_review",
                "refactoring",
                "best_practices"
            ]
        )

    async def execute(self, input: AgentInput) -> AgentResult:
        """Execute code review task.

        Args:
            input: Task input with code to review

        Returns:
            AgentResult with review and suggestions
        """
        context = input.context or {}
        code = context.get("code", "")

        prompt = f"""Perform a comprehensive code review for:

```python
{code}
```

Task: {input.task}

Provide:
1. Code quality assessment
2. Potential bugs or issues
3. Security concerns
4. Performance considerations
5. Style and best practice suggestions
6. Specific refactor recommendations
"""

        output = self._generate_response(prompt)

        return AgentResult(
            output=output,
            metadata={
                "agent": "reviewer",
                "task_type": "code_review"
            }
        )

    def _generate_response(self, prompt: str) -> str:
        """Generate response (placeholder for LLM call)."""
        return f"""# Code Review

{prompt}

Note: In production, this would call the configured LLM model
to generate actual code review with specific line-by-line feedback.
"""
```

**Step 4: Run tests to verify they pass**

Run: `pytest tests/agents/test_reviewer.py -v`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/agents/reviewer.py tests/agents/test_reviewer.py
git commit -m "feat(agents): add ReviewerAgent

Implement agent for code review, linting, and quality analysis.
Capabilities include static analysis, security review, and refactoring suggestions.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 6: Create DevOpsAgent

**Files:**
- Create: `src/agents/devops.py`
- Create: `tests/agents/test_devops.py`

**Step 1: Write failing tests**

Create `tests/agents/test_devops.py`:

```python
import pytest
from src.agents.base import AgentInput
from src.agents.devops import DevOpsAgent


@pytest.mark.asyncio
async def test_devops_generates_dockerfile():
    agent = DevOpsAgent()
    input_data = AgentInput(
        task="Create Dockerfile for Python app",
        context={"app_type": "fastapi"}
    )

    result = await agent.execute(input_data)

    assert "docker" in result.output.lower()


@pytest.mark.asyncio
async def test_devops_capabilities():
    agent = DevOpsAgent()
    assert "docker" in agent.capabilities
    assert "kubernetes" in agent.capabilities
    assert "ci_cd" in agent.capabilities


@pytest.mark.asyncio
async def test_devops_role():
    agent = DevOpsAgent()
    from src.api.schemas import AgentRole
    assert agent.role == AgentRole.DEVOPS
```

**Step 2: Run tests to verify they fail**

Run: `pytest tests/agents/test_devops.py -v`
Expected: ModuleNotFoundError for devops module

**Step 3: Implement DevOpsAgent**

Create `src/agents/devops.py`:

```python
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.api.schemas import AgentRole


class DevOpsAgent(BaseAgent):
    """Agent for DevOps and infrastructure tasks."""

    def __init__(self):
        super().__init__(
            name="devops",
            role=AgentRole.DEVOPS,
            model="gpt-4",
            capabilities=[
                "docker",
                "docker_compose",
                "kubernetes",
                "helm",
                "ci_cd",
                "github_actions",
                "gitlab_ci",
                "terraform",
                "ansible",
                "deployment",
                "monitoring",
                "logging"
            ]
        )

    async def execute(self, input: AgentInput) -> AgentResult:
        """Execute DevOps task.

        Args:
            input: Task input with infrastructure requirements

        Returns:
            AgentResult with configs or deployment scripts
        """
        context = input.context or {}

        prompt = f"""Help with this DevOps task: {input.task}

Context:
{context}

Provide:
1. Configuration files (Dockerfile, docker-compose, k8s manifests, etc.)
2. CI/CD pipeline configuration
3. Deployment commands
4. Infrastructure considerations
5. Best practices for the setup
"""

        output = self._generate_response(prompt)

        return AgentResult(
            output=output,
            metadata={
                "agent": "devops",
                "task_type": "infrastructure"
            }
        )

    def _generate_response(self, prompt: str) -> str:
        """Generate response (placeholder for LLM call)."""
        return f"""# DevOps Response

{prompt}

Note: In production, this would call the configured LLM model
to generate actual infrastructure configuration files.
"""
```

**Step 4: Run tests to verify they pass**

Run: `pytest tests/agents/test_devops.py -v`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/agents/devops.py tests/agents/test_devops.py
git commit -m "feat(agents): add DevOpsAgent

Implement agent for DevOps and infrastructure automation.
Capabilities include Docker, Kubernetes, CI/CD pipelines, and deployment.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 7: Create AnalystAgent

**Files:**
- Create: `src/agents/analyst.py`
- Create: `tests/agents/test_analyst.py`

**Step 1: Write failing tests**

Create `tests/agents/test_analyst.py`:

```python
import pytest
from src.agents.base import AgentInput
from src.agents.analyst import AnalystAgent


@pytest.mark.asyncio
async def test_analyst_analyzes_requirements():
    agent = AnalystAgent()
    input_data = AgentInput(
        task="Analyze requirements for user auth system",
        context={"description": "Users need to login with email"}
    )

    result = await agent.execute(input_data)

    assert "analysis" in result.output.lower() or "requirements" in result.output.lower()


@pytest.mark.asyncio
async def test_analyst_capabilities():
    agent = AnalystAgent()
    assert "requirements_analysis" in agent.capabilities
    assert "documentation" in agent.capabilities
    assert "specification" in agent.capabilities


@pytest.mark.asyncio
async def test_analyst_role():
    agent = AnalystAgent()
    from src.api.schemas import AgentRole
    assert agent.role == AgentRole.ANALYST
```

**Step 2: Run tests to verify they fail**

Run: `pytest tests/agents/test_analyst.py -v`
Expected: ModuleNotFoundError for analyst module

**Step 3: Implement AnalystAgent**

Create `src/agents/analyst.py`:

```python
from src.agents.base import BaseAgent, AgentInput, AgentResult
from src.api.schemas import AgentRole


class AnalystAgent(BaseAgent):
    """Agent for requirements analysis and documentation."""

    def __init__(self):
        super().__init__(
            name="analyst",
            role=AgentRole.ANALYST,
            model="gpt-4",
            capabilities=[
                "requirements_analysis",
                "documentation",
                "specification",
                "user_stories",
                "acceptance_criteria",
                "gap_analysis",
                "technical_writing",
                "api_documentation"
            ]
        )

    async def execute(self, input: AgentInput) -> AgentResult:
        """Execute analysis task.

        Args:
            input: Task input with requirements to analyze

        Returns:
            AgentResult with analysis or documentation
        """
        context = input.context or {}

        prompt = f"""Perform analysis for: {input.task}

Context:
{context}

Provide:
1. Requirements breakdown
2. User stories (if applicable)
3. Acceptance criteria
4. Edge cases to consider
5. Dependencies identified
6. Documentation structure
7. API specifications if relevant
"""

        output = self._generate_response(prompt)

        return AgentResult(
            output=output,
            metadata={
                "agent": "analyst",
                "task_type": "analysis"
            }
        )

    def _generate_response(self, prompt: str) -> str:
        """Generate response (placeholder for LLM call)."""
        return f"""# Analysis Response

{prompt}

Note: In production, this would call the configured LLM model
to generate actual requirements analysis and documentation.
"""
```

**Step 4: Run tests to verify they pass**

Run: `pytest tests/agents/test_analyst.py -v`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/agents/analyst.py tests/agents/test_analyst.py
git commit -m "feat(agents): add AnalystAgent

Implement agent for requirements analysis and documentation.
Capabilities include user stories, acceptance criteria, and technical writing.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 8: Register new agents in orchestrator

**Files:**
- Modify: `src/agents/orchestrator.py`

**Step 1: Update _register_default_agents method**

Modify `src/agents/orchestrator.py`:

```python
from src.agents.base import AgentInput, AgentResult
from src.agents.developer import DeveloperAgent
from src.agents.designer import DesignerAgent
from src.agents.tester import TesterAgent
from src.agents.reviewer import ReviewerAgent
from src.agents.devops import DevOpsAgent
from src.agents.analyst import AnalystAgent
from src.agents.registry import AgentRegistry


class AgentOrchestrator:
    # ... (keep existing code)

    def _register_default_agents(self) -> None:
        """Register default agents."""
        self._registry.register("developer", DeveloperAgent())
        self._registry.register("designer", DesignerAgent())
        self._registry.register("tester", TesterAgent())          # NEW
        self._registry.register("reviewer", ReviewerAgent())      # NEW
        self._registry.register("devops", DevOpsAgent())          # NEW
        self._registry.register("analyst", AnalystAgent())        # NEW
```

**Step 2: Verify all agents are registered**

Run: `python -c "from src.agents.orchestrator import AgentOrchestrator; o = AgentOrchestrator(); print(o.available_agents())"`
Expected: `['developer', 'designer', 'tester', 'reviewer', 'devops', 'analyst']`

**Step 3: Run integration test**

Run: `pytest tests/agents/ -v`
Expected: All tests PASS

**Step 4: Commit**

```bash
git add src/agents/orchestrator.py
git commit -m "feat(orchestrator): register new agents by default

Add TesterAgent, ReviewerAgent, DevOpsAgent, and AnalystAgent
to the default agent registry.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 9: Add integration tests for full workflow

**Files:**
- Create: `tests/integration/test_agent_workflow.py`

**Step 1: Write integration tests**

Create `tests/integration/test_agent_workflow.py`:

```python
import pytest
from src.agents.base import AgentInput
from src.agents.orchestrator import AgentOrchestrator


@pytest.mark.asyncio
async def test_full_workflow_with_all_agents():
    """Test that all registered agents can execute tasks."""
    orchestrator = AgentOrchestrator()
    agents = orchestrator.available_agents()

    for agent_type in agents:
        input_data = AgentInput(task=f"Test task for {agent_type}")
        result = await orchestrator.execute(input_data, agent_type)

        assert result.output != ""
        assert result.metadata["agent_type"] == agent_type


@pytest.mark.asyncio
async def test_dynamic_agent_registration():
    """Test that agents can be registered dynamically."""
    from src.agents.registry import AgentRegistry
    from src.agents.base import BaseAgent, AgentResult
    from src.api.schemas import AgentRole

    class CustomAgent(BaseAgent):
        def __init__(self):
            super().__init__("custom", AgentRole.DEVELOPER, "gpt-4")

        async def execute(self, input):
            return AgentResult(output="custom output")

    registry = AgentRegistry()
    registry.register("custom", CustomAgent())

    orchestrator = AgentOrchestrator(registry)
    input_data = AgentInput(task="test")

    result = await orchestrator.execute(input_data, "custom")

    assert result.output == "custom output"
    assert "custom" in orchestrator.available_agents()
```

**Step 2: Run integration tests**

Run: `pytest tests/integration/test_agent_workflow.py -v`
Expected: All tests PASS

**Step 3: Commit**

```bash
git add tests/integration/test_agent_workflow.py
git commit -m "test(integration): add agent workflow integration tests

Add comprehensive integration tests covering all agents
and dynamic registration capabilities.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 10: Run full test suite and verify

**Step 1: Run all tests**

Run: `pytest tests/ -v --cov=src/agents`

Expected: All tests PASS with coverage report

**Step 2: Verify all agent types are available**

Run: `python -c "from src.agents.orchestrator import AgentOrchestrator; from src.api.schemas import AgentRole; o = AgentOrchestrator(); print('Agents:', o.available_agents()); print('Roles:', [r.value for r in AgentRole])"`

Expected: All 6 agent types and 6 enum values

**Step 3: Final commit**

```bash
git add .
git commit -m "chore: finalize agent registration system implementation

All new agents (Tester, Reviewer, DevOps, Analyst) implemented
and registered. Full test suite passing.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

## Summary

This implementation plan adds:
- **AgentRegistry**: Flexible agent management system
- **4 New Agents**: Tester, Reviewer, DevOps, Analyst
- **Updated Orchestrator**: Uses registry for agent lookup
- **Comprehensive Tests**: Unit and integration tests

Total commits: 10
Estimated implementation time: 2-3 hours
