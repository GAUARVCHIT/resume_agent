import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadResume } from '../services/api';

const UploadResume = () => {
  const navigate = useNavigate();
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (file) => {
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    
    if (!validTypes.includes(file.type)) {
      return 'Please upload a PDF, DOC, or DOCX file';
    }
    
    if (file.size > 10 * 1024 * 1024) {
      return 'File size must be less than 10MB';
    }
    
    return null;
  };

  const handleUpload = async (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setUploading(true);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      await uploadResume(file);
      clearInterval(progressInterval);
      setProgress(100);
      setSuccess(true);
      
      // Redirect to dashboard after 1.5 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      clearInterval(progressInterval);
      setError(err.response?.data?.error || 'Failed to upload resume. Please try again.');
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
      <div className="text-center mb-4">
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          Resume Parser
        </h1>
        <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)' }}>
          Upload a resume to extract candidate information and start document collection
        </p>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="card">
          <div
            className={`upload-dropzone ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragActive ? 'var(--primary-color)' : 'var(--border-color)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--spacing-2xl)',
              textAlign: 'center',
              transition: 'var(--transition)',
              background: dragActive ? 'rgba(102, 126, 234, 0.05)' : 'transparent',
            }}
          >
            {!uploading && !success && (
              <>
                <div className="flex flex-column items-center gap-2">
                  <Upload size={48} color="var(--primary-color)" />
                  <h3>Drop your resume here</h3>
                  <p className="text-sm" style={{ marginBottom: 'var(--spacing-lg)' }}>
                    or click to browse
                  </p>
                  <label htmlFor="file-upload" className="btn btn-primary">
                    <FileText size={18} />
                    Choose File
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    style={{ display: 'none' }}
                    accept=".pdf,.doc,.docx"
                    onChange={handleChange}
                  />
                  <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
                    Supports PDF, DOC, DOCX (Max 10MB)
                  </p>
                </div>
              </>
            )}

            {uploading && (
              <div className="flex flex-column items-center gap-2">
                <div className="spinner"></div>
                <h4>Uploading and processing...</h4>
                <div className="progress" style={{ width: '100%', marginTop: 'var(--spacing-md)' }}>
                  <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="text-sm">{progress}%</p>
              </div>
            )}

            {success && (
              <div className="flex flex-column items-center gap-2 fade-in">
                <CheckCircle size={48} color="var(--success)" />
                <h3 style={{ color: 'var(--success)' }}>Upload Successful!</h3>
                <p className="text-sm">Redirecting to dashboard...</p>
              </div>
            )}
          </div>

          {error && (
            <div className="alert alert-error mt-3">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="text-center mt-4">
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/dashboard')}
          >
            View All Candidates
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadResume;
