export interface AgentConfig {
  name: string;
  description: string;
  model: string;
  prompt: string;
  temperature: number;
  permissions: {
    read: string;
    edit: string;
    bash: string;
  };
}

export interface TaskConfig {
  name: string;
  category: string;
  difficulty: string;
  languages: string[];
  prompt: string;
  verification: {
    command: string;
    success_exit: number;
    timeout: number;
  };
}

export interface TaskResult {
  taskName: string;
  category: string;
  passed: boolean;
  duration: number;
  tokens: number;
  error?: string;
}
