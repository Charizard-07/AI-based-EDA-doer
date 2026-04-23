import React, { useState } from 'react';
import ColumnCard from './ColumnCard';
import AuditLog from './AuditLog';

const s = {
  container: { width: '100%' },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  statsRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  statBox: {
    background: '#0f1520',
    border: '1px solid #1e2a3a',
    borderRadius: '12px',
    padding: '14px 24px',
    textAlign: 'center',
    minWidth: '90px',
  },
  statVal: {
    fontSize: '1.6rem',
    fontWeight: '800',
    color: '#f59e0b',
  },
  statLabel: {
    fontSize: '0.72rem',
    color: '#6b7a8d',
    marginTop: '2px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  buttons: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  btnPrimary: {
    background: '#f59e0b',
    color: '#000',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '10px',
    fontSize: '0.92rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  btnSuccess: {
    background: 'transparent',
    color: '#f59e0b',
    border: '1px solid #f59e0b',
    padding: '12px 24px',
    borderRadius: '10px',
    fontSize: '0.92rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  sectionTitle: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '16px',
    paddingBottom: '10px',
    borderBottom: '1px solid #1e2a3a',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  section: {
    marginBottom: '32px',
  },
  preview: {
    overflowX: 'auto',
    background: '#0f1520',
    borderRadius: '12px',
    border: '1px solid #1e2a3a',
    marginTop: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.82rem',
  },
  th: {
    padding: '12px 16px',
    background: '#0b1119',
    color: '#f59e0b',
    textAlign: 'left',
    fontWeight: '700',
    borderBottom: '1px solid #1e2a3a',
    whiteSpace: 'nowrap',
    fontSize: '0.78rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  td: {
    padding: '10px 16px',
    color: '#8899aa',
    borderBottom: '1px solid #0b1119',
    whiteSpace: 'nowrap',
  },
  loading: {
    textAlign: 'center',
    color: '#f59e0b',
    padding: '32px',
    fontSize: '0.95rem',
    background: '#0f1520',
    borderRadius: '12px',
    border: '1px solid #1e2a3a',
    marginTop: '16px',
  },
  previewShape: {
    color: '#6b7a8d',
    fontSize: '0.78rem',
    marginTop: '10px',
    textAlign: 'right',
  },
  emptyState: {
    textAlign: 'center',
    padding: '48px 24px',
    color: '#6b7a8d',
    background: '#0f1520',
    borderRadius: '12px',
    border: '1px dashed #1e2a3a',
    fontSize: '0.88rem',
    marginTop: '16px',
  }
};

function Dashboard({ sessionData }) {
  const { session_id, shape, profile, recommendations } = sessionData;
  const [transforms, setTransforms] = useState(recommendations);
  const [preview, setPreview] = useState(null);
  const [auditLog, setAuditLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewShape, setPreviewShape] = useState(null);

  const handleColumnChange = (colName, newConfig) => {
    setTransforms(prev => ({ ...prev, [colName]: newConfig }));
  };

  const handleApply = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://127.0.0.1:8000/preview/${session_id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(transforms),
      });
      const data = await res.json();
      setPreview(data.preview);
      setAuditLog(data.audit_log);
      setPreviewShape(data.shape);
    } catch (err) {
      alert('Error applying transforms. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const token = localStorage.getItem('token');
    window.open(`http://127.0.0.1:8000/download/${session_id}?token=${token}`, '_blank');
  };

  return (
    <div style={s.container}>

      {/* Top bar */}
      <div style={s.topBar}>
        <div style={s.statsRow}>
          <div style={s.statBox}>
            <div style={s.statVal}>{shape.rows.toLocaleString()}</div>
            <div style={s.statLabel}>Rows</div>
          </div>
          <div style={s.statBox}>
            <div style={s.statVal}>{shape.cols}</div>
            <div style={s.statLabel}>Columns</div>
          </div>
          <div style={s.statBox}>
            <div style={s.statVal}>{Object.keys(profile).filter(c => profile[c].is_numeric).length}</div>
            <div style={s.statLabel}>Numeric</div>
          </div>
          <div style={s.statBox}>
            <div style={s.statVal}>{Object.keys(profile).filter(c => !profile[c].is_numeric).length}</div>
            <div style={s.statLabel}>Categorical</div>
          </div>
        </div>

        <div style={s.buttons}>
          <button style={s.btnPrimary} onClick={handleApply} disabled={loading}>
            ⚡ Apply Transforms
          </button>
          {preview && (
            <button style={s.btnSuccess} onClick={handleDownload}>
              ⬇️ Download CSV
            </button>
          )}
        </div>
      </div>

      {/* Column cards */}
      <div style={s.section}>
        <div style={s.sectionTitle}>
          🔍 Column Analysis & Controls
        </div>
        {Object.keys(profile).map(col => (
          <ColumnCard
            key={col}
            colName={col}
            profile={profile[col]}
            config={transforms[col] || {
              imputation: 'none',
              outlier: 'none',
              encoding: 'none',
              scaling: 'none',
              drop: false,
              reason: ''
            }}
            onChange={handleColumnChange}
          />
        ))}
      </div>

      {/* Audit log */}
      <AuditLog auditLog={auditLog} />

      {/* Preview */}
      {loading && (
        <div style={s.loading}>⏳ Applying transforms, please wait...</div>
      )}

      {!loading && preview && (
        <div style={s.section}>
          <div style={s.sectionTitle}>👁️ Data Preview</div>
          <div style={s.preview}>
            <table style={s.table}>
              <thead>
                <tr>
                  {Object.keys(preview[0]).map(col => (
                    <th key={col} style={s.th}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#0f1520' : '#0b1119' }}>
                    {Object.values(row).map((val, j) => (
                      <td key={j} style={s.td}>{String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {previewShape && (
            <div style={s.previewShape}>
              Final shape: {previewShape.rows.toLocaleString()} rows × {previewShape.cols} cols
            </div>
          )}
        </div>
      )}

      {!loading && !preview && (
        <div style={s.emptyState}>
          Click <strong style={{ color: '#f59e0b' }}>⚡ Apply Transforms</strong> to preview your cleaned dataset
        </div>
      )}

    </div>
  );
}

export default Dashboard;