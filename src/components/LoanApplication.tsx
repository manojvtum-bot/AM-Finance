import { useState } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, limit } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  IndianRupee, 
  Calendar, 
  Briefcase, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Sparkles,
  BarChart3,
  MessageSquare
} from 'lucide-react';
import { analyzeLoanApplication, simulateLoanImpact, detectFraud } from '../services/gemini';
import { cn, formatCurrency } from '../lib/utils';

export default function LoanApplication({ userProfile, onNegotiate }: { userProfile: any, onNegotiate: () => void }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [simulation, setSimulation] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [fraudResult, setFraudResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    type: 'Personal',
    amount: 100000,
    tenure: 12,
    purpose: '',
    employmentStatus: userProfile?.employmentStatus || 'Salaried',
    monthlyIncome: userProfile?.income || 50000,
  });

  const handleSimulate = async () => {
    setLoading(true);
    try {
      // Fetch recent transactions for fraud detection context
      const transactionsQuery = query(
        collection(db, 'transactions'), 
        where('userId', '==', userProfile.uid),
        limit(10)
      );
      const transactionsSnap = await getDocs(transactionsQuery);
      const transactions = transactionsSnap.docs.map(doc => doc.data());

      const result = await simulateLoanImpact(formData.amount, { ...userProfile, ...formData });
      setSimulation(result);
      
      const pred = await analyzeLoanApplication({ ...userProfile, ...formData });
      setPrediction(pred);

      const fraud = await detectFraud({ ...userProfile, ...formData }, userProfile, transactions);
      setFraudResult(fraud);
      
      setStep(2);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, 'loans'), {
        userId: userProfile.uid,
        ...formData,
        status: 'pending',
        approvalProbability: prediction?.approvalProbability || 0,
        riskLevel: prediction?.riskLevel || 'Medium',
        interestRate: parseFloat(prediction?.suggestedInterestRate) || 12,
        aiExplanation: prediction?.explanation || '',
        fraudScore: fraudResult?.fraudScore || 0,
        fraudStatus: fraudResult?.fraudStatus || 'Safe',
        fraudReport: fraudResult?.fraudReport || '',
        createdAt: serverTimestamp(),
      });
      setStep(3);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Stepper */}
      <div className="flex items-center justify-center mb-12">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all",
              step >= s ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-slate-800 text-slate-500"
            )}>
              {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
            </div>
            {s < 3 && (
              <div className={cn(
                "w-20 h-1 mx-2 rounded-full",
                step > s ? "bg-blue-600" : "bg-slate-800"
              )} />
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <FileText className="text-blue-500" />
              Loan Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Loan Type</label>
                <select 
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option>Personal</option>
                  <option>Education</option>
                  <option>Business</option>
                  <option>Home</option>
                  <option>Auto</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Amount (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="number"
                    value={formData.amount || ''}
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
                    value={formData.tenure || ''}
                    onChange={(e) => setFormData({ ...formData, tenure: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Employment Status</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <select 
                    value={formData.employmentStatus}
                    onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value })}
                    className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option>Salaried</option>
                    <option>Self-Employed</option>
                    <option>Business Owner</option>
                    <option>Freelancer</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <label className="text-sm font-medium text-slate-400">Purpose of Loan</label>
              <textarea 
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                className="w-full bg-slate-800 border-slate-700 rounded-xl py-3 px-4 mt-2 text-white focus:ring-2 focus:ring-blue-500 outline-none h-32"
                placeholder="Briefly describe why you need this loan..."
              />
            </div>

            <button
              onClick={handleSimulate}
              disabled={loading}
              className="w-full mt-8 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-lg shadow-blue-600/20"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              AI Simulation & Prediction
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            {/* AI Prediction Card */}
            <div className="bg-gradient-to-br from-blue-600/20 to-indigo-600/20 backdrop-blur-xl border border-blue-500/30 rounded-3xl p-8 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center">
                    <Sparkles className="text-white w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">AI Approval Prediction</h3>
                    <p className="text-blue-200 text-sm">Based on your profile and market trends</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-blue-200 text-xs uppercase tracking-wider font-bold mb-1">Probability</p>
                    <p className="text-3xl font-bold text-white">{((prediction?.approvalProbability || 0) * 100).toFixed(0)}%</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-blue-200 text-xs uppercase tracking-wider font-bold mb-1">Risk Level</p>
                    <p className={cn(
                      "text-3xl font-bold",
                      prediction?.riskLevel === 'Low' ? "text-emerald-400" : "text-amber-400"
                    )}>{prediction?.riskLevel}</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-blue-200 text-xs uppercase tracking-wider font-bold mb-1">Est. Rate</p>
                    <p className="text-3xl font-bold text-white">{prediction?.suggestedInterestRate}</p>
                  </div>
                </div>

                <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    AI Reasoning
                  </h4>
                  <p className="text-blue-100 text-sm leading-relaxed">
                    {prediction?.explanation}
                  </p>
                </div>
              </div>
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl" />
            </div>

            {/* Simulation Results */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <BarChart3 className="text-blue-500" />
                  Future Impact
                </h3>
                <div className="space-y-6">
                  <div>
                    <p className="text-sm text-slate-400 mb-1">Estimated Monthly EMI</p>
                    <p className="text-2xl font-bold text-white">{formatCurrency(simulation?.emi || 0)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 mb-1">Savings Impact</p>
                    <p className="text-slate-200 text-sm">{simulation?.savingsImpact}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 mb-1">Credit Score Trajectory</p>
                    <p className="text-slate-200 text-sm">{simulation?.creditScoreTrajectory}</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <AlertCircle className="text-amber-500" />
                  Scenario Analysis
                </h3>
                <div className="space-y-6">
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
                    <p className="text-xs font-bold text-emerald-500 uppercase mb-1">Best Case</p>
                    <p className="text-slate-300 text-sm">{simulation?.scenarios?.goodCase}</p>
                  </div>
                  <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-2xl">
                    <p className="text-xs font-bold text-red-500 uppercase mb-1">Worst Case</p>
                    <p className="text-slate-300 text-sm">{simulation?.scenarios?.badCase}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
              >
                Back to Edit
              </button>
              <button
                onClick={onNegotiate}
                className="flex-1 py-4 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-5 h-5" />
                Negotiate Terms
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-[2] py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                Submit Application
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-12 text-center"
          >
            <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-bold mb-4 text-white">Application Submitted!</h2>
            <p className="text-slate-400 max-w-md mx-auto mb-8">
              Your loan application for {formatCurrency(formData.amount)} has been successfully submitted. 
              Our AI is performing final verification, and an admin will review it shortly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => setStep(1)}
                className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
              >
                Apply for Another
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
