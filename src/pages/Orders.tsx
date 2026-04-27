import React, { useState, useEffect } from 'react';
import { Search, Filter, MoreVertical, Package, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  packed: 'bg-purple-100 text-purple-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
};

export default function Orders() {
  const [filter, setFilter] = useState('all');
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'orders'), (snap) => {
      const fetched = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(fetched);
    });
    return () => unsub();
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Order Management</h1>
          <p className="text-slate-500">Track and assign live deliveries</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by Order ID or Customer..."
              className="pl-10 pr-4 py-2 w-full border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
            {['all', 'pending', 'accepted', 'packed', 'out_for_delivery', 'delivered'].map((f) => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  filter === f ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {f.replace(/_/g, ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer & Store</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Amount & Type</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-slate-500">No orders found.</td>
                </tr>
              ) : orders.filter(o => filter === 'all' || o.status === filter).map((order) => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{order.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{order.customerName || 'Unknown'}</div>
                    <div className="text-xs text-slate-500">{order.storeName || 'Unknown Store'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold uppercase", statusStyles[(order.status as keyof typeof statusStyles) || 'pending'])}>
                      {(order.status || 'pending').replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">₹{order.amount || 0}</div>
                    <div className="text-xs text-slate-500">{order.type || 'COD'}</div>
                  </td>
                  <td className="px-6 py-4">
                    {order.status === 'packed' || order.status === 'accepted' ? (
                       <button className="bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1 rounded shadow-sm text-xs font-medium hover:bg-blue-100 flex items-center">
                         Assign Boy <ChevronDown size={14} className="ml-1" />
                       </button>
                    ) : (
                      <button className="text-slate-400 hover:text-slate-600">
                        <MoreVertical size={20} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-slate-200 text-sm text-slate-500 flex justify-between items-center">
          <span>Showing {orders.length} orders</span>
        </div>
      </div>
    </div>
  );
}
