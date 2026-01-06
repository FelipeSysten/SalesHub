
import React, { useState, useEffect } from 'react';
import { UserPlus, Users, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { storageService } from '../services/storageService';
import { Collaborator } from '../types';

export const CollaboratorForm: React.FC = () => {
  const [name, setName] = useState('');
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setFetching(true);
    const res = await storageService.getCollaborators();
    if (res.error) {
      setError("Erro ao carregar colaboradores: " + res.error);
    } else {
      setCollaborators(res.data);
    }
    setFetching(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setLoading(true);
    setError(null);
    
    const res = await storageService.saveCollaborator(name);
    if (res.success) {
      setName('');
      await loadData();
    } else {
      setError("Não foi possível cadastrar: " + res.error);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string, collaboratorName: string) => {
    const confirmed = window.confirm(
      `ATENÇÃO: Deseja realmente excluir o colaborador "${collaboratorName}"?\n\n` +
      `Isso removerá também todos os históricos de vendas associados a ele.`
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError(null);

    const res = await storageService.deleteCollaborator(id);
    
    if (res.success) {
      // Remove localmente primeiro para resposta instantânea, depois recarrega
      setCollaborators(prev => prev.filter(c => c.id !== id));
      await loadData();
    } else {
      setError(`Erro ao excluir: ${res.error}. Verifique se há permissão ou registros vinculados.`);
      // Scroll para o topo para ver o erro
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    setDeletingId(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Gestão de Colaboradores</h2>
        <p className="text-slate-500">Cadastre a equipe antes de realizar os lançamentos de performance.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700 animate-in fade-in zoom-in duration-300">
          <AlertCircle className="shrink-0 mt-0.5" size={20} />
          <div className="flex-1">
            <p className="text-sm font-bold">Ops! Algo deu errado</p>
            <p className="text-sm opacity-90">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 transition-colors">
            &times;
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative group">
          <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome completo do colaborador"
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          />
        </div>
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:bg-slate-400 flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md hover:shadow-lg"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <UserPlus size={20} />}
          Cadastrar
        </button>
      </form>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 font-bold text-slate-700 flex justify-between items-center">
          <span className="flex items-center gap-2">
            <Users size={18} className="text-slate-400" />
            Colaboradores Ativos
          </span>
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-black">
            {collaborators.length}
          </span>
        </div>
        
        <div className="divide-y divide-slate-100">
          {fetching && collaborators.length === 0 ? (
            <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-3">
               <Loader2 className="animate-spin text-blue-500" size={40} />
               <p className="font-medium">Sincronizando equipe...</p>
            </div>
          ) : collaborators.length === 0 ? (
            <div className="p-16 text-center text-slate-400">
               <Users size={48} className="mx-auto mb-4 opacity-20" />
               <p>Nenhum colaborador cadastrado ainda.</p>
            </div>
          ) : (
            collaborators.map(c => (
              <div 
                key={c.id} 
                className={`px-6 py-4 flex justify-between items-center hover:bg-slate-50 transition-all group ${deletingId === c.id ? 'opacity-50 grayscale' : ''}`}
              >
                <div className="flex flex-col">
                  <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{c.name}</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">ID: {c.id.split('-')[0]}...</span>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="hidden sm:flex flex-col items-end mr-2">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Desde</span>
                    <span className="text-xs text-slate-600">
                      {new Date(c.created_at!).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  
                  <button 
                    onClick={() => handleDelete(c.id, c.name)}
                    disabled={deletingId !== null}
                    className="p-3 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all disabled:opacity-30"
                    title="Excluir Colaborador"
                  >
                    {deletingId === c.id ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <Trash2 size={20} />
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
        <AlertCircle className="text-blue-500 shrink-0 mt-0.5" size={18} />
        <p className="text-xs text-blue-700 leading-relaxed">
          <strong>Dica:</strong> A exclusão de um colaborador é permanente e afetará todos os relatórios do Dashboard que utilizam os dados deste integrante.
        </p>
      </div>
    </div>
  );
};
