import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import Nav from '../components/Nav';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const USER_ID = 'demo-user'; // Replace with Supabase auth.user.id in production

const STATUS_CONFIG = {
  saved: { label: 'Saved', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', icon: '🔖' },
  applied: { label: 'Applied', color: '#4ade80', bg: 'rgba(74,222,128,0.12)', icon: '✅' },
  rejected: { label: 'Rejected', color: '#f87171', bg: 'rgba(248,113,113,0.12)', icon: '❌' },
};

export default function Dashboard() {
  const [data, setData] = useState({ saved: [], applied: [], rejected: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('applied');

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const res = await axios.get(`${API}/api/track/dashboard?userId=${USER_ID}`);
      setData(res.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }

  const tabs = ['applied', 'saved', 'rejected'];
  const currentJobs = data[activeTab] || [];

  const stats = [
    { label: 'Saved', count: data.saved?.length || 0, ...STATUS_CONFIG.saved },
    { label: 'Applied', count: data.applied?.length || 0, ...STATUS_CONFIG.applied },
    { label: 'Rejected', count: data.rejected?.length || 0, ...STATUS_CONFIG.rejected },
  ];

  return (
    <>
      <Head><title>Dashboard — AI Job Matcher</title></Head>
      <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
        <Nav />

        <div className="max-w-4xl mx-auto px-6 pt-12 pb-20">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-3xl font-display font-bold">Your Dashboard</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
                Track your job applications
              </p>
            </div>
            <Link href="/" className="text-sm px-4 py-2 rounded-lg font-medium"
              style={{ background: 'var(--color-surface-2)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }}>
              ← Back to Search
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-10">
            {stats.map(s => (
              <div key={s.label} className="rounded-xl p-5 text-center"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div className="text-3xl font-display font-bold mb-1" style={{ color: s.color }}>
                  {s.count}
                </div>
                <div className="text-xs font-medium tracking-widest uppercase" style={{ color: 'var(--color-muted)' }}>
                  {s.icon} {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit"
            style={{ background: 'var(--color-surface)' }}>
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all"
                style={{
                  background: activeTab === tab ? 'var(--color-surface-2)' : 'transparent',
                  color: activeTab === tab ? 'var(--color-text)' : 'var(--color-muted)',
                  border: activeTab === tab ? '1px solid var(--color-border)' : '1px solid transparent',
                }}
              >
                {STATUS_CONFIG[tab].icon} {tab} ({data[tab]?.length || 0})
              </button>
            ))}
          </div>

          {/* Job list */}
          {loading ? (
            <div className="text-center py-20" style={{ color: 'var(--color-muted)' }}>
              Loading...
            </div>
          ) : currentJobs.length === 0 ? (
            <div className="text-center py-20" style={{ color: 'var(--color-muted)' }}>
              <p className="text-3xl mb-3">{STATUS_CONFIG[activeTab].icon}</p>
              <p>No {activeTab} jobs yet.</p>
              <Link href="/" className="inline-block mt-4 text-sm" style={{ color: 'var(--color-accent)' }}>
                Search for jobs →
              </Link>
            </div>
          ) : (
            <div className="grid gap-3">
              {currentJobs.map((item, i) => {
                const job = item.jobs || item;
                return (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl"
                    style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-sm truncate">{job.title}</p>
                      <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-muted)' }}>
                        {job.company} · {job.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                      {item.match_score && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-mono score-high">
                          {(item.match_score * 100).toFixed(0)}%
                        </span>
                      )}
                      <a href={job.url} target="_blank" rel="noreferrer"
                        className="text-xs px-3 py-1.5 rounded-lg font-medium"
                        style={{ background: 'var(--color-surface-2)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }}>
                        View →
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
