import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle2, ChevronRight, User, Store } from 'lucide-react';
import { cn } from '../lib/utils';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function Finance() {
  const [activeTab, setActiveTab] = useState<'cod' | 'payout'>('cod');
  const [codPayments, setCodPayments] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  
  const [totalCodPending, setTotalCodPending] = useState(0);
  const [totalCodVerified, setTotalCodVerified] = useState(0);

  useEffect(() => {
    const unsubCod = onSnapshot(collection(db, 'cod_payments'), (snap) => {
      let pending = 0;
      let verified = 0;
      const fetched = snap.docs.map(doc => {
        const data = doc.data();
        if (data.status === 'verified') verified += (data.amount || 0);
        else pending += (data.amount || 0);
        return { id: doc.id, ...data };
      });
      setCodPayments(fetched);
      setTotalCodPending(pending);
      setTotalCodVerified(verified);
    });
    
    const unsubPayouts = onSnapshot(collection(db, 'payouts'), (snap) => {
      const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPayouts(fetched);
    });

    return () => { unsubCod(); unsubPayouts(); };
  }, []);

  const handleVerifyCod = async (id: string) => {
    try {
      await updateDoc(doc(db, 'cod_payments', id), { status: 'verified' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      await updateDoc(doc(db, 'payouts', id), { status: 'paid' });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Finance & Payouts</h1>
          <p className="text-slate-500">Manage COD verifications and store/rider payouts</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('cod')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors",
              activeTab === 'cod' ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            )}
          >
            COD Verification
          </button>
          <button 
            onClick={() => setActiveTab('payout')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors",
              activeTab === 'payout' ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            )}
          >
            Payouts (Stores/Riders)
          </button>
        </div>
      </div>

      {activeTab === 'cod' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-slate-500 text-sm font-medium mb-1">Total COD Pending</h3>
              <p className="text-3xl font-bold text-orange-600">₹{totalCodPending.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-slate-500 text-sm font-medium mb-1">Verified Total</h3>
              <p className="text-3xl font-bold text-emerald-600">₹{totalCodVerified.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 font-semibold text-slate-800">Pending COD Submissions</div>
            <div className="divide-y divide-slate-200">
              {codPayments.filter(c => c.status !== 'verified').length === 0 && (
                 <div className="p-6 text-center text-slate-500">No pending COD submissions.</div>
              )}
              {codPayments.filter(c => c.status !== 'verified').map((payment) => (
                <div key={payment.id} className="p-4 sm:p-6 flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{payment.riderName || 'Unknown Rider'}</p>
                      <p className="text-xs text-slate-500">Submitted {payment.date || 'recently'}</p>
                      <div className="mt-2 flex items-center gap-2">
                         <span className="text-lg font-bold text-slate-800">₹{payment.amount || 0}</span>
                         <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded-full">Pending</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    {payment.proofUrl && (
                      <a href={payment.proofUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline cursor-pointer flex items-center border border-blue-200 px-3 py-1.5 rounded bg-blue-50">
                        <Upload size={14} className="mr-1" /> View Proof
                      </a>
                    )}
                    <button onClick={() => handleVerifyCod(payment.id)} className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium text-sm flex items-center justify-center transition-colors">
                      <CheckCircle2 size={16} className="mr-1.5" /> Verify Payment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'payout' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center">
             <div className="font-semibold text-slate-800">Pending Payouts</div> 
             <button className="text-blue-600 text-sm font-medium hover:underline">Download Report</button>
          </div>
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Receiver</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Amount Due</th>
                <th className="px-6 py-4">UPI Details</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {payouts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-slate-500">No payouts found.</td>
                </tr>
              ) : payouts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{p.receiverName || 'Unknown'}</td>
                  <td className="px-6 py-4">
                    {p.type === 'store' ? (
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs flex w-min"><Store size={12} className="mr-1" /> Store</span>
                    ) : (
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-xs flex w-min"><User size={12} className="mr-1" /> Rider</span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-800">₹{p.amount || 0}</td>
                  <td className="px-6 py-4 text-xs font-mono bg-slate-50">{p.upiId || 'N/A'}</td>
                  <td className="px-6 py-4">
                    {p.status === 'paid' ? (
                      <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Paid</span>
                    ) : (
                      <span className="px-2.5 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">Pending</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {p.status !== 'paid' && (
                       <button onClick={() => handleMarkPaid(p.id)} className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-blue-700">Mark Paid & Upload</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
