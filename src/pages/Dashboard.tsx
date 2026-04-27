import React, { useState, useEffect } from 'react';
import { 
  Users, ShoppingCart, DollarSign, Store, TrendingUp, Bike, Activity 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

function StatCard({ title, value, icon: Icon, trend }: any) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
          <Icon size={24} />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <TrendingUp className="text-emerald-500 mr-2" size={16} />
          <span className="text-emerald-500 font-medium">{trend}%</span>
          <span className="text-slate-500 ml-2">vs last month</span>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    users: 0,
    orders: 0,
    earnings: 0,
    stores: 0,
    deliveryBoys: 0,
    codCollected: 0,
    codVerified: 0,
    pendingCod: 0,
  });
  
  const [chartData, setChartData] = useState<any[]>([
    { name: 'Mon', orders: 0, earnings: 0 },
    { name: 'Tue', orders: 0, earnings: 0 },
    { name: 'Wed', orders: 0, earnings: 0 },
  ]);

  useEffect(() => {
    // Only simple listeners so we don't break Firebase rules if not configured yet
    const unsubs = [
      onSnapshot(collection(db, 'users'), (snap) => setStats(s => ({...s, users: snap.size}))),
      onSnapshot(collection(db, 'orders'), (snap) => {
        let earn = 0;
        snap.forEach(d => { earn += (d.data().amount || 0) });
        setStats(s => ({...s, orders: snap.size, earnings: earn}));
      }),
      onSnapshot(collection(db, 'stores'), (snap) => setStats(s => ({...s, stores: snap.size}))),
      onSnapshot(collection(db, 'delivery_boys'), (snap) => setStats(s => ({...s, deliveryBoys: snap.size}))),
      onSnapshot(collection(db, 'cod_payments'), (snap) => {
        let collected = 0;
        let verified = 0;
        let pending = 0;
        snap.forEach(d => {
           let val = d.data().amount || 0;
           collected += val;
           if (d.data().status === 'verified') verified += val;
           else pending += val;
        });
        setStats(s => ({...s, codCollected: collected, codVerified: verified, pendingCod: pending}));
      })
    ];
    return () => unsubs.forEach(u => u && u());
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500">System performance and key metrics</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-3">
          <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium text-sm shadow-sm hover:bg-slate-50">
            Download Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={stats.users} icon={Users} />
        <StatCard title="Total Orders" value={stats.orders} icon={ShoppingCart} />
        <StatCard title="Total Earnings" value={`₹${stats.earnings.toLocaleString()}`} icon={DollarSign} />
        <StatCard title="Pending COD" value={`₹${stats.pendingCod.toLocaleString()}`} icon={Activity} />
        
        <StatCard title="Total Stores" value={stats.stores} icon={Store} />
        <StatCard title="Delivery Boys" value={stats.deliveryBoys} icon={Bike} />
        <StatCard title="COD Collected" value={`₹${stats.codCollected.toLocaleString()}`} icon={DollarSign} />
        <StatCard title="COD Verified" value={`₹${stats.codVerified.toLocaleString()}`} icon={DollarSign} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Order Volume</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="orders" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Revenue Growth</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="earnings" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
