export type AgentRole = 'developer' | 'designer' | 'analyst' | 'manager';

export type AgentStatus = 'idle' | 'working' | 'error';

export type AgentModel = 'claude-opus' | 'claude-sonnet' | 'claude-haiku' | 'gpt-4' | 'local';

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  status: AgentStatus;
  currentTask?: string;
  model: AgentModel;
  capabilities: string[];
}

export interface Task {
  id: string;
  type: 'code' | 'design' | 'analysis' | 'automation';
  assignedTo: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  description: string;
}
