import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Loader2, Menu } from 'lucide-react';

import Auth from './pages/Auth';
import { Sidebar, TabKey } from './components/Sidebar';

// Stub components (will be created next)
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import UsersStoresDelivery from './pages/UsersStoresDelivery';
import Finance from './pages/Finance';
import SettingsAI from './pages/SettingsAI';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [currentTab, setCurrentTab] = useState<TabKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard': return <Dashboard />;
      case 'orders': return <Orders />;
      case 'users': return <UsersStoresDelivery type="users" />;
      case 'stores': return <UsersStoresDelivery type="stores" />;
      case 'delivery': return <UsersStoresDelivery type="delivery" />;
      case 'finance': return <Finance />;
      case 'map': return <SettingsAI type="map" />;
      case 'ai': return <SettingsAI type="ai" />;
      case 'settings': return <SettingsAI type="settings" />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-slate-50">
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden lg:pl-64">
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 lg:hidden flex items-center px-4 h-16">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-500 hover:text-slate-700"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="ml-4 text-lg font-semibold text-slate-900">
            MediHub Admin
          </div>
        </header>

        <main className="flex-1 overflow-y-auto flex flex-col items-stretch">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
