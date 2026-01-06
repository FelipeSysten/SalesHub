
import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { SalesForm } from './components/SalesForm';
import { Dashboard } from './components/Dashboard';
import { CollaboratorForm } from './components/CollaboratorForm';
import { ViewType, SaleRecord } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [editingRecord, setEditingRecord] = useState<SaleRecord | null>(null);
  const [updateKey, setUpdateKey] = useState(0);

  const handleNavigate = (view: ViewType) => {
    setActiveView(view);
    if (view !== 'form') {
      setEditingRecord(null);
    }
  };

  const handleEdit = (record: SaleRecord) => {
    setEditingRecord(record);
    setActiveView('form');
  };

  const handleSuccess = useCallback(() => {
    setActiveView('dashboard');
    setEditingRecord(null);
    setUpdateKey(prev => prev + 1);
  }, []);

  return (
    <Layout activeView={activeView} onNavigate={handleNavigate}>
      {activeView === 'form' && (
        <SalesForm 
          onSuccess={handleSuccess} 
          editRecord={editingRecord} 
          onCancel={() => handleNavigate('dashboard')}
        />
      )}
      {activeView === 'dashboard' && (
        <Dashboard 
          key={updateKey} 
          onEdit={handleEdit}
        />
      )}
      {activeView === 'collaborators' && <CollaboratorForm />}
    </Layout>
  );
};

export default App;
