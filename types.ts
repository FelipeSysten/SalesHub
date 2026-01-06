
export interface Collaborator {
  id: string;
  name: string;
  created_at?: string;
}

export interface SaleRecord {
  id: string;
  collaborator_id: string;
  collaborators?: { name: string }; // Para joins do Supabase
  individual_goal: number;
  achieved_value: number;
  rejection_rate: number;
  discount_rate: number;
  individual_projection: number;
  unit_goal: number;
  growth_rate: number;
  timestamp: string;
}

export type ViewType = 'form' | 'dashboard' | 'collaborators';
