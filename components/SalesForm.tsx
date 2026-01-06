
import React, { useState, useEffect } from 'react';
import { Save, Target, BarChart3, Percent, TrendingUp, Building, AlertCircle, Users } from 'lucide-react';
import { SaleRecord, Collaborator } from '../types';
import { storageService } from '../services/storageService';

interface SalesFormProps {
  onSuccess: () => void;
}

export const SalesForm: React.FC<SalesFormProps> = ({ onSuccess }) => {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [formData, setFormData] = useState<Omit<SaleRecord, 'id' | 'timestamp' | 'collaborators'>>({
    collaborator_id: '',
    individual_goal: 0,
    achieved_value: 0,
    rejection_rate: 0,
    discount_rate: 0,
    individual_projection: 0,
    unit_goal: 0,
    growth_rate: 0,
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    storageService.getCollaborators().then(res => setCollaborators(res.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.collaborator_id) {
      setErrorMessage("Por favor, selecione um colaborador.");
      return;
    }
    setLoading(true);
    setErrorMessage(null);

    const result = await storageService.saveRecord(formData);
    
    setLoading(false);
    if (result.success) {
      onSuccess();
    } else {
      setErrorMessage(result.error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Novo Registro de Performance</h2>
        <p className="text-slate-500 mt-2">Selecione o colaborador e preencha os indicadores.</p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700">
          <AlertCircle className="shrink-0 mt-0.5" size={20} />
          <p className="text-sm font-medium">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Users size={16} /> Colaborador
              </label>
              <select
                required
                name="collaborator_id"
                value={formData.collaborator_id}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
              >
                <option value="">Selecione um colaborador...</option>
                {collaborators.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Building size={16} /> Meta da Unidade
              </label>
              <input
                required
                type="number"
                name="unit_goal"
                value={formData.unit_goal}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Target size={16} /> Valor da Meta
              </label>
              <input
                required
                type="number"
                name="individual_goal"
                value={formData.individual_goal}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <BarChart3 size={16} /> Valor Alcançado
              </label>
              <input
                required
                type="number"
                name="achieved_value"
                value={formData.achieved_value}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <TrendingUp size={16} /> Projeção
              </label>
              <input
                required
                type="number"
                name="individual_projection"
                value={formData.individual_projection}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2 text-red-600">
              <label className="text-sm font-semibold flex items-center gap-2">Rejeição (%)</label>
              <input required type="number" step="0.01" name="rejection_rate" value={formData.rejection_rate} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-red-100 focus:ring-2 focus:ring-red-500 outline-none" />
            </div>
            <div className="space-y-2 text-blue-600">
              <label className="text-sm font-semibold flex items-center gap-2">Desconto (%)</label>
              <input required type="number" step="0.01" name="discount_rate" value={formData.discount_rate} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-blue-100 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="space-y-2 text-green-600">
              <label className="text-sm font-semibold flex items-center gap-2">Crescimento (%)</label>
              <input required type="number" step="0.01" name="growth_rate" value={formData.growth_rate} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-green-100 focus:ring-2 focus:ring-green-500 outline-none" />
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-8 py-6 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 shadow-lg"
          >
            <Save size={20} />
            {loading ? 'Salvando...' : 'Salvar Registro'}
          </button>
        </div>
      </form>
    </div>
  );
};
