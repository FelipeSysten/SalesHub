
import React, { useMemo, useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, ComposedChart
} from 'recharts';
import { 
  TrendingUp, Users, Target, ShieldAlert, BadgePercent, ArrowUpRight, 
  ArrowDownRight, Trash2, RefreshCcw, AlertCircle 
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { SaleRecord } from '../types';

interface DashboardProps {
  onDataUpdate: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onDataUpdate }) => {
  const [records, setRecords] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = async () => {
    setLoading(true);
    const result = await storageService.getRecords();
    if (result.error) setError(result.error);
    else setRecords(result.data);
    setLoading(false);
  };

  useEffect(() => { fetchRecords(); }, []);

  const metrics = useMemo(() => {
    if (records.length === 0) return null;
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

  const chartData = useMemo(() => {
    return records.map(r => ({
      name: r.collaborators?.name || 'N/A',
      goal: r.individual_goal,
      achieved: r.achieved_value,
      growth: r.growth_rate
    }));
  }, [records]);

  const handleDelete = async (id: string) => {
    if (confirm('Excluir este registro?')) {
      const result = await storageService.deleteRecord(id);
      if (result.success) fetchRecords();
    }
  };

  if (loading) return <div className="flex justify-center py-32"><RefreshCcw className="animate-spin text-blue-500" size={48} /></div>;

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Dashboard Analítico</h2>
          <p className="text-slate-500">Métricas consolidadas de vendas.</p>
        </div>
        <button onClick={fetchRecords} className="p-2 bg-white border rounded-lg hover:text-blue-500"><RefreshCcw size={20} /></button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Vendas" value={`R$ ${metrics?.totalAchieved.toLocaleString()}`} icon={<TrendingUp />} trend="neutral" />
        <StatCard title="Atingimento" value={`${metrics?.attainment.toFixed(1)}%`} icon={<Target />} trend={metrics?.attainment! >= 100 ? 'up' : 'down'} />
        <StatCard title="Rejeição" value={`${metrics?.avgRejection.toFixed(1)}%`} icon={<ShieldAlert />} trend={metrics?.avgRejection! > 10 ? 'down' : 'up'} invertTrend />
        <StatCard title="Crescimento" value={`${metrics?.avgGrowth.toFixed(1)}%`} icon={<ArrowUpRight />} trend={metrics?.avgGrowth! > 0 ? 'up' : 'down'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl border shadow-sm h-[400px]">
          <h3 className="font-bold mb-6">Meta vs Realizado</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip />
              <Bar dataKey="achieved" name="Realizado" fill="#3b82f6" radius={[4,4,0,0]} />
              <Bar dataKey="goal" name="Meta" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-3xl border shadow-sm overflow-auto">
          <h3 className="font-bold mb-6">Últimos Registros</h3>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-400 border-b">
              <th className="pb-3">Colaborador</th>
              <th className="pb-3">% Meta</th>
              <th className="pb-3 text-right">Ações</th>
            </tr></thead>
            <tbody className="divide-y">
              {records.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 font-medium">{r.collaborators?.name}</td>
                  <td className="py-3">{(r.achieved_value / r.individual_goal * 100).toFixed(1)}%</td>
                  <td className="py-3 text-right">
                    <button onClick={() => handleDelete(r.id)} className="text-slate-300 hover:text-red-500"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, trend, invertTrend }: any) => (
  <div className="bg-white p-6 rounded-3xl border shadow-sm">
    <div className="flex justify-between items-center mb-2">
      <div className="p-2 bg-slate-50 rounded-lg text-blue-600">{icon}</div>
      {trend !== 'neutral' && (
        <span className={trend === 'up' ? (invertTrend ? 'text-red-500' : 'text-green-500') : (invertTrend ? 'text-green-500' : 'text-red-500')}>
          {trend === 'up' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
        </span>
      )}
    </div>
    <div className="text-slate-500 text-xs font-semibold uppercase">{title}</div>
    <div className="text-2xl font-bold mt-1">{value}</div>
  </div>
);
