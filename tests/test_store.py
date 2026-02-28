from src.api.store import AgentStore
from src.api.schemas import AgentCreate, AgentRole

def test_create_agent():
    store = AgentStore()
    agent = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    assert agent.id is not None
    assert agent.name == "TestAgent"
    assert agent.status == "idle"

def test_get_agent():
    store = AgentStore()
    created = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    retrieved = store.get(created.id)
    assert retrieved.id == created.id

def test_list_agents():
    store = AgentStore()
    store.create(AgentCreate(name="A1", role=AgentRole.DEVELOPER, model="claude-opus"))
    store.create(AgentCreate(name="A2", role=AgentRole.DESIGNER, model="claude-sonnet"))
    agents = store.list()
    # 4 default agents + 2 created agents = 6 total
    assert len(agents) == 6

def test_update_agent_status():
    store = AgentStore()
    agent = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    updated = store.update_status(agent.id, "working")
    assert updated.status == "working"

def test_delete_agent():
    store = AgentStore()
    agent = store.create(AgentCreate(
        name="TestAgent",
        role=AgentRole.DEVELOPER,
        model="claude-opus"
    ))
    store.delete(agent.id)
    assert store.get(agent.id) is None
