import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';
import { 
  History, 
  Search, 
  Filter, 
  ChevronRight, 
  Calendar, 
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';

export default function LoanHistory({ userProfile }: { userProfile: any }) {
  const [loans, setLoans] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    if (userProfile?.uid) {
      const q = query(
        collection(db, 'loans'),
        where('userId', '==', userProfile.uid),
        orderBy('createdAt', 'desc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setLoans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
      return () => unsubscribe();
    }
  }, [userProfile]);

  const filteredLoans = loans.filter(loan => {
    const matchesSearch = loan.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'All' || loan.status === filterStatus.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Loan History</h1>
          <p className="text-slate-500 mt-1">Track and manage all your loan applications.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input 
            type="text"
            placeholder="Search by loan type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none backdrop-blur-xl"
          />
        </div>
        <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-800 rounded-2xl px-4 py-2 backdrop-blur-xl">
          <Filter className="w-4 h-4 text-slate-500" />
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-transparent border-none text-sm text-white focus:ring-0 outline-none"
          >
            <option>All</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </div>
      </div>

      {/* Loan List */}
      <div className="space-y-4">
        {filteredLoans.length > 0 ? filteredLoans.map((loan, i) => (
          <motion.div
            key={loan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 rounded-3xl p-6 backdrop-blur-xl transition-all"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg",
                  loan.status === 'approved' ? "bg-emerald-500/10 text-emerald-500 shadow-emerald-500/10" :
                  loan.status === 'rejected' ? "bg-red-500/10 text-red-500 shadow-red-500/10" :
                  "bg-amber-500/10 text-amber-500 shadow-amber-500/10"
                )}>
                  {loan.status === 'approved' ? <CheckCircle2 className="w-8 h-8" /> :
                   loan.status === 'rejected' ? <XCircle className="w-8 h-8" /> :
                   <Clock className="w-8 h-8" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold">{loan.type} Loan</h3>
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      loan.status === 'approved' ? "bg-emerald-500/10 text-emerald-500" :
                      loan.status === 'rejected' ? "bg-red-500/10 text-red-500" :
                      "bg-amber-500/10 text-amber-500"
                    )}>
                      {loan.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(loan.createdAt?.toDate()).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {loan.tenure} Months
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-12 border-t md:border-t-0 pt-4 md:pt-0 border-slate-800">
                <div className="text-right">
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">Amount</p>
                  <p className="text-xl font-bold text-white">{formatCurrency(loan.amount)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">Interest</p>
                  <p className="text-xl font-bold text-blue-500">{loan.interestRate}%</p>
                </div>
                <button className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors group-hover:bg-blue-600 group-hover:text-white">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="text-center py-20 bg-slate-900/50 border border-slate-800 rounded-3xl backdrop-blur-xl">
            <History className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-400">No history found</h3>
            <p className="text-slate-600 mt-2">You haven't applied for any loans yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
