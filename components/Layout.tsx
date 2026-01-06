
import React from 'react';
import { LayoutDashboard, FileEdit, PhoneCall, TrendingUp, Users } from 'lucide-react';
import { ViewType } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: ViewType;
  onNavigate: (view: ViewType) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onNavigate }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col sticky top-0 md:h-screen z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <PhoneCall size={24} />
          </div>
          <h1 className="font-bold text-xl tracking-tight leading-none">
            SalesHub <span className="block text-xs font-normal text-slate-400">Call-Center Edition</span>
          </h1>
        </div>

        <nav className="flex-1 mt-4 px-3 space-y-1">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeView === 'dashboard' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboard</span>
          </button>
          
          <button
            onClick={() => onNavigate('collaborators')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeView === 'collaborators' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Users size={20} />
            <span className="font-medium">Colaboradores</span>
          </button>

          <button
            onClick={() => onNavigate('form')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeView === 'form' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            <FileEdit size={20} />
            <span className="font-medium">Novo Registro</span>
          </button>
        </nav>
      </aside>

      <main className="flex-1 bg-slate-50 p-4 md:p-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
