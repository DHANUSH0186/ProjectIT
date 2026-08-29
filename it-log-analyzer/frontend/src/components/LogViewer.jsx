import React, { useState } from 'react';
import { Search, Filter, Eye, X, Copy, Check, ShieldAlert, ShieldCheck } from 'lucide-react';

export default function LogViewer({ logs }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [threatsOnly, setThreatsOnly] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [copied, setCopied] = useState(false);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.raw?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.client_ip?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLevel =
      levelFilter === 'ALL' ||
      log.level === levelFilter ||
      (levelFilter === 'WARN' && log.level === 'WARNING');

    const matchesThreat = !threatsOnly || log.is_security_alert;

    return matchesSearch && matchesLevel && matchesThreat;
  });

  const getBadgeClass = (level) => {
    switch (level?.toUpperCase()) {
      case 'ERROR':
      case 'CRITICAL':
      case 'FATAL':
        return 'badge-classic-error';
      case 'WARN':
      case 'WARNING':
        return 'badge-classic-warn';
      case 'DEBUG':
        return 'badge-classic-debug';
      default:
        return 'badge-classic-info';
    }
  };

  const counts = {
    ALL: logs.length,
    ERROR: logs.filter(l => l.level === 'ERROR' || l.level === 'CRITICAL' || l.level === 'FATAL').length,
    WARN: logs.filter(l => l.level === 'WARN' || l.level === 'WARNING').length,
    INFO: logs.filter(l => l.level === 'INFO').length,
    DEBUG: logs.filter(l => l.level === 'DEBUG').length
  };

  const copyLogJSON = (log) => {
    navigator.clipboard.writeText(JSON.stringify(log, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="classic-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ position: 'relative', minWidth: '300px', flex: 1 }}>
          <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="classic-input"
            style={{ paddingLeft: '2.4rem' }}
            placeholder="Search log messages, IP addresses, threat vectors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            className={`btn-classic-secondary ${threatsOnly ? 'active' : ''}`}
            style={{
              padding: '0.35rem 0.75rem',
              fontSize: '0.78rem',
              borderColor: threatsOnly ? '#dc2626' : undefined,
              color: threatsOnly ? '#dc2626' : undefined,
              backgroundColor: threatsOnly ? '#fef2f2' : undefined
            }}
            onClick={() => setThreatsOnly(!threatsOnly)}
          >
            <ShieldAlert size={14} color={threatsOnly ? '#dc2626' : '#64748b'} />
            {threatsOnly ? 'Threat Filter Active' : 'Threats Only'}
          </button>

          <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: '0.4rem', fontWeight: 600 }}>Severity:</span>
          {['ALL', 'ERROR', 'WARN', 'INFO', 'DEBUG'].map((lvl) => (
            <button
              key={lvl}
              className="btn-classic-secondary"
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.78rem',
                backgroundColor: levelFilter === lvl ? '#0f172a' : undefined,
                borderColor: levelFilter === lvl ? '#0f172a' : undefined,
                color: levelFilter === lvl ? '#ffffff' : undefined,
              }}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl} ({counts[lvl] || 0})
            </button>
          ))}
        </div>
      </div>

      <div className="classic-table-wrapper">
        <table className="classic-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th style={{ width: '100px' }}>Severity</th>
              <th style={{ width: '160px' }}>Timestamp</th>
              <th>Parsed Message & Security Flags</th>
              <th style={{ width: '130px' }}>Origin / IP</th>
              <th style={{ width: '70px', textAlign: 'center' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log, idx) => (
                <tr key={log.id || idx} style={{ backgroundColor: log.is_security_alert ? '#fff5f5' : undefined }}>
                  <td className="font-mono" style={{ color: '#64748b' }}>{log.id || idx + 1}</td>
                  <td>
                    <span className={`badge-classic ${getBadgeClass(log.level)}`}>
                      {log.level}
                    </span>
                  </td>
                  <td className="font-mono" style={{ fontSize: '0.8rem', color: '#475569' }}>
                    {log.timestamp}
                  </td>
                  <td style={{ wordBreak: 'break-word', fontWeight: 500 }}>
                    <div>{log.message}</div>
                    {log.anomalies && log.anomalies.length > 0 && (
                      <div style={{ marginTop: '0.25rem', display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        {log.anomalies.map((anom, aIdx) => (
                          <span key={aIdx} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 700 }}>
                            ⚠️ {anom}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="font-mono" style={{ fontSize: '0.8rem', color: '#2563eb' }}>
                    {log.client_ip || log.hostname || log.logger || '-'}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      className="btn-classic-secondary"
                      style={{ padding: '0.25rem 0.5rem', borderRadius: '4px' }}
                      onClick={() => setSelectedLog(log)}
                      title="Inspect Log Entry"
                    >
                      <Eye size={14} color="#0f172a" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                  No matching log records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Log Detail Inspector Modal */}
      {selectedLog && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="classic-card" style={{ width: '100%', maxWidth: '650px', background: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className={`badge-classic ${getBadgeClass(selectedLog.level)}`}>
                  {selectedLog.level}
                </span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Log Record Inspector</h3>
              </div>
              <button
                className="btn-classic-secondary"
                style={{ padding: '0.25rem 0.5rem' }}
                onClick={() => setSelectedLog(null)}
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.8rem', color: '#475569', display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>Raw Log String</label>
              <div className="font-mono" style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', fontSize: '0.82rem', wordBreak: 'break-all', border: '1px solid #cbd5e1' }}>
                {selectedLog.raw}
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>Parsed Field Data JSON</label>
                <button
                  className="btn-classic-secondary"
                  style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem' }}
                  onClick={() => copyLogJSON(selectedLog)}
                >
                  {copied ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                  {copied ? 'Copied' : 'Copy JSON'}
                </button>
              </div>
              <pre className="font-mono" style={{ background: '#0f172a', padding: '0.85rem', borderRadius: '6px', fontSize: '0.8rem', color: '#38bdf8', overflowX: 'auto', border: '1px solid #1e293b', maxHeight: '250px' }}>
                {JSON.stringify(selectedLog, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
