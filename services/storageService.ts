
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
      return { data: [], error: e.message };
    }
  },

  saveCollaborator: async (name: string): Promise<{ success: boolean, error: string | null }> => {
    try {
      const { error } = await supabase.from('collaborators').insert([{ name }]);
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },

  deleteCollaborator: async (id: string): Promise<{ success: boolean, error: string | null }> => {
    try {
      const { error } = await supabase.from('collaborators').delete().eq('id', id);
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },

  // Registros de Vendas
  getRecords: async (month?: number, year?: number): Promise<{ data: SaleRecord[], error: string | null }> => {
    try {
      let query = supabase
        .from('sales_records')
        .select('*, collaborators(name)');

      if (month !== undefined && year !== undefined) {
        const startDate = new Date(year, month, 1).toISOString().split('T')[0];
        const endDate = new Date(year, month + 1, 0).toISOString().split('T')[0];
        query = query.gte('timestamp', startDate).lte('timestamp', endDate);
      }

      const { data, error } = await query.order('timestamp', { ascending: false });
      
      if (error) throw error;
      return { data: data || [], error: null };
    } catch (e: any) {
      return { data: [], error: e.message };
    }
  },
  
  saveRecord: async (record: any): Promise<{ success: boolean, error: string | null }> => {
    try {
      const finalRecord = { ...record };
      
      // Converter entry_date em timestamp e remover do objeto final para não dar erro de coluna inexistente no DB
      if (finalRecord.entry_date) {
        finalRecord.timestamp = new Date(finalRecord.entry_date + 'T12:00:00Z').toISOString();
        delete finalRecord.entry_date;
      }
      
      const { error } = await supabase.from('sales_records').insert([finalRecord]);
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },

  updateRecord: async (id: string, record: any): Promise<{ success: boolean, error: string | null }> => {
    try {
      const finalRecord = { ...record };
      
      // Converter entry_date em timestamp e limpar metadados de UI
      if (finalRecord.entry_date) {
        finalRecord.timestamp = new Date(finalRecord.entry_date + 'T12:00:00Z').toISOString();
        delete finalRecord.entry_date;
      }
      
      delete finalRecord.collaborators;
      delete finalRecord.id; // Garantir que o ID não está no payload de update
      
      const { error } = await supabase
        .from('sales_records')
        .update(finalRecord)
        .eq('id', id);
      
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  },

  deleteRecord: async (id: string): Promise<{ success: boolean, error: string | null }> => {
    try {
      const { error } = await supabase.from('sales_records').delete().eq('id', id);
      if (error) throw error;
      return { success: true, error: null };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  }
};
