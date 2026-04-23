import React from 'react';

const styles = {
  container: {
    background: '#1a1d2e',
    border: '1px solid #2a2d3e',
    borderRadius: '12px',
    padding: '20px',
    marginTop: '24px',
  },
  title: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#48cae4',
    marginBottom: '16px',
  },
  empty: {
    color: '#888',
    fontSize: '0.85rem',
    fontStyle: 'italic',
  },
  log: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  item: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    background: '#0f1117',
    borderRadius: '8px',
    padding: '10px 14px',
  },
  col: {
    color: '#6c63ff',
    fontWeight: '700',
    fontSize: '0.85rem',
    minWidth: '120px',
  },
  action: {
    color: '#aaa',
    fontSize: '0.85rem',
  }
};

function AuditLog({ auditLog }) {
  return (
    <div style={styles.container}>
      <div style={styles.title}>📋 Audit Log</div>
      {!auditLog || auditLog.length === 0 ? (
        <div style={styles.empty}>No transforms applied yet. Click "Apply Transforms" to see changes.</div>
      ) : (
        <div style={styles.log}>
          {auditLog.map((entry, i) => (
            <div key={i} style={styles.item}>
              <span style={styles.col}>{entry.column}</span>
              <span style={styles.action}>→ {entry.action}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AuditLog;