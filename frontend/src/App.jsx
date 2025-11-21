import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import UploadResume from './components/UploadResume';
import CandidateDashboard from './components/CandidateDashboard';
import CandidateProfile from './components/CandidateProfile';
import { FileText } from 'lucide-react';

function App() {
  return (
    <Router>
      {/* Navigation */}
      <nav style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border-color)',
        padding: '1rem 0',
      }}>
        <div className="container">
          <div className="flex items-center gap-2">
            <div style={{
              background: 'var(--primary-gradient)',
              padding: '0.5rem',
              borderRadius: 'var(--radius-md)',
            }}>
              <FileText size={24} color="white" />
            </div>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <h2 className="mb-0" style={{ color: 'var(--text-primary)' }}>
                Resume Parser
              </h2>
            </Link>
          </div>
        </div>
      </nav>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<UploadResume />} />
        <Route path="/dashboard" element={<CandidateDashboard />} />
        <Route path="/candidates/:id" element={<CandidateProfile />} />
      </Routes>

      {/* Footer */}
      <footer style={{
        background: 'var(--surface)',
        borderTop: '1px solid var(--border-color)',
        padding: '2rem 0',
        textAlign: 'center',
        marginTop: 'auto',
      }}>
        <div className="container">
          <p className="text-sm mb-0" style={{ color: 'var(--text-tertiary)' }}>
            &copy; 2025 Resume Parser. Built with React + Vite + Django
          </p>
        </div>
      </footer>
    </Router>
  );
}

export default App;
