import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Head from 'next/head';
import Link from 'next/link';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';
import Nav from '../components/Nav';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function Home() {
  const [cv, setCv] = useState('');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  async function handleMatch() {
    if (!cv.trim() || cv.trim().length < 50) {
      toast.error('Please paste your CV (at least 50 characters).');
      return;
    }

    setLoading(true);
    setHasSearched(false);

    try {
      const res = await axios.post(`${API}/api/jobs/match`, { cv, topN: 20 });
      setJobs(res.data.jobs || []);
      setHasSearched(true);
      toast.success(`Found ${res.data.count} matched jobs!`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  function handleStatusChange(jobId, status) {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, userStatus: status } : j));
  }

  return (
    <>
      <Head>
        <title>AI Job Matcher — Find Your Perfect Role</title>
        <meta name="description" content="AI-powered job matching for finance & fintech graduates" />
      </Head>

      <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
        <Nav />

        {/* Hero */}
        <section className="px-6 pt-20 pb-12 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-6"
            style={{ background: 'var(--color-accent-dim)', color: 'var(--color-accent)', border: '1px solid rgba(74,222,128,0.2)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Powered by OpenAI Embeddings
          </div>
          <h1 className="text-5xl md:text-6xl font-display font-bold mb-4">
            Find jobs that{' '}
            <span className="gradient-text">actually match</span>{' '}
            your CV.
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: 'var(--color-muted)' }}>
            Paste your CV below. Our AI reads it, compares it against hundreds of live graduate
            roles, and ranks them by semantic similarity — not just keywords.
          </p>
        </section>

        {/* CV Input */}
        <section className="px-6 max-w-3xl mx-auto mb-10">
          <div className="rounded-2xl p-1" style={{ background: 'linear-gradient(135deg, rgba(74,222,128,0.2), rgba(34,211,238,0.1))', }}>
            <div className="rounded-xl p-4" style={{ background: 'var(--color-surface)' }}>
              <label className="block text-xs font-medium mb-2 tracking-widest uppercase"
                style={{ color: 'var(--color-muted)' }}>
                Your CV / Resume
              </label>
              <textarea
                value={cv}
                onChange={e => setCv(e.target.value)}
                rows={10}
                placeholder="Paste your full CV here — education, experience, skills, everything. The more detail, the better the match..."
                className="w-full bg-transparent resize-none outline-none text-sm"
                style={{ color: 'var(--color-text)', lineHeight: '1.7' }}
              />
              <div className="flex items-center justify-between mt-3 pt-3"
                style={{ borderTop: '1px solid var(--color-border)' }}>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {cv.length} characters
                </span>
                <button
                  onClick={handleMatch}
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold font-display transition-all"
                  style={{
                    background: loading ? 'rgba(74,222,128,0.3)' : 'var(--color-accent)',
                    color: '#080c10',
                    cursor: loading ? 'not-allowed' : 'pointer',
                  }}
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-black/30 border-t-black/80 rounded-full animate-spin" />
                      Matching...
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                      </svg>
                      Match Jobs
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Loading state */}
        {loading && <Loader />}

        {/* Results */}
        {!loading && hasSearched && (
          <section className="px-6 max-w-4xl mx-auto pb-20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-bold">
                Top {jobs.length} Matches
              </h2>
              <Link href="/dashboard" className="text-sm flex items-center gap-1"
                style={{ color: 'var(--color-accent)' }}>
                View Dashboard →
              </Link>
            </div>

            {jobs.length === 0 ? (
              <div className="text-center py-20" style={{ color: 'var(--color-muted)' }}>
                <p className="text-4xl mb-3">🔍</p>
                <p>No jobs found. Try refreshing the job cache or broadening your CV.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {jobs.map((job, i) => (
                  <JobCard
                    key={job.id || i}
                    job={job}
                    cv={cv}
                    rank={i + 1}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Empty state */}
        {!loading && !hasSearched && (
          <section className="px-6 max-w-2xl mx-auto pb-20 text-center">
            <div className="grid grid-cols-3 gap-4 mt-4">
              {['Adzuna API', 'Reed API', 'LinkedIn Extension'].map(source => (
                <div key={source} className="rounded-xl p-4 text-sm"
                  style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-muted)' }}>
                  {source}
                </div>
              ))}
            </div>
            <p className="text-xs mt-4" style={{ color: 'var(--color-muted)' }}>
              Jobs aggregated from multiple sources, refreshed every hour
            </p>
          </section>
        )}
      </div>
    </>
  );
}
