import React, { useState } from 'react';
import axios from 'axios';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { 
  UploadCloud, 
  Users, 
  TrendingUp, 
  Sparkles, 
  UserCheck, 
  Zap, 
  BarChart3 
} from 'lucide-react';

const API_BASE_URL = 
  import.meta.env?.VITE_API_BASE_URL || 
  process.env.REACT_APP_API_BASE_URL || 
  'http://localhost:8000';

export default function CustomerSegmentationApp() {
  // Batch CSV States
  const [data, setData] = useState(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState('');

  // Single Predict States
  const [income, setIncome] = useState('');
  const [spendingScore, setSpendingScore] = useState('');
  const [singleResult, setSingleResult] = useState(null);
  const [singleLoading, setSingleLoading] = useState(false);
  const [singleError, setSingleError] = useState('');

  // 1. Batch CSV Upload Handler
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setBatchLoading(true);
    setBatchError('');

    try {
      const res = await axios.post(`${API_BASE_URL}/upload-csv`, formData);
      setData(res.data);
    } catch (err) {
      setBatchError(err.response?.data?.detail || 'File upload failed. Check backend server.');
    } finally {
      setBatchLoading(false);
    }
  };

  // 2. Single Customer Predict Handler
  const handleSinglePredict = async (e) => {
    e.preventDefault();
    if (!income || !spendingScore) {
      setSingleError('Please enter both Income and Spending Score');
      return;
    }

    setSingleLoading(true);
    setSingleError('');
    setSingleResult(null);

    try {
      const res = await axios.post(`${API_BASE_URL}/predict-single`, {
        income: parseFloat(income),
        spending_score: parseFloat(spendingScore)
      });
      setSingleResult(res.data);
    } catch (err) {
      setSingleError(err.response?.data?.detail || 'Prediction failed.');
    } finally {
      setSingleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-10 font-sans">
      {/* Top Navigation */}
      <header className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="text-indigo-600 w-6 h-6" /> Customer Segment AI
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">K-Means Cluster Intelligence & Action Hub</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
            Model: K=5 Active
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Controls (CSV Upload + Single Predictor) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Section 1: Single Customer Profiler */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-1 flex items-center gap-2">
              <Zap className="text-amber-500 w-4 h-4" /> Real-time Customer Profiler
            </h2>
            <p className="text-xs text-slate-500 mb-4">Single customer ka instant segment nikalne ke liye</p>

            <form onSubmit={handleSinglePredict} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Annual Income ($k)</label>
                  <input
                    type="number"
                    placeholder="e.g. 75"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Spending Score (1-100)</label>
                  <input
                    type="number"
                    placeholder="e.g. 82"
                    min="1"
                    max="100"
                    value={spendingScore}
                    onChange={(e) => setSpendingScore(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={singleLoading}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition shadow-sm flex items-center justify-center gap-2"
              >
                {singleLoading ? 'Predicting...' : <><UserCheck className="w-4 h-4" /> Predict Customer Segment</>}
              </button>

              {singleError && <p className="text-rose-500 text-xs">{singleError}</p>}
            </form>

            {/* Single Predict Output Card */}
            {singleResult && (
              <div className="mt-4 p-4 rounded-xl border border-slate-200 bg-slate-50/80 transition animate-in fade-in">
                <div className="flex items-center justify-between mb-2">
                  <span 
                    className="text-xs font-bold px-2.5 py-1 rounded-full text-white"
                    style={{ backgroundColor: singleResult.color }}
                  >
                    Cluster {singleResult.cluster}: {singleResult.persona}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">Income: ${income}k | Score: {spendingScore}</span>
                </div>
                <div className="mt-2 text-xs text-slate-700">
                  <strong className="text-slate-900 font-semibold">Recommended Action: </strong>
                  {singleResult.recommended_action}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: CSV Batch Upload */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-1 flex items-center gap-2">
              <UploadCloud className="text-indigo-600 w-4 h-4" /> Batch CSV Analysis
            </h2>
            <p className="text-xs text-slate-500 mb-4">Lakhon customers ka data ek sath cluster karein</p>

            <label className="border-2 border-dashed border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/20 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50/50">
              <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
              <UploadCloud className="w-8 h-8 text-indigo-500 mb-2" />
              <span className="text-xs font-semibold text-slate-700">Upload Customer CSV</span>
              <span className="text-[11px] text-slate-400 mt-1">Columns: Annual Income & Spending Score</span>
            </label>

            {batchLoading && (
              <div className="mt-3 p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-700 text-xs font-medium flex items-center justify-center gap-2">
                <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                Running K-Means clustering...
              </div>
            )}
            {batchError && <p className="text-rose-500 text-xs mt-3">{batchError}</p>}
          </div>

          {/* Metric Overview Cards */}
          {data && (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-slate-500 text-xs flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" /> Total Records
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{data.total_records}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-slate-500 text-xs flex items-center gap-1">
                  <BarChart3 className="w-3.5 h-3.5 text-indigo-500" /> Segments
                </div>
                <div className="text-2xl font-bold text-indigo-600">5 Groups</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Visualization & Insights */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Visualizer */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <TrendingUp className="text-indigo-600 w-4 h-4" /> Cluster Distribution Map
              </h2>
              {data && (
                <span className="text-xs text-slate-400">Showing {data.points.length} points</span>
              )}
            </div>

            {data ? (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      type="number" 
                      dataKey="income" 
                      name="Annual Income" 
                      unit="k$" 
                      stroke="#64748b" 
                      fontSize={12}
                    />
                    <YAxis 
                      type="number" 
                      dataKey="score" 
                      name="Spending Score" 
                      stroke="#64748b" 
                      fontSize={12}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }} 
                      contentStyle={{ 
                        backgroundColor: '#ffffff', 
                        borderColor: '#cbd5e1', 
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        fontSize: '12px',
                        color: '#0f172a'
                      }} 
                    />
                    <Scatter data={data.points}>
                      {data.points.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-slate-400 text-xs">
                <UploadCloud className="w-10 h-10 text-slate-300 mb-2" />
                <span>Upload a CSV dataset from the left panel to view scatter visualization</span>
              </div>
            )}
          </div>

          {/* Persona Cards Grid */}
          {data && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Identified Personas & Business Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.summary.map((item) => (
                  <div 
                    key={item.cluster} 
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                        <span className="text-xs font-bold text-slate-900">{item.name}</span>
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-600">
                        {item.percentage}% ({item.count})
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      <strong className="text-slate-800">Action:</strong> {item.action}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}