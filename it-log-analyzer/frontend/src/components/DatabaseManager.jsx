import React, { useState } from 'react';
import { FileJson, FileSpreadsheet, Database, Copy, Check, Terminal, HelpCircle, FileText } from 'lucide-react';

export default function DatabaseManager({ logs }) {
  const [copied, setCopied] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const downloadJSONForMongo = () => {
    if (!logs || logs.length === 0) {
      setStatusMessage('No logs available. Please input and parse logs first.');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "mongodb_import_logs.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setStatusMessage('Downloaded mongodb_import_logs.json for MongoDB Compass / Atlas!');
  };

  const downloadCSVForMySQL = () => {
    if (!logs || logs.length === 0) {
      setStatusMessage('No logs available. Please input and parse logs first.');
      return;
    }

    const headers = ["id", "timestamp", "level", "message", "raw", "client_ip", "status_code"];
    const rows = logs.map(l => [
      l.id || '',
      `"${(l.timestamp || '').replace(/"/g, '""')}"`,
      `"${(l.level || '').replace(/"/g, '""')}"`,
      `"${(l.message || '').replace(/"/g, '""')}"`,
      `"${(l.raw || '').replace(/"/g, '""')}"`,
      `"${(l.client_ip || '').replace(/"/g, '""')}"`,
      l.status_code || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodedUri);
    downloadAnchor.setAttribute("download", "mysql_import_logs.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setStatusMessage('Downloaded mysql_import_logs.csv for MySQL Client / Workbench!');
  };

  const copyMongoImportCLI = () => {
    const cmd = `mongoimport --uri "mongodb://localhost:27017/it_log_analyzer" --collection parsed_logs --file mongodb_import_logs.json --jsonArray`;
    navigator.clipboard.writeText(cmd);
    setCopied('mongo');
    setStatusMessage('Copied mongoimport CLI command to clipboard!');
    setTimeout(() => setCopied(''), 3000);
  };

  const copyMySQLInfileCLI = () => {
    const cmd = `LOAD DATA LOCAL INFILE 'mysql_import_logs.csv'\nINTO TABLE parsed_logs\nFIELDS TERMINATED BY ',' ENCLOSED BY '"'\nLINES TERMINATED BY '\\n'\nIGNORE 1 LINES;\n`;
    navigator.clipboard.writeText(cmd);
    setCopied('mysql');
    setStatusMessage('Copied MySQL LOAD DATA INFILE script to clipboard!');
    setTimeout(() => setCopied(''), 3000);
  };

  const generateSQLInsert = () => {
    if (!logs || logs.length === 0) return '-- Run log parser to generate SQL statement script';

    let sql = `CREATE TABLE IF NOT EXISTS parsed_logs (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  timestamp VARCHAR(100),\n  level VARCHAR(20),\n  message TEXT,\n  raw TEXT,\n  client_ip VARCHAR(50),\n  status_code INT\n);\n\nINSERT INTO parsed_logs (timestamp, level, message, raw, client_ip, status_code) VALUES\n`;

    const values = logs.map(l => {
      const ts = (l.timestamp || '').replace(/'/g, "''");
      const lvl = (l.level || 'INFO').replace(/'/g, "''");
      const msg = (l.message || '').replace(/'/g, "''");
      const raw = (l.raw || '').replace(/'/g, "''");
      const ip = (l.client_ip || '').replace(/'/g, "''");
      const sc = l.status_code || 'NULL';

      return `('${ts}', '${lvl}', '${msg}', '${raw}', '${ip}', ${sc})`;
    }).join(',\n');

    return sql + ';';
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
      <div className="classic-card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
          <Database size={18} color="#0f172a" /> Data Export & CLI Import Commands
        </h3>

        <p style={{ color: '#475569', fontSize: '0.88rem', marginBottom: '1.5rem', lineHeight: '1.55' }}>
          Download export datasets and copy native CLI import commands for <strong>MongoDB Compass / Atlas</strong> and <strong>MySQL Client</strong>.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn-classic-primary"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={downloadJSONForMongo}
            >
              <FileJson size={16} /> Export JSON (MongoDB)
            </button>
            <button
              className="btn-classic-secondary"
              style={{ padding: '0.6rem 0.85rem' }}
              onClick={copyMongoImportCLI}
              title="Copy mongoimport CLI Command"
            >
              {copied === 'mongo' ? <Check size={16} color="#16a34a" /> : <Copy size={16} />}
              {copied === 'mongo' ? 'Copied CLI' : 'Copy mongoimport CLI'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn-classic-secondary"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={downloadCSVForMySQL}
            >
              <FileSpreadsheet size={16} color="#16a34a" /> Export CSV (MySQL)
            </button>
            <button
              className="btn-classic-secondary"
              style={{ padding: '0.6rem 0.85rem' }}
              onClick={copyMySQLInfileCLI}
              title="Copy LOAD DATA INFILE"
            >
              {copied === 'mysql' ? <Check size={16} color="#16a34a" /> : <Copy size={16} />}
              {copied === 'mysql' ? 'Copied INFILE' : 'Copy INFILE SQL'}
            </button>
          </div>
        </div>

        {statusMessage && (
          <div style={{ padding: '0.75rem 0.9rem', background: '#eff6ff', borderRadius: '6px', border: '1px solid #dbeafe', color: '#1e40af', fontSize: '0.83rem', fontWeight: 600 }}>
            {statusMessage}
          </div>
        )}
      </div>

      <div className="classic-card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
          <Terminal size={18} color="#0f172a" /> SQL DDL / DML Preview
        </h3>
        
        <div style={{ marginBottom: '1rem' }}>
          <pre className="font-mono" style={{
            background: '#0f172a',
            padding: '0.85rem',
            borderRadius: '6px',
            fontSize: '0.78rem',
            color: '#38bdf8',
            overflowX: 'auto',
            border: '1px solid #1e293b',
            maxHeight: '260px',
            lineHeight: '1.55'
          }}>
            {generateSQLInsert()}
          </pre>
        </div>

        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.82rem', color: '#475569' }}>
          <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <HelpCircle size={14} color="#2563eb" /> CLI Command Snippet
          </div>
          <code>mongoimport --db it_log_analyzer --collection parsed_logs --file mongodb_import_logs.json</code>
        </div>
      </div>
    </div>
  );
}
