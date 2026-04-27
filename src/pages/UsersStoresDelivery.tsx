import React, { useState, useEffect } from 'react';
import { Search, ShieldAlert, CheckCircle2, XCircle, MoreHorizontal } from 'lucide-react';
import { cn } from '../lib/utils';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function UsersStoresDelivery({ type }: { type: 'users' | 'stores' | 'delivery' }) {
  const [search, setSearch] = useState('');
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    let collName = type === 'delivery' ? 'delivery_boys' : type;
    const unsub = onSnapshot(collection(db, collName), (snap) => {
      const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setData(fetched);
    });
    return () => unsub();
  }, [type]);

  const getHeaders = () => {
    switch (type) {
      case 'users': return ['Name', 'Email/Phone', 'Status', 'Joined', 'Actions'];
      case 'stores': return ['Store Name', 'Owner & Contact', 'City/Area', 'Status', 'Actions'];
      case 'delivery': return ['Rider Name', 'Phone', 'Vehicle', 'Status', 'Actions'];
    }
  };

  const getStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'active': return <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Active</span>;
      case 'pending': return <span className="px-2.5 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">Pending Approval</span>;
      case 'blocked': return <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">Blocked</span>;
      default: return <span className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-full text-xs font-semibold">{status || 'Unknown'}</span>;
    }
  };

  const titleMap = {
    users: 'User Management',
    stores: 'Store Management',
    delivery: 'Delivery Boy Management'
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      let collName = type === 'delivery' ? 'delivery_boys' : type;
      await updateDoc(doc(db, collName, id), { status });
    } catch (e) {
      console.error("Error updating config:", e);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{titleMap[type]}</h1>
          <p className="text-slate-500">Manage and oversee {type}</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-3">
          {(type === 'stores' || type === 'delivery') && (
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium text-sm shadow-sm hover:bg-blue-700">
              Add New {type === 'stores' ? 'Store' : 'Rider'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input 
              type="text"
              placeholder={`Search ${type}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                {getHeaders().map((header, i) => (
                  <th key={i} className="px-6 py-4 whitespace-nowrap">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-slate-500">No {type} found.</td>
                </tr>
              ) : data.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{row.name || row.storeName || 'Unknown'}</td>
                  <td className="px-6 py-4">{row.email || row.phone || row.contact || 'No Contact Info'}</td>
                  <td className="px-6 py-4">{type !== 'users' ? (row.city || 'N/A') : getStatusBadge(row.status || 'Active')}</td>
                  <td className="px-6 py-4">{type !== 'users' ? getStatusBadge(row.status || 'Active') : (row.createdAt || 'N/A')}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       {row.status === 'pending' || row.status === 'Pending' ? (
                         <>
                           <button onClick={() => updateStatus(row.id, 'active')} className="text-emerald-600 hover:text-emerald-700 p-1"><CheckCircle2 size={18} /></button>
                           <button onClick={() => updateStatus(row.id, 'rejected')} className="text-red-600 hover:text-red-700 p-1"><XCircle size={18} /></button>
                         </>
                       ) : (
                         <button className="text-slate-400 hover:text-slate-600 p-1"><MoreHorizontal size={18} /></button>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
