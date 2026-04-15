import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  TrendingUp, 
  IndianRupee, 
  Calendar, 
  Sparkles, 
  Loader2, 
  Info,
  AlertCircle,
  ArrowUpRight,
  PieChart
} from 'lucide-react';
import { simulateLoanImpact } from '../services/gemini';
import { cn, formatCurrency } from '../lib/utils';

export default function FinancialSimulator({ userProfile }: { userProfile: any }) {
  const [loading, setLoading] = useState(false);
  const [simulation, setSimulation] = useState<any>(null);
  const [formData, setFormData] = useState({
    amount: 500000,
    tenure: 36,
    interestRate: 10.5,
    monthlyIncome: userProfile?.income || 50000,
  });

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const result = await simulateLoanImpact(formData.amount, { ...userProfile, ...formData });
      setSimulation(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financial Scenario Simulator</h1>
          <p className="text-slate-500 mt-1">Project your financial future based on different loan scenarios and economic changes.</p>
        </div>
        <button
          onClick={handleSimulate}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          Run AI Simulation
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="text-blue-500 w-5 h-5" />
              Simulation Parameters
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Loan Amount (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Tenure (Months)</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="number"
                    value={formData.tenure}
                    onChange={(e) => setFormData({ ...formData, tenure: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Interest Rate (%)</label>
                <div className="relative">
                  <ArrowUpRight className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="number"
                    step="0.1"
                    value={formData.interestRate}
                    onChange={(e) => setFormData({ ...formData, interestRate: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Monthly Income (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="number"
                    value={formData.monthlyIncome}
                    onChange={(e) => setFormData({ ...formData, monthlyIncome: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-blue-600/10 border border-blue-500/20 rounded-3xl">
            <h4 className="font-bold text-blue-500 mb-2 flex items-center gap-2 text-sm">
              <Info className="w-4 h-4" />
              Why simulate?
            </h4>
            <p className="text-xs text-blue-100/70 leading-relaxed">
              Our AI analyzes thousands of data points to predict how a new financial commitment will affect your long-term wealth, credit health, and emergency fund stability.
            </p>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {simulation ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-3xl backdrop-blur-xl">
                    <p className="text-slate-500 text-xs font-bold uppercase mb-1">Estimated EMI</p>
                    <h3 className="text-2xl font-bold text-white">{formatCurrency(simulation.emi)}</h3>
                    <p className="text-[10px] text-slate-400 mt-2">Per month for {formData.tenure} months</p>
                  </div>
                  <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-3xl backdrop-blur-xl">
                    <p className="text-slate-500 text-xs font-bold uppercase mb-1">DTI Ratio</p>
                    <h3 className={cn(
                      "text-2xl font-bold",
                      (simulation.emi / formData.monthlyIncome) > 0.4 ? "text-red-500" : "text-emerald-500"
                    )}>
                      {((simulation.emi / formData.monthlyIncome) * 100).toFixed(1)}%
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-2">Debt-to-Income impact</p>
                  </div>
                  <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-3xl backdrop-blur-xl">
                    <p className="text-slate-500 text-xs font-bold uppercase mb-1">Total Interest</p>
                    <h3 className="text-2xl font-bold text-amber-500">
                      {formatCurrency((simulation.emi * formData.tenure) - formData.amount)}
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-2">Cost of borrowing</p>
                  </div>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                      <BarChart3 className="text-white w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold">AI Projection Analysis</h3>
                  </div>
                  
                  <div className="space-y-8">
                    <div className="flex gap-6 items-start">
                      <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                        <PieChart className="text-indigo-500 w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white mb-1 text-sm">Savings Impact</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">{simulation.savingsImpact}</p>
                      </div>
                    </div>

                    <div className="flex gap-6 items-start">
                      <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="text-emerald-500 w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white mb-1 text-sm">Credit Score Trajectory</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">{simulation.creditScoreTrajectory}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-3xl">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <h4 className="text-xs font-bold text-emerald-500 uppercase">Optimistic Scenario</h4>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed italic">
                      "{simulation.scenarios.goodCase}"
                    </p>
                  </div>
                  <div className="p-6 bg-red-500/5 border border-red-500/20 rounded-3xl">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <h4 className="text-xs font-bold text-red-500 uppercase">Risk Scenario</h4>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed italic">
                      "{simulation.scenarios.badCase}"
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-12 bg-slate-900/30 border border-dashed border-slate-800 rounded-3xl">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
                  <Sparkles className="w-10 h-10 text-slate-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Ready to simulate?</h3>
                <p className="text-slate-500 max-w-sm mt-2">
                  Adjust the parameters on the left and click "Run AI Simulation" to see your financial future.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function CheckCircle2({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
