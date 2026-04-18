import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, Legend, Cell
} from 'recharts';
import { 
  Zap, AlertTriangle, Home, Smartphone, History, Activity, ShieldAlert,
  ArrowUpRight, ArrowDownRight, RefreshCw
} from 'lucide-react';

const App = () => {
  const [data, setData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [threshold, setThreshold] = useState(2500);
  const [activeTab, setActiveTab] = useState('realtime');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Generate Mock Real-time Data
  useEffect(() => {
    const interval = setInterval(() => {
      const timestamp = new Date().toLocaleTimeString();
      const roomPower = Math.floor(Math.random() * 1500) + 1000;
      const appliancePower = Math.floor(Math.random() * 500) + 200;
      
      const newDataPoint = { timestamp, roomPower, appliancePower };
      
      setData(prev => {
        const updated = [...prev, newDataPoint];
        return updated.slice(-20); // Keep last 20 points
      });

      // Threshold Logic
      if (roomPower > threshold) {
        const newAlert = {
          id: Date.now(),
          time: timestamp,
          msg: `High Consumption Detected: ${roomPower}W`,
          severity: 'high'
        };
        setAlerts(prev => [newAlert, ...prev].slice(0, 5));
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [threshold]);

  const stats = useMemo(() => {
    if (data.length === 0) return { current: 0, avg: 0, peak: 0 };
    const latest = data[data.length - 1].roomPower;
    const avg = Math.round(data.reduce((acc, d) => acc + d.roomPower, 0) / data.length);
    const peak = Math.max(...data.map(d => d.roomPower));
    return { current: latest, avg, peak };
  }, [data]);

  const Card = ({ title, value, unit, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="text-white" size={24} />
        </div>
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</span>
      </div>
      <div className="mt-4">
        <h3 className="text-3xl font-bold text-gray-800">{value}<span className="text-lg font-normal text-gray-400 ml-1">{unit}</span></h3>
        <p className="text-sm text-green-500 flex items-center mt-1">
          <ArrowUpRight size={16} /> 2.4% vs last hour
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">IoT Energy Monitor</h1>
          <p className="text-gray-500">Real-time Room & Appliance Level Analytics</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
          <button 
            onClick={() => setActiveTab('realtime')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'realtime' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            History
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Stats & Controls */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Room Total" value={stats.current} unit="W" icon={Home} color="bg-blue-500" />
          <Card title="Main Appliance" value={data[data.length-1]?.appliancePower || 0} unit="W" icon={Smartphone} color="bg-purple-500" />
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <ShieldAlert size={18} className="text-orange-500" />
              Alert Settings
            </h4>
            <label className="text-sm text-gray-500 mb-2 block">Threshold (Watts)</label>
            <input 
              type="range" min="1000" max="4000" step="100"
              value={threshold} onChange={(e) => setThreshold(e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs font-bold text-gray-400 mt-2">
              <span>1kW</span>
              <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded">{threshold}W</span>
              <span>4kW</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h4 className="font-bold mb-4 text-gray-800">Recent Notifications</h4>
            <div className="space-y-3">
              {alerts.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No recent alerts</p>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className="flex gap-3 p-3 bg-red-50 rounded-xl border border-red-100">
                    <AlertTriangle className="text-red-500 shrink-0" size={18} />
                    <div>
                      <p className="text-xs font-bold text-red-800">{alert.msg}</p>
                      <p className="text-[10px] text-red-600 mt-1">{alert.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Visualization */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-[400px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl flex items-center gap-2">
                <Activity size={20} className="text-blue-500" />
                Live Power Consumption
              </h3>
              <div className="flex gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium">
                  <div className="w-2 h-2 rounded-full bg-blue-500" /> Room
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium">
                  <div className="w-2 h-2 rounded-full bg-purple-500" /> Appliance
                </div>
              </div>
            </div>
            
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorRoom" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="timestamp" hide />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Area 
                    type="monotone" dataKey="roomPower" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRoom)" 
                    isAnimationActive={false}
                  />
                  <Area 
                    type="monotone" dataKey="appliancePower" stroke="#a855f7" strokeWidth={2} fillOpacity={0.05} fill="#a855f7" 
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h4 className="font-bold mb-6">Efficiency Trends</h4>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.slice(-7)}>
                    <Bar dataKey="roomPower" radius={[4, 4, 0, 0]}>
                      {data.slice(-7).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.roomPower > threshold ? '#ef4444' : '#3b82f6'} />
                      ))}
                    </Bar>
                    <XAxis dataKey="timestamp" hide />
                    <Tooltip cursor={{fill: 'transparent'}} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">
               <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin flex items-center justify-center">
                    <Zap className="text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-bold">System Status: Active</h4>
                    <p className="text-sm text-gray-500">Scanning all sensors (50ms latency)</p>
                  </div>
               </div>
               <div className="mt-8 pt-6 border-t border-gray-50 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Peak Demand Today</span>
                    <span className="font-bold text-gray-800">{stats.peak}W</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Avg. Power Factor</span>
                    <span className="font-bold text-green-500">0.98</span>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
