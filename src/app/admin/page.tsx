'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import AuthGate from '@/components/AuthGate';
import { ArrowLeft, ExternalLink, Globe, Smartphone, MousePointer2, Link as LinkIcon } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

type AnalyticsMetric = {
  country?: string;
  device?: string;
  count: number;
};

type LinkAnalytics = {
  id: string;
  originalUrl: string;
  createdAt: string;
  totalClicks: number;
  topCountries: Array<Required<Pick<AnalyticsMetric, 'country' | 'count'>>>;
  topDevices: Array<Required<Pick<AnalyticsMetric, 'device' | 'count'>>>;
};

export default function AdminDashboard() {
  const [data, setData] = useState<LinkAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(() => {
    setLoading(true);
    fetch('/api/analytics')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(e => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  const totalLinks = data.length;
  const totalClicks = data.reduce((acc, link) => acc + link.totalClicks, 0);

  // Aggregate global stats
  const allCountries: Record<string, number> = {};
  const allDevices: Record<string, number> = {};

  data.forEach(link => {
    link.topCountries.forEach((c) => {
      allCountries[c.country] = (allCountries[c.country] || 0) + c.count;
    });
    link.topDevices.forEach((d) => {
      allDevices[d.device] = (allDevices[d.device] || 0) + d.count;
    });
  });

  const countryChartData = Object.entries(allCountries)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const deviceChartData = Object.entries(allDevices)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const COLORS = ['#C6FF34', '#FFFFFF', '#888888', '#444444', '#222222'];

  return (
    <main className="container fade-in">
      <nav className="nav">
        <div className="logo-text">
          Carbon<span className="lime-gradient-text">Admin</span>
        </div>
        <Link href="/" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', background: 'transparent', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </nav>

      <AuthGate
        title="Private admin panel"
        subtitle="Enter the admin password to view analytics."
        onAuthenticated={loadAnalytics}
      >
        {loading ? (
          <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-muted)' }}>
            Loading analytics...
          </div>
        ) : (
          <>
          <div className="stats-grid">
            <div className="glass-panel stat-card">
              <div style={{ color: 'var(--text-muted)' }}><LinkIcon size={24} /></div>
              <div className="stat-value">{totalLinks}</div>
              <div className="stat-label">Total Links</div>
            </div>
            <div className="glass-panel stat-card">
              <div style={{ color: 'var(--text-muted)' }}><MousePointer2 size={24} /></div>
              <div className="stat-value">{totalClicks}</div>
              <div className="stat-label">Total Clicks</div>
            </div>
          </div>

          <div className="stats-grid">
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Globe size={18} className="lime-gradient-text" /> Top Countries
              </h3>
              <div className="chart-container">
                {countryChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={countryChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                      />
                      <Bar dataKey="value" fill="var(--accent-color)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data yet</div>
                )}
              </div>
            </div>

            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Smartphone size={18} className="lime-gradient-text" /> Top Devices
              </h3>
              <div className="chart-container">
                {deviceChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={deviceChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {deviceChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data yet</div>
                )}
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Recent Links</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Short Link</th>
                    <th>Original URL</th>
                    <th>Clicks</th>
                    <th>Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {data.length > 0 ? (
                    data.map((link) => (
                      <tr key={link.id}>
                        <td>
                          <a href={`/${link.id}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-color)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            /{link.id} <ExternalLink size={14} />
                          </a>
                        </td>
                        <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {link.originalUrl}
                        </td>
                        <td style={{ fontWeight: 600 }}>{link.totalClicks}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{new Date(link.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No links created yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          </>
        )}
      </AuthGate>
    </main>
  );
}
