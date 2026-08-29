import React from 'react';
import { Shield, Activity, FileText, Download, ShieldAlert, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, stats, backendOnline }) {
  return (
    <header className="classic-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          background: '#0f172a',
          color: '#ffffff',
          padding: '0.6rem',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Shield size={22} color="#ffffff" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              IT Log Analyzer
            </h1>
            <span style={{
              background: '#e2e8f0',
              color: '#334155',
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '0.15rem 0.45rem',
              borderRadius: '4px'
            }}>
              Security & Analytics v1.1
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>
            <span>Threat Scan Engine</span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={13} color={backendOnline ? '#16a34a' : '#d97706'} />
              {backendOnline ? 'FastAPI Service Ready' : 'Client Parser Active'}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {stats.total > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            padding: '0.4rem 0.8rem',
            borderRadius: '6px',
            fontSize: '0.8rem',
            fontWeight: 600
          }}>
            <span style={{ color: '#334155' }}>
              {stats.total} Logs Analyzed
            </span>
            {stats.security_threats > 0 ? (
              <span style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldAlert size={14} /> {stats.security_threats} Threats Flagged
              </span>
            ) : (
              <span style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldCheck size={14} /> No Threats
              </span>
            )}
          </div>
        )}

        <nav className="classic-tabs">
          <button
            className={`classic-tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <FileText size={15} />
            Ingest Logs
          </button>
          <button
            className={`classic-tab-btn ${activeTab === 'viewer' ? 'active' : ''}`}
            onClick={() => setActiveTab('viewer')}
          >
            <Activity size={15} />
            Data Grid ({stats.total || 0})
          </button>
          <button
            className={`classic-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <ShieldAlert size={15} />
            Analytics & Threats
          </button>
          <button
            className={`classic-tab-btn ${activeTab === 'database' ? 'active' : ''}`}
            onClick={() => setActiveTab('database')}
          >
            <Download size={15} />
            Export Tools
          </button>
        </nav>
      </div>
    </header>
  );
}
