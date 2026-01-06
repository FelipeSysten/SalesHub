
import React, { useState, useEffect } from 'react';
import { Save, Target, BarChart3, TrendingUp, Building, AlertCircle, Users, Calendar, Sparkles, X } from 'lucide-react';
import { SaleRecord, Collaborator } from '../types';
import { storageService } from '../services/storageService';

interface SalesFormProps {
  onSuccess: () => void;
  onCancel?: () => void;
  editRecord?: SaleRecord | null;
}

export const SalesForm: React.FC<SalesFormProps> = ({ onSuccess, editRecord, onCancel }) => {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [simplifiedMode, setSimplifiedMode] = useState(false);
  const [formData, setFormData] = useState({
    collaborator_id: '',
    entry_date: new Date().toISOString().split('T')[0],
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
    
    if (editRecord) {
      setFormData({
        collaborator_id: editRecord.collaborator_id,
        entry_date: new Date(editRecord.timestamp).toISOString().split('T')[0],
        individual_goal: editRecord.individual_goal,
        achieved_value: editRecord.achieved_value,
        rejection_rate: editRecord.rejection_rate,
        discount_rate: editRecord.discount_rate,
        individual_projection: editRecord.individual_projection,
        unit_goal: editRecord.unit_goal,
        growth_rate: editRecord.growth_rate,
      });
    }
  }, [editRecord]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.collaborator_id) {
      setErrorMessage("Por favor, selecione um colaborador.");
      return;
    }
    setLoading(true);
    setErrorMessage(null);

    let result;
    if (editRecord) {
      result = await storageService.updateRecord(editRecord.id, formData);
    } else {
      result = await storageService.saveRecord(formData);
    }
    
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
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className={`w-1.5 h-8 ${editRecord ? 'bg-amber-500' : 'bg-blue-600'} rounded-full`} />
            {editRecord ? 'Editar Lançamento' : 'Novo Lançamento'}
          </h2>
          <p className="text-slate-500">
            {editRecord 
              ? `Alterando os dados do colaborador ${editRecord.collaborators?.name}` 
              : 'Registre os resultados de performance diários.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSimplifiedMode(!simplifiedMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              simplifiedMode 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sparkles size={16} />
            {simplifiedMode ? 'Modo Completo' : 'Lançamento Rápido'}
          </button>
          
          {editRecord && (
            <button
              onClick={onCancel}
              className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={24} />
            </button>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700">
          <AlertCircle className="shrink-0 mt-0.5" size={20} />
          <p className="text-sm font-medium">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="p-8 space-y-10">
          <div className={`grid grid-cols-1 ${simplifiedMode ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-8`}>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Users size={14} className="text-blue-500" /> Colaborador
              </label>
              <select
                required
                name="collaborator_id"
                value={formData.collaborator_id}
                onChange={handleChange}
                disabled={!!editRecord}
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all bg-slate-50 font-medium disabled:opacity-50"
              >
                <option value="">Selecione...</option>
                {collaborators.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={14} className="text-blue-500" /> Data do Lançamento
              </label>
              <input
                required
                type="date"
                name="entry_date"
                value={formData.entry_date}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all bg-slate-50 font-medium"
              />
            </div>
            {!simplifiedMode && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Building size={14} className="text-blue-500" /> Meta da Unidade
                </label>
                <input
                  required
                  type="number"
                  name="unit_goal"
                  value={formData.unit_goal}
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none bg-slate-50 font-medium"
                />
              </div>
            )}
          </div>

          <div className="h-px bg-slate-100" />

          <div className={`grid grid-cols-1 ${simplifiedMode ? 'md:grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'} gap-8`}>
            {!simplifiedMode && (
              <div className="p-6 rounded-[2rem] bg-blue-50/50 border border-blue-100 space-y-3">
                <label className="text-xs font-bold text-blue-600 uppercase tracking-widest flex items-center gap-2">
                  <Target size={14} /> Meta Individual
                </label>
                <input
                  required
                  type="number"
                  name="individual_goal"
                  value={formData.individual_goal}
                  onChange={handleChange}
                  className="w-full bg-transparent text-2xl font-black text-blue-900 outline-none"
                  placeholder="0.00"
                />
              </div>
            )}
            
            <div className={`p-6 rounded-[2rem] bg-emerald-50/50 border border-emerald-100 space-y-3 ring-4 ring-emerald-500/10 ${simplifiedMode ? 'max-w-md mx-auto w-full' : ''}`}>
              <label className="text-xs font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                <BarChart3 size={14} /> Valor Alcançado (Realizado)
              </label>
              <input
                required
                type="number"
                name="achieved_value"
                value={formData.achieved_value}
                onChange={handleChange}
                autoFocus
                className="w-full bg-transparent text-2xl font-black text-emerald-900 outline-none"
                placeholder="0.00"
              />
            </div>
            
            {!simplifiedMode && (
              <div className="p-6 rounded-[2rem] bg-violet-50/50 border border-violet-100 space-y-3">
                <label className="text-xs font-bold text-violet-600 uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp size={14} /> Projeção Final
                </label>
                <input
                  required
                  type="number"
                  name="individual_projection"
                  value={formData.individual_projection}
                  onChange={handleChange}
                  className="w-full bg-transparent text-2xl font-black text-violet-900 outline-none"
                  placeholder="0.00"
                />
              </div>
            )}
          </div>

          {!simplifiedMode && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-top-2">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Rejeição (%)</label>
                <input required type="number" step="0.01" name="rejection_rate" value={formData.rejection_rate} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all font-bold text-red-600" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Desconto (%)</label>
                <input required type="number" step="0.01" name="discount_rate" value={formData.discount_rate} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all font-bold text-amber-600" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Crescimento (%)</label>
                <input required type="number" step="0.01" name="growth_rate" value={formData.growth_rate} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-emerald-600" />
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-50 px-8 py-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-400 font-medium text-center md:text-left">
            {simplifiedMode 
              ? "Lançamento rápido: os campos ocultos serão preenchidos com os valores atuais ou zero."
              : "Preencha todos os indicadores para uma análise de performance mais precisa."}
          </p>
          <div className="flex gap-4">
            {editRecord && (
              <button
                type="button"
                onClick={onCancel}
                className="px-8 py-4 rounded-2xl font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-all"
              >
                CANCELAR
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-white shadow-xl transition-all active:scale-95 ${
                editRecord 
                  ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20' 
                  : 'bg-slate-900 hover:bg-blue-600 shadow-slate-900/10'
              } disabled:bg-slate-300`}
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white animate-spin rounded-full" /> : <Save size={20} />}
              {editRecord ? 'ATUALIZAR DADOS' : 'FINALIZAR LANÇAMENTO'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
