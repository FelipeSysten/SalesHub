
import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { SalesForm } from './components/SalesForm';
import { Dashboard } from './components/Dashboard';
import { CollaboratorForm } from './components/CollaboratorForm';
import { ViewType } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [updateKey, setUpdateKey] = useState(0);

  const handleNavigate = (view: ViewType) => {
    setActiveView(view);
  };

  const handleSuccess = useCallback(() => {
    setActiveView('dashboard');
    setUpdateKey(prev => prev + 1);
  }, []);

  return (
    <Layout activeView={activeView} onNavigate={handleNavigate}>
      {activeView === 'form' && <SalesForm onSuccess={handleSuccess} />}
      {activeView === 'dashboard' && <Dashboard key={updateKey} onDataUpdate={() => setUpdateKey(k => k + 1)} />}
      {activeView === 'collaborators' && <CollaboratorForm />}
    </Layout>
  );
};

export default App;
