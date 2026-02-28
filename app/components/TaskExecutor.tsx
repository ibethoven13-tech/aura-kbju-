'use client';

import { useState } from 'react';

interface TaskExecutorProps {
  onTaskComplete?: (result: any) => void;
}

export function TaskExecutor({ onTaskComplete }: TaskExecutorProps) {
  const [task, setTask] = useState('');
  const [agentType, setAgentType] = useState<'developer' | 'designer'>('developer');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const executeTask = async () => {
    if (!task.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/tasks/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, agentType }),
      });

      const data = await response.json();
      setResult(data);
      onTaskComplete?.(data);
    } catch (error) {
      setResult({ error: 'Failed to execute task' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold mb-4">Execute Task</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Agent Type
          </label>
          <select
            value={agentType}
            onChange={(e) => setAgentType(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="developer">Developer Agent</option>
            <option value="designer">Designer Agent</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Task
          </label>
          <textarea
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Describe what you want the agent to do..."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        <button
          onClick={executeTask}
          disabled={loading || !task.trim()}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300"
        >
          {loading ? 'Executing...' : 'Execute Task'}
        </button>

        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h3 className="font-medium mb-2">Result:</h3>
            <pre className="text-sm whitespace-pre-wrap overflow-auto max-h-96">
              {result.output || JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
