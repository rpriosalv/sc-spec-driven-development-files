export interface AgentRecord {
  id: number;
  name: string;
}

export interface AppointmentRecord {
  id: number;
  agent_id: number;
  title: string;
  notes: string;
  scheduled_for: string;
}

export interface SummaryResponse {
  agents: AgentRecord[];
  ailments: Array<{ id: number; name: string }>;
  therapies: Array<{ id: number; name: string }>;
  appointments: AppointmentRecord[];
}

export interface AppointmentInput {
  agentId: number;
  title: string;
  notes: string;
  scheduledFor: string;
}
