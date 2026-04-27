import React from 'react';
import { 
  Users, Store, Bike, ShoppingBag, DollarSign, Wallet, 
  Map, Settings, BarChart2, Zap, LogOut, ShieldAlert,
  Bell, FileText, Package
} from 'lucide-react';
import { cn } from '../lib/utils';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

export type TabKey = 'dashboard' | 'users' | 'stores' | 'delivery' | 'orders' | 'finance' | 'map' | 'ai' | 'settings';

interface SidebarProps {
  currentTab: TabKey;
  setCurrentTab: (tab: TabKey) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function Sidebar({ currentTab, setCurrentTab, isOpen, setIsOpen }: SidebarProps) {
  const tabs = [
    { key: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { key: 'orders', label: 'Order Management', icon: ShoppingBag },
    { key: 'finance', label: 'Finance & Payouts', icon: DollarSign },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'stores', label: 'Stores', icon: Store },
    { key: 'delivery', label: 'Delivery Boys', icon: Bike },
    { key: 'map', label: 'Live Tracking & Map', icon: Map },
    { key: 'ai', label: 'AI Analytics', icon: Zap },
    { key: 'settings', label: 'Settings & Areas', icon: Settings },
  ] as const;

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-slate-900/50 z-40 lg:hidden transition-opacity",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsOpen(false)}
      />
      
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 transform transition-transform lg:translate-x-0 flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950 font-bold text-xl text-white tracking-tight">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center mr-3">
            <Package size={18} className="text-white" />
          </div>
          MediHub
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    setCurrentTab(tab.key);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                    isActive 
                      ? "bg-blue-600 text-white" 
                      : "hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <Icon className={cn("mr-3 flex-shrink-0 h-5 w-5", isActive ? "text-white" : "text-slate-400")} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white rounded-md transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5 text-slate-400" />
            Sign out
          </button>
        </div>
      </div>
    </>
  );
}
