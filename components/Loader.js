export default function Loader() {
  const steps = [
    'Embedding your CV with OpenAI...',
    'Fetching live graduate roles...',
    'Computing semantic similarity...',
    'Ranking matches...',
  ];

  return (
    <div className="max-w-md mx-auto px-6 py-12 text-center">
      <div className="relative w-16 h-16 mx-auto mb-6">
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-green-400 animate-spin" />
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
        <div className="absolute inset-4 rounded-full" style={{ background: 'var(--color-accent)', opacity: 0.15 }} />
      </div>
      <h3 className="font-display font-bold text-lg mb-4">Finding your best matches</h3>
      <div className="space-y-2">
        {steps.map((step, i) => (
          <div key={i} className="text-sm py-2 px-4 rounded-lg text-left flex items-center gap-3"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-muted)',
              animationDelay: `${i * 0.4}s`,
            }}>
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: 'var(--color-accent)', opacity: 0.6 }} />
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}
