export interface SessionState {
  id?: string;
  status: 'idle' | 'started' | 'running' | 'completed' | 'error';
  message: string;
  progress: any[];
  agents: any[];
  codeFiles: { [key: string]: string };
  result?: any;
  error?: string;
}

export interface AgentTask {
  name: string;
  output: string;
}

export interface CodeFile {
  filename: string;
  content: string;
}

export interface StatusUpdateData {
  session_id?: string;
  status?: string;
  message?: string;
}

export interface TaskCompleteData {
  agent: string;
  output: string;
}

export interface CodeGeneratedData {
  session_id: string;
  file: string;
}

export interface CrewCompleteData {
  result: any;
}

export interface ErrorData {
  error: string;
}

export interface WarningData {
  message: string;
}
