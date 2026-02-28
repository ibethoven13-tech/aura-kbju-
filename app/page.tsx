'use client';

import { useEffect, useState } from 'react';
import { Agent } from '../types/agent';
import { AgentCard } from './components/AgentCard';
import { TaskExecutor } from './components/TaskExecutor';

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTaskExecutor, setShowTaskExecutor] = useState(false);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = () => {
    fetch('http://localhost:8000/agents')
      .then((res) => res.json())
      .then((data) => {
        setAgents(data.agents);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch agents:', err);
        setLoading(false);
      });
  };

  const handleTaskComplete = () => {
    fetchAgents(); // Refresh agent statuses
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Agent Office</h1>
            <p className="text-gray-600 mt-2">Your team of AI assistants working for you</p>
          </div>
          <button
            onClick={() => setShowTaskExecutor(!showTaskExecutor)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {showTaskExecutor ? 'Close' : 'New Task'}
          </button>
        </div>

        {showTaskExecutor && (
          <div className="mb-8">
            <TaskExecutor onTaskComplete={handleTaskComplete} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </div>
    </main>
  );
}
