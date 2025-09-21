import React from 'react';
import { SessionState } from '../types';

interface AgentWorkflowProps {
  agents: SessionState['agents'];
  status: SessionState['status'];
}

const AgentWorkflow: React.FC<AgentWorkflowProps> = ({ agents, status }) => {
  const agentNames = [
    'Requirements Analyzer',
    'System Architect',
    'Frontend Engineer',
    'Backend Engineer',
    'Integration Tester',
    'Preview Generator'
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin">
        {agentNames.map((name, index) => {
          const isActive = status === 'running' && index < agents.length;
          const isCompleted = agents.find(a => a.name === name);
          const isPending = status === 'started' || (status === 'running' && index >= agents.length);

          return (
            <div key={name} className="group relative">
              <div className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                isCompleted
                  ? 'bg-success-50 dark:bg-success-900/20 border-success-200 dark:border-success-800 shadow-soft'
                  : isActive
                  ? 'bg-warning-50 dark:bg-warning-900/20 border-warning-200 dark:border-warning-800 shadow-soft animate-pulse'
                  : 'bg-neutral-50 dark:bg-neutral-700/50 border-neutral-200 dark:border-neutral-600 hover:border-neutral-300 dark:hover:border-neutral-500'
              }`}>
                <div className="flex items-center space-x-4">
                  <div className={`relative w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    isPending
                      ? 'bg-neutral-300 dark:bg-neutral-600 text-neutral-600 dark:text-neutral-300'
                      : isActive
                      ? 'bg-warning-500 text-white shadow-glow'
                      : 'bg-success-500 text-white shadow-glow'
                  }`}>
                    {isPending ? (
                      <div className="flex space-x-1">
                        <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    ) : isActive ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle>
                        <path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-900 dark:text-white">{name}</span>
                    {isCompleted && (
                      <div className="text-xs text-success-600 dark:text-success-400 mt-1">
                        ✓ Completed
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-bold px-2 py-1 rounded-full ${
                    isPending
                      ? 'bg-neutral-200 dark:bg-neutral-600 text-neutral-600 dark:text-neutral-300'
                      : isActive
                      ? 'bg-warning-200 dark:bg-warning-800 text-warning-800 dark:text-warning-200'
                      : 'bg-success-200 dark:bg-success-800 text-success-800 dark:text-success-200'
                  }`}>
                    {isPending ? 'Pending' : isActive ? 'Active' : 'Done'}
                  </div>
                </div>
              </div>

              {/* Progress Line */}
              {index < agentNames.length - 1 && (
                <div className="flex justify-center my-2">
                  <div className={`w-0.5 h-6 rounded-full transition-colors duration-500 ${
                    isCompleted ? 'bg-success-400' : 'bg-neutral-300 dark:bg-neutral-600'
                  }`} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Status Messages */}
      {status === 'running' && (
        <div className="p-4 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl border border-primary-200 dark:border-primary-800 animate-fade-in">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-5 h-5 bg-primary-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-5 h-5 bg-primary-400 rounded-full animate-ping opacity-75"></div>
            </div>
            <p className="font-semibold text-primary-800 dark:text-primary-200">AI agents are working on your app...</p>
          </div>
        </div>
      )}

      {status === 'completed' && (
        <div className="p-4 bg-gradient-to-r from-success-50 to-success-100 dark:from-success-900/20 dark:to-success-800/20 rounded-xl border border-success-200 dark:border-success-800 animate-scale-in">
          <div className="flex items-center space-x-3">
            <div className="w-5 h-5 bg-success-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="font-semibold text-success-800 dark:text-success-200">Generation complete! Your app is ready.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentWorkflow;
