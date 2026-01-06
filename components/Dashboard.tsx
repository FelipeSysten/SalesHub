
import React, { useMemo, useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Cell, PieChart, Pie
} from 'recharts';
import { 
  TrendingUp, Users, Target, ShieldAlert, ArrowUpRight, 
  Pencil, Trash2, RefreshCcw, Calendar, Filter
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { SaleRecord } from '../types';

interface DashboardProps {
  onEdit: (record: SaleRecord) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onEdit }) => {
  const [records, setRecords] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const fetchRecords = async () => {
    setLoading(true);
    const result = await storageService.getRecords(selectedMonth, selectedYear);
    setRecords(result.data);
    setLoading(false);
  };

  useEffect(() => { fetchRecords(); }, [selectedMonth, selectedYear]);

  const metrics = useMemo(() => {
    if (records.length === 0) return { totalAchieved: 0, totalGoal: 0, attainment: 0, avgRejection: 0, avgDiscount: 0, avgGrowth: 0 };
    const totalAchieved = records.reduce((acc, curr) => acc + Number(curr.achieved_value), 0);
    const totalGoal = records.reduce((acc, curr) => acc + Number(curr.individual_goal), 0);
    return {
      totalAchieved,
      totalGoal,
      attainment: totalGoal > 0 ? (totalAchieved / totalGoal) * 100 : 0,
      avgRejection: records.reduce((acc, curr) => acc + Number(curr.rejection_rate), 0) / records.length,
      avgDiscount: records.reduce((acc, curr) => acc + Number(curr.discount_rate), 0) / records.length,
      avgGrowth: records.reduce((acc, curr) => acc + Number(curr.growth_rate), 0) / records.length,
    };
  }, [records]);

  const trendData = useMemo(() => {
    const daily: Record<string, number> = {};
    records.forEach(r => {
      const day = new Date(r.timestamp).getDate();
      daily[day] = (daily[day] || 0) + Number(r.achieved_value);
    });
    return Object.keys(daily).sort((a,b) => Number(a)-Number(b)).map(day => ({
      day: `Dia ${day}`,
      vendas: daily[day]
    }));
  }, [records]);

  const rankingData = useMemo(() => {
    const colabs: Record<string, { achieved: number, goal: number }> = {};
    records.forEach(r => {
      const name = r.collaborators?.name || 'S/N';
      if (!colabs[name]) colabs[name] = { achieved: 0, goal: 0 };
      colabs[name].achieved += Number(r.achieved_value);
      colabs[name].goal += Number(r.individual_goal);
    });
    return Object.entries(colabs).map(([name, data]) => ({
      name,
      attainment: data.goal > 0 ? (data.achieved / data.goal) * 100 : 0,
      achieved: data.achieved
    })).sort((a,b) => b.attainment - a.attainment);
  }, [records]);

  const handleDelete = async (id: string) => {
    if (confirm('Excluir este lançamento histórico?')) {
      const result = await storageService.deleteRecord(id);
      if (result.success) fetchRecords();
    }
  };

  const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-40 gap-4">
      <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-slate-400 font-bold tracking-widest animate-pulse">CARREGANDO HISTÓRICO...</p>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Performance Analítica</h2>
          <p className="text-slate-500 flex items-center gap-2 mt-1">
            <Calendar size={16} className="text-blue-500" />
            Visão histórica do mês de {months[selectedMonth]} de {selectedYear}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
          <Filter size={18} className="text-slate-400 ml-2" />
          <select 
            value={selectedMonth} 
            onChange={e => setSelectedMonth(Number(e.target.value))}
            className="bg-transparent font-bold text-slate-700 outline-none p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {months.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <select 
            value={selectedYear} 
            onChange={e => setSelectedYear(Number(e.target.value))}
            className="bg-transparent font-bold text-slate-700 outline-none p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button 
            onClick={fetchRecords} 
            className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
          >
            <RefreshCcw size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Vendas" value={`R$ ${metrics.totalAchieved.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`} icon={<TrendingUp />} color="blue" />
        <StatCard title="Atingimento Global" value={`${metrics.attainment.toFixed(1)}%`} icon={<Target />} color={metrics.attainment >= 100 ? "emerald" : "amber"} />
        <StatCard title="Média Rejeição" value={`${metrics.avgRejection.toFixed(2)}%`} icon={<ShieldAlert />} color={metrics.avgRejection < 10 ? "emerald" : "red"} />
        <StatCard title="Crescimento Médio" value={`${metrics.avgGrowth.toFixed(2)}%`} icon={<ArrowUpRight />} color={metrics.avgGrowth > 0 ? "emerald" : "red"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-black text-slate-800 tracking-tight text-lg">Evolução das Vendas (Dia a Dia)</h3>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest">Temporal</span>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`R$ ${value.toLocaleString()}`, 'Vendas']}
                />
                <Line type="monotone" dataKey="vendas" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
          <h3 className="font-black text-slate-800 tracking-tight text-lg mb-8">Performance Equipe</h3>
          <div className="space-y-6">
            {rankingData.slice(0, 5).map((colab, idx) => (
              <div key={colab.name} className="flex flex-col gap-2">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] text-white font-black ${idx === 0 ? 'bg-amber-400' : 'bg-slate-200 text-slate-500'}`}>{idx+1}</span>
                    {colab.name}
                  </span>
                  <span className="text-sm font-black text-blue-600">{colab.attainment.toFixed(1)}%</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${colab.attainment >= 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                    style={{ width: `${Math.min(colab.attainment, 100)}%` }}
                  />
                </div>
              </div>
            ))}
            {rankingData.length === 0 && <p className="text-center text-slate-400 py-10">Sem dados no período.</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-black text-slate-800 tracking-tight text-lg">Histórico Detalhado de Lançamentos</h3>
          <span className="text-xs font-bold text-slate-400">{records.length} registros encontrados</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                <th className="px-10 py-5">Data</th>
                <th className="px-10 py-5">Colaborador</th>
                <th className="px-10 py-5 text-center">Meta</th>
                <th className="px-10 py-5 text-center">Realizado</th>
                <th className="px-10 py-5 text-center">% Ating.</th>
                <th className="px-10 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {records.map(r => (
                <tr key={r.id} className="hover:bg-blue-50/30 transition-colors group">
                  <td className="px-10 py-5 font-bold text-slate-500 whitespace-nowrap">
                    {new Date(r.timestamp).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-10 py-5 font-black text-slate-900">{r.collaborators?.name}</td>
                  <td className="px-10 py-5 text-center font-medium text-slate-600">R$ {Number(r.individual_goal).toLocaleString()}</td>
                  <td className="px-10 py-5 text-center font-bold text-emerald-600">R$ {Number(r.achieved_value).toLocaleString()}</td>
                  <td className="px-10 py-5 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${r.achieved_value >= r.individual_goal ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {(r.achieved_value / r.individual_goal * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-10 py-5 text-right flex items-center justify-end gap-2">
                    <button 
                      onClick={() => onEdit(r)}
                      className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                      title="Editar registro"
                    >
                      <Pencil size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(r.id)} 
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      title="Excluir registro"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-10 py-20 text-center text-slate-400 font-medium italic">
                    Nenhum lançamento encontrado para este período.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: any) => {
  const colors: Record<string, string> = {
    blue: "bg-blue-600 shadow-blue-500/20",
    emerald: "bg-emerald-600 shadow-emerald-500/20",
    amber: "bg-amber-500 shadow-amber-500/20",
    red: "bg-red-600 shadow-red-500/20"
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col gap-4 group hover:-translate-y-1 transition-all duration-300">
      <div className={`w-14 h-14 ${colors[color]} text-white rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-12`}>
        {React.cloneElement(icon as React.ReactElement, { size: 28 })}
      </div>
      <div>
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-2xl font-black text-slate-900 tracking-tight">{value}</p>
      </div>
    </div>
  );
};
