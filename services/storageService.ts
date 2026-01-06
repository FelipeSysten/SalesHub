
import { SaleRecord, Collaborator } from '../types';
import { supabase } from '../lib/supabase';

export const storageService = {
  // Colaboradores
  getCollaborators: async (): Promise<{ data: Collaborator[], error: string | null }> => {
    try {
      const { data, error } = await supabase.from('collaborators').select('*').order('name');
      if (error) throw error;
      return { data: data || [], error: null };
    } catch (e: any) {
      console.error("Erro ao buscar colaboradores:", e);
      return { data: [], error: e.message };
    }
  },

  saveCollaborator: async (name: string): Promise<{ success: boolean, error: string | null }> => {
    try {
      const { error } = await supabase.from('collaborators').insert([{ name }]);
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      console.error("Erro ao salvar colaborador:", e);
      return { success: false, error: e.message };
    }
  },

  deleteCollaborator: async (id: string): Promise<{ success: boolean, error: string | null }> => {
    try {
      // Tenta excluir o colaborador pelo ID
      const { error, status } = await supabase
        .from('collaborators')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error("Erro Supabase na exclusão:", error);
        return { success: false, error: error.message };
      }

      // No Supabase, se o RLS bloquear ou se a linha não existir, o erro pode ser nulo mas o status é 204.
      // Se houver erro de foreign key, ele cairá no bloco acima.
      return { success: true, error: null };
    } catch (e: any) {
      console.error("Erro inesperado na exclusão:", e);
      return { success: false, error: e.message };
    }
  },

  // Registros de Vendas
  getRecords: async (): Promise<{ data: SaleRecord[], error: string | null }> => {
    try {
      const { data, error } = await supabase
        .from('sales_records')
        .select('*, collaborators(name)')
        .order('timestamp', { ascending: false });
      
      if (error) throw error;
      return { data: data || [], error: null };
    } catch (e: any) {
      console.error("Erro ao buscar registros:", e);
      return { data: [], error: e.message };
    }
  },
  
  saveRecord: async (record: Omit<SaleRecord, 'id' | 'timestamp' | 'collaborators'>): Promise<{ success: boolean, error: string | null }> => {
    try {
      const { error } = await supabase.from('sales_records').insert([record]);
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      console.error("Erro ao salvar registro:", e);
      return { success: false, error: e.message };
    }
  },

  deleteRecord: async (id: string): Promise<{ success: boolean, error: string | null }> => {
    try {
      const { error } = await supabase.from('sales_records').delete().eq('id', id);
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      console.error("Erro ao excluir registro:", e);
      return { success: false, error: e.message };
    }
  }
};
