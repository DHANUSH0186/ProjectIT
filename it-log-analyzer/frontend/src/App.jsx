import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import LogUploader from './components/LogUploader';
import LogViewer from './components/LogViewer';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import DatabaseManager from './components/DatabaseManager';

export default function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, errors: 0, warnings: 0, info: 0, debug: 0 });
  const [loading, setLoading] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);

  // Check Backend API Connection Health
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.status === 'healthy') {
          setBackendOnline(true);
        }
      })
      .catch(() => {
        fetch('http://127.0.0.1:8001/api/health')
          .then((res) => res.json())
          .then((data) => {
            if (data.status === 'healthy') setBackendOnline(true);
          })
          .catch(() => setBackendOnline(false));
      });
  }, []);

  const handleParse = async ({ logText, formatType, customRegex }) => {
    setLoading(true);

    if (backendOnline) {
      try {
        const res = await fetch('/api/parse-log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ log_text: logText, format_type: formatType, custom_regex: customRegex })
        });
        const data = await res.json();
        if (data.status === 'success') {
          setLogs(data.logs);
          setStats(data.stats);
          setActiveTab('viewer');
        }
      } catch (err) {
        console.error("Backend error, falling back to local parse", err);
        fallbackLocalParse(logText);
      } finally {
        setLoading(false);
      }
    } else {
      fallbackLocalParse(logText);
      setLoading(false);
    }
  };

  const fallbackLocalParse = (text) => {
    const lines = text.split('\n').filter(l => l.strip ? l.strip() : l.trim());
    const parsed = lines.map((line, idx) => {
      let level = "INFO";
      if (/ERROR|FAIL|CRITICAL/i.test(line)) level = "ERROR";
      else if (/WARN|WARNING/i.test(line)) level = "WARN";
      else if (/DEBUG/i.test(line)) level = "DEBUG";

      return {
        id: idx + 1,
        raw: line,
        timestamp: new Date().toLocaleString(),
        level: level,
        message: line,
        details: {}
      };
    });

    const newStats = {
      total: parsed.length,
      errors: parsed.filter(l => l.level === 'ERROR').length,
      warnings: parsed.filter(l => l.level === 'WARN').length,
      info: parsed.filter(l => l.level === 'INFO').length,
      debug: parsed.filter(l => l.level === 'DEBUG').length
    };

    setLogs(parsed);
    setStats(newStats);
    setActiveTab('viewer');
  };

  return (
    <div className="app-container">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={stats}
        backendOnline={backendOnline}
      />

      <main>
        {activeTab === 'upload' && (
          <LogUploader onParse={handleParse} loading={loading} />
        )}

        {activeTab === 'viewer' && (
          <LogViewer logs={logs} />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard stats={stats} logs={logs} />
        )}

        {activeTab === 'database' && (
          <DatabaseManager logs={logs} backendOnline={backendOnline} />
        )}
      </main>
    </div>
  );
}
