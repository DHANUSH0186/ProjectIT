import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, Cpu, BarChart2, ShieldCheck, Globe, AlertOctagon } from 'lucide-react';

export default function AnalyticsDashboard({ stats, logs }) {
  const total = stats.total || logs.length || 0;
  const errors = stats.errors || logs.filter(l => l.level === 'ERROR' || l.level === 'CRITICAL' || l.level === 'FATAL').length;
  const warnings = stats.warnings || logs.filter(l => l.level === 'WARN' || l.level === 'WARNING').length;
  const threats = stats.security_threats || logs.filter(l => l.is_security_alert).length;
  const successRate = total > 0 ? (((total - errors) / total) * 100).toFixed(1) : '100.0';

  // Compute top IP addresses
  const ipCounts = {};
  logs.forEach(l => {
    if (l.client_ip) {
      ipCounts[l.client_ip] = (ipCounts[l.client_ip] || 0) + 1;
    }
  });

  const topIPs = stats.top_ips || Object.entries(ipCounts)
    .map(([ip, count]) => ({ ip, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div>
      {/* Metric Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div className="classic-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{ background: '#eff6ff', border: '1px solid #dbeafe', padding: '0.75rem', borderRadius: '8px' }}>
            <Cpu size={24} color="#2563eb" />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Ingested</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>{total}</div>
          </div>
        </div>

        <div className="classic-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '0.75rem', borderRadius: '8px' }}>
            <ShieldAlert size={24} color="#dc2626" />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Errors</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#dc2626' }}>{errors}</div>
          </div>
        </div>

        <div className="classic-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{ background: '#fff1f2', border: '1px solid #ffe4e6', padding: '0.75rem', borderRadius: '8px' }}>
            <AlertOctagon size={24} color="#e11d48" />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Security Threats</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#e11d48' }}>{threats}</div>
          </div>
        </div>

        <div className="classic-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '0.75rem', borderRadius: '8px' }}>
            <CheckCircle2 size={24} color="#16a34a" />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Health Score</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#16a34a' }}>{successRate}%</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.5rem' }}>
        {/* Severity Breakdown */}
        <div className="classic-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
            <BarChart2 size={18} color="#0f172a" /> Severity & Threat Distribution Report
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem', fontWeight: 600 }}>
                <span style={{ color: '#dc2626' }}>ERRORS / CRITICAL</span>
                <span>{errors} logs ({total > 0 ? Math.round((errors / total) * 100) : 0}%)</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${total > 0 ? (errors / total) * 100 : 0}%`, height: '100%', background: '#dc2626', transition: 'width 0.3s ease' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem', fontWeight: 600 }}>
                <span style={{ color: '#d97706' }}>WARNINGS</span>
                <span>{warnings} logs ({total > 0 ? Math.round((warnings / total) * 100) : 0}%)</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${total > 0 ? (warnings / total) * 100 : 0}%`, height: '100%', background: '#d97706', transition: 'width 0.3s ease' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem', fontWeight: 600 }}>
                <span style={{ color: '#e11d48' }}>SECURITY ATTACK VECTOR FLAGS</span>
                <span>{threats} logs ({total > 0 ? Math.round((threats / total) * 100) : 0}%)</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${total > 0 ? (threats / total) * 100 : 0}%`, height: '100%', background: '#e11d48', transition: 'width 0.3s ease' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Top Client IP Offenders */}
        <div className="classic-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
            <Globe size={18} color="#2563eb" /> Top Client IPs
          </h3>

          {topIPs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {topIPs.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '0.6rem 0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                  <span className="font-mono" style={{ fontWeight: 600, color: '#0f172a' }}>{item.ip}</span>
                  <span className="badge-classic badge-classic-info">{item.count} Requests</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center', padding: '1.5rem' }}>
              No IP addresses recorded in current log stream.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
