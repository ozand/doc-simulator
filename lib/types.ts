export interface Role {
  id: number;
  name: string;
  image_url?: string;
  system_prompt: string;
  created_at: string;
}

export interface Scenario {
  id: number;
  role_id: number;
  title: string;
  situation_text: string;
  goal_text: string;
  created_at: string;
}

export interface Session {
  id: number;
  token: string;
  scenario_id: number;
  created_at: string;
  finished_at?: string;
}

export interface Message {
  id: number;
  session_id: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export interface SessionData {
  session: Session;
  scenario: Scenario;
  role: Role;
  messages: Message[];
}