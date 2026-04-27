import React from 'react';
import { Settings, Map as MapIcon, Zap, MapPin, Tag, Shield, Database } from 'lucide-react';
import { cn } from '../lib/utils';
import MapComponent from '../components/MapComponent';

export default function SettingsAI({ type }: { type: 'map' | 'ai' | 'settings' }) {
  
  if (type === 'map') {
    return (
      <div className="p-6 lg:p-8 flex-1 flex flex-col min-h-[500px]">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Live Map & Tracking</h1>
          <p className="text-slate-500">Service areas and live tracking map</p>
        </div>
        <div className="flex-1 rounded-xl overflow-hidden relative">
           <MapComponent />
        </div>
      </div>
    );
  }

  if (type === 'ai') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">AI Analytics & Insights</h1>
          <p className="text-slate-500">Automated intelligence for your delivery network</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-4">
               <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Zap size={24} /></div>
               <h3 className="text-lg font-bold text-slate-800">Smart Routing Suggestions</h3>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Based on the last 7 days of data, average delivery times in <strong>Andheri West</strong> can be improved by 14% by deploying 2 more riders during peak hours (6 PM - 9 PM).
            </p>
            <button className="mt-4 text-purple-600 font-medium text-sm hover:underline">Apply Configuration</button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-4">
               <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Tag size={24} /></div>
               <h3 className="text-lg font-bold text-slate-800">AI Marketing & Offers</h3>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              User retention dropped 3% this week. Recommendation: Generate a 10% OFF coupon targeting users who haven't ordered in 30 days.
            </p>
            <button className="mt-4 text-blue-600 font-medium text-sm hover:underline">Draft AI Campaign</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
        <p className="text-slate-500">Configure core platform behavior</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2 font-semibold">
            <Shield className="text-slate-400" size={18} /> Admin Access
          </div>
          <div className="p-6 space-y-4">
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Platform Commission (%)</label>
               <input type="number" defaultValue={10} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
             </div>
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Base Delivery Charge (₹)</label>
               <input type="number" defaultValue={40} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
             </div>
             <button className="w-full bg-slate-900 text-white rounded py-2 text-sm font-medium hover:bg-slate-800">Save Changes</button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2 font-semibold">
            <MapPin className="text-slate-400" size={18} /> Service Areas
          </div>
          <div className="p-6 space-y-4">
             <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Mumbai</span>
                <input type="checkbox" defaultChecked className="h-4 w-4 text-blue-600" />
             </div>
             <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Delhi NCR</span>
                <input type="checkbox" defaultChecked className="h-4 w-4 text-blue-600" />
             </div>
             <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Bangalore</span>
                <input type="checkbox" className="h-4 w-4 text-blue-600" />
             </div>
             <button className="text-blue-600 text-sm font-medium hover:underline mt-2">+ Add City</button>
          </div>
        </div>
      </div>
      
      <div className="bg-red-50 rounded-xl border border-red-200 p-6">
         <h3 className="text-red-800 font-bold mb-2 flex items-center gap-2"><Database size={18} /> Developer / Danger Zone</h3>
         <p className="text-red-600 text-sm mb-4">Reset all system data, erase balances, and begin a new monthly cycle.</p>
         <button className="bg-red-600 text-white px-4 py-2 rounded shadow-sm text-sm font-medium hover:bg-red-700">Run Monthly Reset Wipe</button>
      </div>
    </div>
  );
}
