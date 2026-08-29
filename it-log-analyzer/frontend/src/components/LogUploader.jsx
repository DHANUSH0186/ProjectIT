import React, { useState } from 'react';
import { Upload, Play, Sliders, FileText, CheckCircle, ShieldAlert, Zap } from 'lucide-react';

const SAMPLE_LOGS = {
  security: `2026-08-13 16:45:00 [INFO] [app.auth] User session established for ID 4092
2026-08-13 16:45:12 [WARN] [app.db_mysql] High database connection pool latency (450ms)
2026-08-13 16:46:01 [ERROR] [app.security] Detected SQL Injection: SELECT * FROM users WHERE '1'='1' -- from IP 192.168.1.109
2026-08-13 16:46:25 [ERROR] [app.http] Malicious XSS payload attempt: GET /index.php?user=<script>alert(1)</script> 403
2026-08-13 16:47:05 [WARN] [app.auth] Failed password for root from 10.0.0.42 port 42100 ssh2
2026-08-13 16:47:30 [ERROR] [app.storage] Path traversal attempt detected: GET /../../etc/passwd 403`,
  nginx: `192.168.1.105 - - [13/Aug/2026:16:40:02 +0530] "GET /api/v1/users HTTP/1.1" 200 4520 "-" "Mozilla/5.0"
192.168.1.106 - - [13/Aug/2026:16:40:15 +0530] "POST /api/v1/auth/login HTTP/1.1" 401 128 "-" "Mozilla/5.0"
10.0.0.42 - - [13/Aug/2026:16:41:05 +0530] "GET /admin/db-backup HTTP/1.1" 500 2048 "-" "Python-urllib/3.10"
192.168.1.108 - - [13/Aug/2026:16:42:22 +0530] "GET /static/css/main.css HTTP/1.1" 304 0 "-" "Mozilla/5.0"`,
  syslog: `Aug 13 16:40:00 server01 sshd[1429]: Accepted publickey for admin from 192.168.1.5 port 52341 ssh2
Aug 13 16:41:12 server01 kernel: [ 4821.102] Out of memory: Kill process 8912 (mysqld) score 850 or sacrifice child
Aug 13 16:42:05 server01 systemd[1]: Started Security Service Daemon.`
};

export default function LogUploader({ onParse, loading }) {
  const [logText, setLogText] = useState(SAMPLE_LOGS.security);
  const [formatType, setFormatType] = useState('auto');
  const [customRegex, setCustomRegex] = useState('');
  const [useCustomRegex, setUseCustomRegex] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onParse({ logText, formatType, customRegex: useCustomRegex ? customRegex : null });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setLogText(event.target.result);
      reader.readAsText(file);
    }
  };

  const simulateStream = () => {
    setSimulating(true);
    setLogText('');
    const lines = SAMPLE_LOGS.security.split('\n');
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < lines.length) {
        setLogText(prev => (prev ? prev + '\n' + lines[idx] : lines[idx]));
        idx++;
      } else {
        clearInterval(interval);
        setSimulating(false);
      }
    }, 400);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 1fr', gap: '1.5rem' }}>
      <div className="classic-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.85rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} color="#0f172a" /> Log Source Input & Stream Simulator
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '0.15rem' }}>
              Paste raw logs or simulate real-time log ingestion.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button
              className="btn-classic-secondary"
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem', color: '#dc2626' }}
              onClick={() => setLogText(SAMPLE_LOGS.security)}
            >
              Security Sample
            </button>
            <button
              className="btn-classic-secondary"
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
              onClick={() => setLogText(SAMPLE_LOGS.nginx)}
            >
              Nginx Access
            </button>
            <button
              className="btn-classic-secondary"
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
              onClick={simulateStream}
              disabled={simulating}
            >
              <Zap size={13} color="#d97706" /> {simulating ? 'Streaming...' : 'Simulate Feed'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <textarea
            className="classic-textarea"
            value={logText}
            onChange={(e) => setLogText(e.target.value)}
            placeholder="Paste raw log content or click 'Simulate Feed' above..."
            style={{ marginBottom: '1.25rem' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="file"
                accept=".log,.txt,.json,.csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <span className="btn-classic-secondary">
                <Upload size={16} color="#475569" /> Select Log File (.log, .txt)
              </span>
            </label>

            <button type="submit" className="btn-classic-primary" disabled={loading || simulating}>
              <Play size={16} /> {loading ? 'Processing Log Stream...' : 'Run Parser & Threat Scan'}
            </button>
          </div>
        </form>
      </div>

      <div className="classic-card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sliders size={18} color="#0f172a" /> Configuration & Detection
        </h2>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '0.45rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
            Log Pattern Preset
          </label>
          <select
            className="classic-select"
            value={formatType}
            onChange={(e) => setFormatType(e.target.value)}
          >
            <option value="auto">Auto-Detect Format (Recommended)</option>
            <option value="app_standard">Standard App Log (YYYY-MM-DD [LEVEL])</option>
            <option value="nginx_access">Nginx / Apache Combined Access Log</option>
            <option value="syslog">Syslog RFC3164 / RFC5424</option>
          </select>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#0f172a', cursor: 'pointer', marginBottom: '0.5rem' }}>
            <input
              type="checkbox"
              checked={useCustomRegex}
              onChange={(e) => setUseCustomRegex(e.target.checked)}
            />
            Custom Named Regex Pattern
          </label>

          {useCustomRegex && (
            <input
              type="text"
              className="classic-input font-mono"
              placeholder="^(?P<timestamp>\S+)\s+\[(?P<level>\w+)\]\s+(?P<message>.*)$"
              value={customRegex}
              onChange={(e) => setCustomRegex(e.target.value)}
              style={{ fontSize: '0.78rem' }}
            />
          )}
        </div>

        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.82rem', color: '#475569' }}>
          <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldAlert size={15} color="#dc2626" /> Automated Security Scans
          </div>
          <ul style={{ paddingLeft: '1.2rem', lineHeight: '1.65' }}>
            <li>SQL Injection (SQLi) vector detection</li>
            <li>Cross-Site Scripting (XSS) payload flags</li>
            <li>Path Traversal (`/etc/passwd`) alerts</li>
            <li>Auth Failure & Privilege Escalation scans</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
