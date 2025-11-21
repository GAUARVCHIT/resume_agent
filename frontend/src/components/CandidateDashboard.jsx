import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, Building2, Mail, Upload } from 'lucide-react';
import { getCandidates } from '../services/api';

const CandidateDashboard = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const data = await getCandidates();
      setCandidates(data);
      setError('');
    } catch (err) {
      setError('Failed to load candidates');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getExtractionStatus = (candidate) => {
    // 1. Try to use real confidence scores from backend
    if (candidate?.extraction_data?.confidence_scores) {
      const scores = Object.values(candidate.extraction_data.confidence_scores);
      if (scores.length > 0) {
        const average = scores.reduce((a, b) => a + b, 0) / scores.length;
        const label = `${Math.round(average)}% Confidence`;
        
        if (average >= 80) return { label, class: 'badge-success' };
        if (average >= 50) return { label, class: 'badge-warning' };
        return { label, class: 'badge-error' };
      }
    }

    // 2. Fallback: use filled fields logic
    const fields = [candidate.name, candidate.email, candidate.phone, candidate.company, candidate.designation];
    const filledFields = fields.filter(field => field && field.trim() !== '').length;
    const percentage = (filledFields / fields.length) * 100;
    
    if (percentage >= 80) return { label: 'Complete', class: 'badge-success' };
    if (percentage >= 50) return { label: 'Partial', class: 'badge-warning' };
    return { label: 'Incomplete', class: 'badge-error' };
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="mb-1">Candidate Dashboard</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            View and manage all candidates
          </p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/')}
        >
          <Upload size={18} />
          Upload Resume
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-3 mb-4">
        <div className="card">
          <div className="flex items-center gap-2">
            <div style={{ 
              background: 'var(--primary-gradient)',
              padding: 'var(--spacing-md)',
              borderRadius: 'var(--radius-md)',
            }}>
              <Users size={24} color="white" />
            </div>
            <div>
              <p className="text-xs text-tertiary mb-0">Total Candidates</p>
              <h2 className="mb-0">{candidates.length}</h2>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2">
            <div style={{ 
              background: 'var(--success)',
              padding: 'var(--spacing-md)',
              borderRadius: 'var(--radius-md)',
            }}>
              <Mail size={24} color="white" />
            </div>
            <div>
              <p className="text-xs text-tertiary mb-0">With Email</p>
              <h2 className="mb-0">
                {candidates.filter(c => c.email).length}
              </h2>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2">
            <div style={{ 
              background: 'var(--info)',
              padding: 'var(--spacing-md)',
              borderRadius: 'var(--radius-md)',
            }}>
              <Building2 size={24} color="white" />
            </div>
            <div>
              <p className="text-xs text-tertiary mb-0">With Company</p>
              <h2 className="mb-0">
                {candidates.filter(c => c.company).length}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading candidates...</p>
          </div>
        ) : error ? (
          <div style={{ padding: 'var(--spacing-xl)' }}>
            <div className="alert alert-error">
              {error}
            </div>
            <button className="btn btn-secondary" onClick={fetchCandidates}>
              Retry
            </button>
          </div>
        ) : candidates.length === 0 ? (
          <div className="loading-container">
            <Users size={48} color="var(--text-tertiary)" />
            <h3>No candidates yet</h3>
            <p className="text-sm">Upload a resume to get started</p>
            <button className="btn btn-primary mt-2" onClick={() => navigate('/')}>
              <Upload size={18} />
              Upload Resume
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th>Uploaded</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((candidate) => {
                  const status = getExtractionStatus(candidate);
                  return (
                    <tr
                      key={candidate.id}
                      onClick={() => navigate(`/candidates/${candidate.id}`)}
                      className="fade-in"
                    >
                      <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {candidate.name || <span style={{ color: 'var(--text-tertiary)' }}>—</span>}
                      </td>
                      <td>{candidate.email || <span style={{ color: 'var(--text-tertiary)' }}>—</span>}</td>
                      <td>{candidate.company || <span style={{ color: 'var(--text-tertiary)' }}>—</span>}</td>
                      <td>{candidate.designation || <span style={{ color: 'var(--text-tertiary)' }}>—</span>}</td>
                      <td>
                        <span className={`badge ${status.class}`}>
                          {status.label}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span className="text-sm">{formatDate(candidate.created_at)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateDashboard;
