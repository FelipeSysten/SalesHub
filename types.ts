
export interface Collaborator {
  id: string;
  name: string;
  created_at?: string;
}

export interface SaleRecord {
  id: string;
  collaborator_id: string;
  collaborators?: { name: string };
  individual_goal: number;
  achieved_value: number;
  rejection_rate: number;
  discount_rate: number;
  individual_projection: number;
  unit_goal: number;
  growth_rate: number;
  timestamp: string; // ISO string para data e hora
  entry_date: string; // YYYY-MM-DD para filtragem diária fácil
}

export type ViewType = 'form' | 'dashboard' | 'collaborators';
