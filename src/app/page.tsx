'use client';

import { useState } from 'react';
import { Link as LinkIcon, Copy, Check, BarChart2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import AuthGate from '@/components/AuthGate';

export default function Home() {
  const [url, setUrl] = useState('');
  const [robloxOnly, setRobloxOnly] = useState(false);
  const [shortUrl, setShortUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShortUrl('');
    
    if (!url) return;

    try {
      setLoading(true);
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, robloxOnly }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to shorten URL');
      }

      setShortUrl(data.shortUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to shorten URL');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="container fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <nav className="nav">
        <div className="logo-text">
          Carbon<span className="lime-gradient-text">Link</span>
        </div>
        <Link href="/admin" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
          <BarChart2 size={16} /> Analytics
        </Link>
      </nav>

      <AuthGate
        title="Private link creator"
        subtitle="Enter the admin password to create short links."
      >
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.1 }}>
              Shorten your links. <br/>
              <span className="lime-gradient-text">Track every click.</span>
            </h1>
            
            <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
              Transform long, ugly URLs into sleek, trackable links in seconds.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                  <LinkIcon size={20} />
                </div>
                <input
                  type="url"
                  required
                  placeholder="Paste your long URL here..."
                  className="input-field"
                  style={{ paddingLeft: '3rem' }}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', alignSelf: 'flex-start', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <input 
                  type="checkbox" 
                  checked={robloxOnly}
                  onChange={(e) => setRobloxOnly(e.target.checked)}
                  style={{ accentColor: 'var(--accent-color)', width: '1rem', height: '1rem' }}
                />
                Require Roblox loadstring execution
              </label>
              
              <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Shortening...' : (
                  <>Shorten URL <ArrowRight size={18} /></>
                )}
              </button>
              
              {error && (
                <div style={{ color: '#ff4444', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  {error}
                </div>
              )}
            </form>

            {shortUrl && (
              <div className="fade-in" style={{ 
                marginTop: '2rem', 
                padding: '1.5rem', 
                background: 'rgba(198, 255, 52, 0.1)', 
                border: '1px solid var(--accent-color)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <a href={shortUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-color)', fontWeight: 600, fontSize: '1.1rem', textDecoration: 'none' }}>
                  {shortUrl}
                </a>
                <button 
                  onClick={handleCopy} 
                  className={`copy-btn ${copied ? 'copied' : ''}`}
                  title="Copy to clipboard"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>
            )}
          </div>
        </div>
      </AuthGate>
    </main>
  );
}
