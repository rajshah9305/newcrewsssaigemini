import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import InputForm, { InputFormRef } from './components/InputForm';
import AgentWorkflow from './components/AgentWorkflow';
import CodeViewer from './components/CodeViewer';
import AppPreview from './components/AppPreview';
import HeroSection from './components/HeroSection';
import type { SessionState, StatusUpdateData, TaskCompleteData, CodeGeneratedData, CrewCompleteData, ErrorData, WarningData } from './types';

const useDarkMode = () => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDark));
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return [isDark, setIsDark] as const;
};

const API_BASE = '/api';
const SOCKET_URL = 'http://localhost:8000';

function App() {
  const [session, setSession] = useState<SessionState>({ id: undefined, status: 'idle', message: '', progress: [], agents: [], codeFiles: {} });
  const [loading, setLoading] = useState(false);
  const [isDark, setIsDark] = useDarkMode();
  const requirementsRef = useRef<InputFormRef>(null);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket'],
      path: '/socket.io/',
    });

    newSocket.on('connect', () => {
      console.log('Socket connected');
    });

    newSocket.on('status_update', (data: StatusUpdateData) => {
      setSession(prev => ({ ...prev, ...data, status: (data.status || prev.status) as SessionState['status'], message: data.message || prev.message }));
      if (data.session_id) {
        newSocket.emit('join_session', { session_id: data.session_id });
      }
    });

    newSocket.on('task_complete', (data: TaskCompleteData) => {
      setSession(prev => ({
        ...prev,
        agents: [...prev.agents, { name: data.agent, output: data.output }],
        message: `Agent ${data.agent} completed task`
      }));
    });

    newSocket.on('code_generated', async (data: CodeGeneratedData) => {
      const previewUrl = `http://localhost:8000/generated_apps/${data.session_id}/${data.file}`;
      try {
        const response = await fetch(previewUrl);
        const content = await response.text();
        setSession(prev => ({
          ...prev,
          codeFiles: { ...prev.codeFiles, [data.file]: content }
        }));
      } catch (err) {
        setSession(prev => ({
          ...prev,
          codeFiles: { ...prev.codeFiles, [data.file]: `Generated: ${data.file} (Content fetch failed)` }
        }));
      }
    });

    newSocket.on('crew_complete', (data: CrewCompleteData) => {
      setSession(prev => ({ ...prev, status: 'completed', result: data.result }));
    });

    newSocket.on('error', (data: ErrorData) => {
      setSession(prev => ({ ...prev, status: 'error', error: data.error }));
      setLoading(false);
    });

    newSocket.on('warning', (data: WarningData) => {
      console.warn(data.message);
    });


    return () => {
      newSocket.close();
    };
  }, []);

  const handleSubmit = async (requirements: string) => {
    if (!requirements.trim() || loading) return;
    setLoading(true);
    setSession({ id: undefined, status: 'started', message: 'Submitting...', progress: [], agents: [], codeFiles: {} });

    try {
      const response = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: requirements }),
      });

      if (!response.ok) throw new Error('API request failed');

      const { session_id } = await response.json();
      setSession(prev => ({ ...prev, id: session_id, status: 'started' }));
    } catch (err) {
      setSession({ id: undefined, status: 'error', message: 'Failed to start generation', progress: [], agents: [], codeFiles: {}, error: (err as Error).message });
      setLoading(false);
    }

    if (requirementsRef.current) {
      requirementsRef.current.focus();
    }
  };

  const resetSession = () => {
    setSession({ id: undefined, status: 'idle', message: '', progress: [], agents: [], codeFiles: {} });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      {/* Hero Section */}
      <HeroSection />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 shadow-soft">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <h1 className="text-xl font-bold text-neutral-900 dark:text-white">Multi-Agent Code Generator</h1>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsDark(!isDark)}
              className="group relative p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all duration-200 focus-ring"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <div className="w-5 h-5 flex items-center justify-center">
                {isDark ? (
                  <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </div>
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                <div className="bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs px-2 py-1 rounded-md whitespace-nowrap">
                  {isDark ? 'Light mode' : 'Dark mode'}
                </div>
              </div>
            </button>
            {session.status !== 'idle' && (
              <button
                onClick={resetSession}
                className="group relative px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-all duration-200 focus-ring shadow-soft hover:shadow-elevated transform hover:scale-105"
              >
                <span className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>New Session</span>
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Status Messages */}
        {session.status === 'error' && (
          <div className="mb-8 p-4 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-xl shadow-soft animate-slide-up">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-error-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-error-800 dark:text-error-200">Error</h3>
                <p className="text-error-700 dark:text-error-300">{session.error || 'An error occurred'}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Input Panel */}
          <div className="md:col-span-1 animate-fade-in">
            <div className="bg-white dark:bg-neutral-800 p-8 rounded-2xl shadow-elevated border border-neutral-200 dark:border-neutral-700 hover:shadow-floating transition-all duration-300 group">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Enter Requirements</h2>
              </div>
              <InputForm onSubmit={handleSubmit} disabled={loading} ref={requirementsRef} />
              {loading && (
                <div className="flex justify-center items-center mt-6 p-4">
                  <div className="relative">
                    <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-8 h-8 border-3 border-transparent border-r-success-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
                  </div>
                  <span className="ml-3 text-neutral-600 dark:text-neutral-400 font-medium">Generating...</span>
                </div>
              )}
              <div className="mt-4 space-y-2">
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {session.message}
                </p>
                {session.id && (
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                      Session: {session.id}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Workflow Panel */}
          <div className="md:col-span-1 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="bg-white dark:bg-neutral-800 p-8 rounded-2xl shadow-elevated border border-neutral-200 dark:border-neutral-700 hover:shadow-floating transition-all duration-300 group">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Agent Workflow</h2>
              </div>
              <AgentWorkflow agents={session.agents} status={session.status} />
            </div>
          </div>

          {/* Code Viewer Panel */}
          <div className="md:col-span-1 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="bg-white dark:bg-neutral-800 p-8 rounded-2xl shadow-elevated border border-neutral-200 dark:border-neutral-700 hover:shadow-floating transition-all duration-300 group">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-success-500 to-success-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Generated Code</h2>
              </div>
              <CodeViewer files={session.codeFiles} sessionId={session.id} />
            </div>
          </div>

          {/* Live Preview - Full width below */}
          {session.status === 'completed' && (
            <div className="col-span-full mt-8 animate-scale-in">
              <div className="bg-white dark:bg-neutral-800 p-8 rounded-2xl shadow-elevated border border-neutral-200 dark:border-neutral-700">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-warning-500 to-warning-600 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                    <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Live App Preview</h2>
                  </div>
                  <button
                    onClick={async () => {
                      if (session.id) {
                        const response = await fetch(`/export/${session.id}`);
                        if (response.ok) {
                          const blob = await response.blob();
                          const url = window.URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `generated_app_${session.id}.zip`;
                          document.body.appendChild(a);
                          a.click();
                          a.remove();
                          window.URL.revokeObjectURL(url);
                        } else {
                          alert('Export failed');
                        }
                      }
                    }}
                    className="group flex items-center space-x-2 px-6 py-3 bg-success-600 hover:bg-success-700 text-white rounded-xl font-semibold transition-all duration-200 focus-ring shadow-soft hover:shadow-elevated transform hover:scale-105"
                  >
                    <svg className="w-4 h-4 group-hover:animate-bounce-gentle" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>Download ZIP</span>
                  </button>
                </div>
                <AppPreview sessionId={session.id || ''} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
