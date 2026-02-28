'use client';

import { Agent } from '@/types/agent';

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const statusColors = {
    idle: 'bg-gray-100 text-gray-800',
    working: 'bg-blue-100 text-blue-800',
    error: 'bg-red-100 text-red-800',
  };

  const roleIcons = {
    developer: '💻',
    designer: '🎨',
    analyst: '📊',
    manager: '👔',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{roleIcons[agent.role]}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{agent.name}</h3>
            <p className="text-sm text-gray-500 capitalize">{agent.role}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[agent.status]}`}>
          {agent.status}
        </span>
      </div>

      {agent.currentTask && (
        <div className="mt-3 p-2 bg-gray-50 rounded">
          <p className="text-xs text-gray-600">{agent.currentTask}</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1">
        {agent.capabilities.slice(0, 3).map((cap) => (
          <span
            key={cap}
            className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
          >
            {cap}
          </span>
        ))}
        {agent.capabilities.length > 3 && (
          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
            +{agent.capabilities.length - 3}
          </span>
        )}
      </div>
    </div>
  );
}
