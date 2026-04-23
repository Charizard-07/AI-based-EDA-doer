import React, { useState } from 'react';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 24px',
  },
  dropzone: {
    width: '100%',
    maxWidth: '580px',
    border: '2px dashed #1e2a3a',
    borderRadius: '20px',
    padding: '60px 40px',
    textAlign: 'center',
    cursor: 'pointer',
    background: '#0f1520',
    transition: 'all 0.2s',
  },
  dropzoneHover: {
    background: '#0b1119',
    borderColor: '#f59e0b',
  },
  iconWrap: {
    width: '72px', height: '72px',
    background: 'rgba(245,158,11,0.1)',
    borderRadius: '16px',
    display: 'flex', alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
    fontSize: '32px',
  },
  title: {
    fontSize: '1.4rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '8px',
  },
  subtitle: {
    color: '#6b7a8d',
    fontSize: '0.88rem',
    marginBottom: '28px',
  },
  button: {
    background: '#f59e0b',
    color: '#000',
    border: 'none',
    padding: '12px 32px',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  loading: {
    marginTop: '28px',
    textAlign: 'center',
    color: '#f59e0b',
    fontSize: '0.95rem',
  },
  loadingBar: {
    width: '100%',
    maxWidth: '580px',
    height: '3px',
    background: '#1e2a3a',
    borderRadius: '2px',
    marginTop: '12px',
    overflow: 'hidden',
  },
  loadingFill: {
    height: '100%',
    width: '40%',
    background: '#f59e0b',
    borderRadius: '2px',
    animation: 'slide 1.2s ease-in-out infinite',
  },
  error: {
    marginTop: '16px',
    color: '#ff6b6b',
    textAlign: 'center',
    fontSize: '0.88rem',
    background: '#2a1515',
    border: '1px solid #ff4444',
    borderRadius: '10px',
    padding: '10px 20px',
    maxWidth: '580px',
    width: '100%',
  },
  chips: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: '20px',
  },
  chip: {
    padding: '4px 12px',
    border: '1px solid #1e2a3a',
    borderRadius: '20px',
    fontSize: '0.73rem',
    color: '#6b7a8d',
  }
};

function UploadZone({ onUploadSuccess }) {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState('');

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }

    setError(null);
    setLoading(true);
    setStep('Uploading your CSV...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      setStep('AI is analyzing your dataset...');
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');

      const data = await res.json();
      setStep('Done!');
      onUploadSuccess(data);
    } catch (err) {
      setError('Something went wrong. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(350%); }
        }
      `}</style>

      <div
        style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneHover : {}) }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('csv-input').click()}
      >
        <div style={styles.iconWrap}>📂</div>
        <div style={styles.title}>Drop your CSV file here</div>
        <div style={styles.subtitle}>or click to browse your files</div>
        <button
          style={styles.button}
          onClick={(e) => { e.stopPropagation(); document.getElementById('csv-input').click(); }}
        >
          Choose CSV File
        </button>
        <input
          id="csv-input"
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <div style={styles.chips}>
          {['Missing Values', 'Outlier Detection', 'Auto Encoding', 'Smart Scaling', 'Feature Profiling'].map(c => (
            <span key={c} style={styles.chip}>{c}</span>
          ))}
        </div>
      </div>

      {loading && (
        <div style={styles.loading}>
          <div>⏳ {step}</div>
          <div style={{ marginTop: '6px', color: '#6b7a8d', fontSize: '0.82rem' }}>
            This may take a few seconds while AI analyzes your data...
          </div>
          <div style={styles.loadingBar}>
            <div style={styles.loadingFill} />
          </div>
        </div>
      )}

      {error && <div style={styles.error}>⚠️ {error}</div>}
    </div>
  );
}

export default UploadZone;