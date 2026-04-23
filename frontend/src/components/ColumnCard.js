import React from 'react';

const styles = {
  card: {
    background: '#1a1d2e',
    border: '1px solid #2a2d3e',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '16px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  colName: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#6c63ff',
  },
  badge: {
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
  },
  numericBadge: {
    background: '#1e3a5f',
    color: '#48cae4',
  },
  categoricalBadge: {
    background: '#2d1b4e',
    color: '#b39ddb',
  },
  stats: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
    marginBottom: '16px',
  },
  stat: {
    background: '#0f1117',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '0.8rem',
    color: '#aaa',
  },
  statVal: {
    fontWeight: '700',
    color: '#e0e0e0',
    display: 'block',
    fontSize: '0.95rem',
  },
  reason: {
    background: '#0f1117',
    border: '1px solid #2a2d3e',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.82rem',
    color: '#888',
    marginBottom: '16px',
    fontStyle: 'italic',
  },
  controls: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '12px',
  },
  control: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '0.75rem',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  select: {
    background: '#0f1117',
    border: '1px solid #2a2d3e',
    borderRadius: '6px',
    color: '#e0e0e0',
    padding: '8px 10px',
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
  dropToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '12px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    color: '#ff6b6b',
  },
  dropped: {
    opacity: 0.4,
  }
};

function ColumnCard({ colName, profile, config, onChange }) {
  const isNumeric = profile.is_numeric;
  const isDrop = config.drop;

  const handleChange = (key, value) => {
    onChange(colName, { ...config, [key]: value });
  };

  return (
    <div style={{ ...styles.card, ...(isDrop ? { opacity: 0.4 } : {}) }}>
      <div style={styles.header}>
        <span style={styles.colName}>{colName}</span>
        <span style={{
          ...styles.badge,
          ...(isNumeric ? styles.numericBadge : styles.categoricalBadge)
        }}>
          {isNumeric ? '🔢 Numeric' : '🔤 Categorical'}
        </span>
      </div>

      <div style={styles.stats}>
        <div style={styles.stat}>
          Nulls <span style={styles.statVal}>{profile.null_pct}%</span>
        </div>
        <div style={styles.stat}>
          Unique <span style={styles.statVal}>{profile.unique_count}</span>
        </div>
        <div style={styles.stat}>
          Rows <span style={styles.statVal}>{profile.total_rows}</span>
        </div>
        {isNumeric && (
          <>
            <div style={styles.stat}>
              Mean <span style={styles.statVal}>{profile.mean ?? 'N/A'}</span>
            </div>
            <div style={styles.stat}>
              Std <span style={styles.statVal}>{profile.std ?? 'N/A'}</span>
            </div>
          </>
        )}
        {!isNumeric && profile.sample_values && (
          <div style={styles.stat}>
            Samples <span style={styles.statVal}>{profile.sample_values.slice(0, 3).join(', ')}</span>
          </div>
        )}
      </div>

      {config.reason && (
        <div style={styles.reason}>💡 {config.reason}</div>
      )}

      <div style={styles.controls}>
        <div style={styles.control}>
          <label style={styles.label}>Imputation</label>
          <select style={styles.select} value={config.imputation} onChange={e => handleChange('imputation', e.target.value)}>
            <option value="none">None</option>
            <option value="mean">Mean</option>
            <option value="median">Median</option>
            <option value="mode">Mode</option>
            <option value="constant">Constant</option>
            <option value="drop_rows">Drop Rows</option>
          </select>
        </div>

        <div style={styles.control}>
          <label style={styles.label}>Outlier Treatment</label>
          <select style={styles.select} value={config.outlier} onChange={e => handleChange('outlier', e.target.value)}>
            <option value="none">None</option>
            <option value="iqr_cap">IQR Cap</option>
            <option value="zscore_cap">Z-Score Cap</option>
            <option value="drop_outliers">Drop Outliers</option>
          </select>
        </div>

        <div style={styles.control}>
          <label style={styles.label}>Encoding</label>
          <select style={styles.select} value={config.encoding} onChange={e => handleChange('encoding', e.target.value)}>
            <option value="none">None</option>
            <option value="label">Label</option>
            <option value="onehot">One-Hot</option>
          </select>
        </div>

        <div style={styles.control}>
          <label style={styles.label}>Scaling</label>
          <select style={styles.select} value={config.scaling} onChange={e => handleChange('scaling', e.target.value)}>
            <option value="none">None</option>
            <option value="standard">Standard</option>
            <option value="minmax">MinMax</option>
            <option value="robust">Robust</option>
          </select>
        </div>
      </div>

      <label style={{ ...styles.dropToggle, opacity: 1, pointerEvents: 'all' }} onClick={e => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={isDrop}
          onChange={e => {
            e.stopPropagation();
            handleChange('drop', e.target.checked);
          }}
        />
        Drop this column
      </label>
    </div>
  );
}

export default ColumnCard;