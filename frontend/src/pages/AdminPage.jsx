import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { LayoutDashboard, Users, BookOpen, TrendingUp, Award } from 'lucide-react';
import { adminAPI } from '../services/api';

function StatCard({ icon: Icon, label, value, color = 'text-indigo' }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center ${color}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-charcoal">{value ?? '—'}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

function Skeleton({ h = 'h-40' }) {
  return <div className={`skeleton w-full rounded-2xl ${h}`} />;
}

export default function AdminPage() {
  const { data, isLoading } = useQuery({ queryKey: ['adminStats'], queryFn: adminAPI.getStats, staleTime: 60000 });
  const stats = data?.data?.data;

  return (
    <div className="page-section py-8">
      <div className="flex items-center gap-3 mb-7">
        <div className="w-10 h-10 rounded-xl bg-indigo flex items-center justify-center shadow-sm">
          <LayoutDashboard size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal">GovIntel Admin Panel</h1>
          <p className="text-sm text-gray-500">Analytics and scheme management</p>
        </div>
      </div>

      {/* Stats cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{[1,2,3,4].map(i=><Skeleton key={i} h="h-24"/>)}</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={BookOpen} label="Total Schemes" value={stats?.overview?.totalSchemes} />
          <StatCard icon={Users} label="Total Users" value={stats?.overview?.totalUsers} />
          <StatCard icon={TrendingUp} label="New This Week" value={stats?.overview?.recentUsers} color="text-forest" />
          <StatCard icon={Award} label="Top Category" value={stats?.overview?.mostSearchedCategory} color="text-terracotta" />
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Category bar chart */}
        <div className="card">
          <h2 className="font-semibold text-charcoal mb-4">Schemes by Category</h2>
          {isLoading ? <Skeleton /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats?.categoryStats || []} margin={{ top: 4, right: 4, bottom: 4, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EFF0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', fontSize: 13 }} />
                <Bar dataKey="count" fill="#534AB7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Daily registrations */}
        <div className="card">
          <h2 className="font-semibold text-charcoal mb-4">Daily Registrations (7 days)</h2>
          {isLoading ? <Skeleton /> : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={stats?.dailyRegistrations || []} margin={{ top: 4, right: 4, bottom: 4, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EFF0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', fontSize: 13 }} />
                <Line type="monotone" dataKey="users" stroke="#0F6E56" strokeWidth={2.5} dot={{ fill: '#0F6E56', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top schemes table */}
      <div className="card">
        <h2 className="font-semibold text-charcoal mb-4 flex items-center gap-2">
          <Award size={16} className="text-indigo" /> Top Schemes Leaderboard
        </h2>
        {isLoading ? <Skeleton h="h-32" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
                  <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Scheme</th>
                  <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
                  <th className="text-right py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Searches</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(stats?.topSchemes || []).map((s, i) => (
                  <tr key={s._id} className="hover:bg-indigo-50/40 transition-colors">
                    <td className="py-3 px-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-cream text-gray-500'}`}>
                        {i + 1}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-charcoal">{s.name}</td>
                    <td className="py-3 px-3"><span className="badge badge-indigo capitalize">{s.category}</span></td>
                    <td className="py-3 px-3 text-right font-bold text-charcoal">{s.searchCount?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
