import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const USER_ID = 'demo-user'; // Replace with Supabase auth user ID

function ScoreBadge({ score }) {
  const pct = Math.round(score * 100);
  const cls = pct >= 70 ? 'score-high' : pct >= 45 ? 'score-mid' : 'score-low';
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-mono font-semibold ${cls}`}>
      {pct}% match
    </span>
  );
}

export default function JobCard({ job, cv, rank, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [loadingCover, setLoadingCover] = useState(false);
  const [status, setStatus] = useState(job.userStatus || null);
  const [loadingStatus, setLoadingStatus] = useState(null);

  async function handleAction(action) {
    if (loadingStatus) return;
    setLoadingStatus(action);
    try {
      await axios.post(`${API}/api/track/${action}`, { userId: USER_ID, jobId: job.id });
      setStatus(action);
      onStatusChange?.(job.id, action);
      toast.success(action === 'save' ? '🔖 Saved!' : action === 'apply' ? '✅ Marked as applied!' : '❌ Rejected');
    } catch (err) {
      toast.error('Action failed. Check backend connection.');
    } finally {
      setLoadingStatus(null);
    }
  }

  async function handleGenerateCover() {
    if (coverLetter) { setExpanded(true); return; }
    setLoadingCover(true);
    try {
      const res = await axios.post(`${API}/api/cover/letter`, {
        cv,
        jobTitle: job.title,
        company: job.company,
        jobDescription: job.description,
      });
      setCoverLetter(res.data.coverLetter);
      setExpanded(true);
      toast.success('Cover letter generated!');
    } catch (err) {
      toast.error('Cover letter generation failed.');
    } finally {
      setLoadingCover(false);
    }
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(coverLetter);
    toast.success('Copied to clipboard!');
  }

  const statusColors = {
    save: '#60a5fa',
    apply: '#4ade80',
    reject: '#f87171',
  };

  return (
    <div className="job-card rounded-2xl transition-all duration-200"
      style={{
        background: 'var(--color-surface)',
        border: `1px solid ${status ? statusColors[status] + '40' : 'var(--color-border)'}`,
      }}>

      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono px-2 py-0.5 rounded"
                style={{ background: 'var(--color-surface-2)', color: 'var(--color-muted)' }}>
                #{rank}
              </span>
              <span className="text-xs px-2 py-0.5 rounded capitalize"
                style={{ background: 'var(--color-surface-2)', color: 'var(--color-muted)' }}>
                {job.source}
              </span>
              {status && (
                <span className="text-xs px-2 py-0.5 rounded font-medium capitalize"
                  style={{ color: statusColors[status], background: statusColors[status] + '20' }}>
                  {status === 'save' ? 'saved' : status === 'apply' ? 'applied' : 'rejected'}
                </span>
              )}
            </div>
            <h3 className="font-display font-bold text-base leading-tight">{job.title}</h3>
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>
              {job.company} · {job.location}
              {job.salary_min && (
                <span className="ml-2 text-xs">
                  £{(job.salary_min / 1000).toFixed(0)}k{job.salary_max ? `–${(job.salary_max / 1000).toFixed(0)}k` : '+'}
                </span>
              )}
            </p>
          </div>
          <ScoreBadge score={job.score} />
        </div>

        {/* Description snippet */}
        <p className="text-sm mt-3 line-clamp-2" style={{ color: 'var(--color-muted)' }}>
          {job.description?.slice(0, 180)}...
        </p>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{ background: 'var(--color-accent)', color: '#080c10' }}
          >
            Apply Now ↗
          </a>

          <button onClick={handleGenerateCover} disabled={loadingCover}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all"
            style={{ background: 'var(--color-surface-2)', color: 'var(--color-text)', border: '1px solid var(--color-border)', cursor: loadingCover ? 'wait' : 'pointer' }}>
            {loadingCover ? '⏳ Generating...' : coverLetter ? '📄 View Cover Letter' : '✨ Generate Cover Letter'}
          </button>

          <div className="flex items-center gap-1 ml-auto">
            {['save', 'apply', 'reject'].map(action => (
              <button
                key={action}
                onClick={() => handleAction(action)}
                disabled={loadingStatus === action}
                title={action.charAt(0).toUpperCase() + action.slice(1)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-all"
                style={{
                  background: status === action ? statusColors[action] + '25' : 'var(--color-surface-2)',
                  border: `1px solid ${status === action ? statusColors[action] + '50' : 'var(--color-border)'}`,
                  color: status === action ? statusColors[action] : 'var(--color-muted)',
                }}
              >
                {action === 'save' ? '🔖' : action === 'apply' ? '✅' : '❌'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cover letter expanded */}
      {expanded && coverLetter && (
        <div className="px-5 pb-5 pt-0">
          <div className="rounded-xl p-4" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium tracking-widest uppercase" style={{ color: 'var(--color-muted)' }}>
                Cover Letter
              </span>
              <div className="flex gap-2">
                <button onClick={copyToClipboard}
                  className="text-xs px-2.5 py-1 rounded-lg"
                  style={{ background: 'var(--color-surface)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}>
                  Copy
                </button>
                <button onClick={() => setExpanded(false)}
                  className="text-xs px-2.5 py-1 rounded-lg"
                  style={{ background: 'var(--color-surface)', color: 'var(--color-muted)', border: '1px solid var(--color-border)' }}>
                  Close
                </button>
              </div>
            </div>
            <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: 'var(--color-text)' }}>
              {coverLetter}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
