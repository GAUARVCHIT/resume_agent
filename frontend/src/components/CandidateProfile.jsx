import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Building2, 
  Briefcase, 
  FileCheck,
  Send,
  CheckCircle,
  AlertCircle,
  Download
} from 'lucide-react';
import { getCandidateById, requestDocuments, submitDocument } from '../services/api';

const CandidateProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestingDocs, setRequestingDocs] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState('PAN');
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchCandidate();
  }, [id]);

  const fetchCandidate = async () => {
    try {
      setLoading(true);
      const data = await getCandidateById(id);
      setCandidate(data);
      setError('');
    } catch (err) {
      setError('Failed to load candidate details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestDocuments = async () => {
    try {
      setRequestingDocs(true);
      await requestDocuments(id, 'EMAIL');
      setRequestSuccess(true);
      setTimeout(() => setRequestSuccess(false), 3000);
      fetchCandidate(); // Refresh to get updated request log
    } catch (err) {
      setError('Failed to send document request');
      console.error(err);
    } finally {
      setRequestingDocs(false);
    }
  };

  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    try {
      setUploadingDoc(true);
      await submitDocument(id, selectedFile, selectedDocType);
      setSelectedFile(null);
      fetchCandidate(); // Refresh to show new document
    } catch (err) {
      setError('Failed to upload document');
      console.error(err);
    } finally {
      setUploadingDoc(false);
    }
  };

  const getConfidenceScore = (label, value) => {
    // 1. Try to get real score from backend
    const fieldKey = label.toLowerCase();
    if (candidate?.extraction_data?.confidence_scores?.[fieldKey] !== undefined) {
      return candidate.extraction_data.confidence_scores[fieldKey];
    }
    
    // 2. Fallback: if value exists, assume 100%, else 0%
    if (!value || (typeof value === 'string' && value.trim() === '')) return 0;
    return 100;
  };

  const renderConfidenceBar = (label, value) => {
    const score = getConfidenceScore(label, value);
    const color = score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--error)';
    
    return (
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs" style={{ color }}>{score}%</span>
        </div>
        <div className="progress">
          <div className="progress-bar" style={{ width: `${score}%`, background: color }}></div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading candidate details...</p>
        </div>
      </div>
    );
  }

  if (error && !candidate) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="alert alert-error">{error}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Header */}
      <button 
        className="btn btn-secondary btn-sm mb-3"
        onClick={() => navigate('/dashboard')}
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </button>

      <div className="mb-4">
        <h1 className="mb-1">{candidate?.name || 'Unnamed Candidate'}</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Candidate ID: {candidate?.id}
        </p>
      </div>

      {requestSuccess && (
        <div className="alert alert-success fade-in mb-3">
          <CheckCircle size={20} />
          <span>Document request sent successfully!</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error mb-3">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-2">
        {/* Left Column */}
        <div>
          {/* Profile Information */}
          <div className="card mb-3">
            <div className="card-header">
              <h3 className="card-title">Profile Information</h3>
            </div>
            <div className="card-body">
              <div className="flex flex-column gap-2">
                <div className="flex items-center gap-2">
                  <Mail size={18} color="var(--text-tertiary)" />
                  <div>
                    <p className="text-xs mb-0" style={{ color: 'var(--text-tertiary)' }}>Email</p>
                    <p className="mb-0">{candidate?.email || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Phone size={18} color="var(--text-tertiary)" />
                  <div>
                    <p className="text-xs mb-0" style={{ color: 'var(--text-tertiary)' }}>Phone</p>
                    <p className="mb-0">{candidate?.phone || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Building2 size={18} color="var(--text-tertiary)" />
                  <div>
                    <p className="text-xs mb-0" style={{ color: 'var(--text-tertiary)' }}>Company</p>
                    <p className="mb-0">{candidate?.company || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Briefcase size={18} color="var(--text-tertiary)" />
                  <div>
                    <p className="text-xs mb-0" style={{ color: 'var(--text-tertiary)' }}>Designation</p>
                    <p className="mb-0">{candidate?.designation || '—'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Skills */}
          {candidate?.skills && (
            <div className="card mb-3">
              <div className="card-header">
                <h3 className="card-title">Skills</h3>
              </div>
              <div className="card-body">
                <p style={{ whiteSpace: 'pre-wrap' }}>{candidate.skills}</p>
              </div>
            </div>
          )}

          {/* Extraction Confidence */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Extraction Confidence</h3>
            </div>
            <div className="card-body">
              {renderConfidenceBar('Name', candidate?.name)}
              {renderConfidenceBar('Email', candidate?.email)}
              {renderConfidenceBar('Phone', candidate?.phone)}
              {renderConfidenceBar('Company', candidate?.company)}
              {renderConfidenceBar('Designation', candidate?.designation)}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Document Request */}
          <div className="card mb-3">
            <div className="card-header">
              <h3 className="card-title">Document Collection</h3>
            </div>
            <div className="card-body">
              <p className="mb-3">
                Request PAN and Aadhaar documents from the candidate via email or SMS.
              </p>
              <button
                className="btn btn-primary w-full"
                onClick={handleRequestDocuments}
                disabled={requestingDocs}
              >
                {requestingDocs ? (
                  <>
                    <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
                    Sending Request...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Request Documents
                  </>
                )}
              </button>

              {/* Request History */}
              {candidate?.document_requests && candidate.document_requests.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-semibold mb-2">Request History</p>
                  {candidate.document_requests.map((req) => (
                    <div 
                      key={req.id} 
                      className="text-xs mb-2"
                      style={{ 
                        padding: 'var(--spacing-sm)', 
                        background: 'var(--surface-light)',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      <div className="flex justify-between mb-1">
                        <span className="font-medium">{req.channel}</span>
                        <span style={{ color: 'var(--text-tertiary)' }}>
                          {new Date(req.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mb-0" style={{ color: 'var(--text-tertiary)' }}>
                        {req.contact_value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Submitted Documents */}
          <div className="card mb-3">
            <div className="card-header">
              <h3 className="card-title">Submitted Documents</h3>
            </div>
            <div className="card-body">
              {candidate?.documents && candidate.documents.length > 0 ? (
                <div className="flex flex-column gap-2">
                  {candidate.documents.map((doc) => (
                    <div 
                      key={doc.id}
                      className="flex justify-between items-center"
                      style={{
                        padding: 'var(--spacing-md)',
                        background: 'var(--surface-light)',
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <FileCheck size={18} color="var(--success)" />
                        <div>
                          <p className="mb-0 font-semibold text-sm">{doc.document_type}</p>
                          <p className="mb-0 text-xs" style={{ color: 'var(--text-tertiary)' }}>
                            {new Date(doc.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <a 
                        href={`http://localhost:8000${doc.file}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        <Download size={14} />
                        View
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  No documents submitted yet
                </p>
              )}
            </div>
          </div>

          {/* Upload Documents */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Upload Documents</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleDocumentUpload}>
                <div className="form-group">
                  <label className="form-label">Document Type</label>
                  <select 
                    className="form-select"
                    value={selectedDocType}
                    onChange={(e) => setSelectedDocType(e.target.value)}
                  >
                    <option value="PAN">PAN Card</option>
                    <option value="AADHAAR">Aadhaar Card</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Select File</label>
                  <input
                    type="file"
                    className="form-input"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                  />
                  {selectedFile && (
                    <p className="text-xs mt-1" style={{ color: 'var(--success)' }}>
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={!selectedFile || uploadingDoc}
                >
                  {uploadingDoc ? (
                    <>
                      <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <FileCheck size={18} />
                      Upload Document
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;
