# Resume Parser Frontend

Modern React frontend for the Resume Parser application built with Vite.

## Features

- 🎯 Drag-and-drop resume upload with progress tracking
- 📊 Candidate dashboard with statistics
- 👤 Detailed candidate profiles with extraction confidence scores
- 📨 Document request functionality
- 📄 Document upload and management
- 🎨 Modern dark theme with smooth animations

## Tech Stack

- **React** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP requests
- **Lucide React** - Icons
- **Vanilla CSS** - Pure CSS styling

## Getting Started

### Prerequisites

- Node.js (v20+)
- Django backend running on `http://localhost:8000`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will start on `http://localhost:5173`

## Project Structure

```
src/
├── components/          # React components
│   ├── UploadResume.jsx
│   ├── CandidateDashboard.jsx
│   └── CandidateProfile.jsx
├── services/           # API service layer
│   └── api.js
├── App.jsx            # Main app with routing
├── index.css          # Design system
└── main.jsx           # Entry point
```

## API Endpoints

The frontend connects to these backend endpoints:

- `POST /candidates/upload` - Upload resume
- `GET /candidates` - List all candidates
- `GET /candidates/<id>` - Get candidate details
- `POST /candidates/<id>/request-documents` - Request documents
- `POST /candidates/<id>/submit-documents` - Submit documents

## Features Overview

### Resume Upload
- Drag-and-drop support
- File validation (PDF, DOC, DOCX)
- Real-time upload progress
- Auto-redirect to dashboard

### Dashboard
- Statistics cards
- Sortable table
- Extraction status badges
- Click to view details

### Candidate Profile
- Extracted information display
- Confidence score indicators
- Document request interface
- Document upload form
- Request history
- Submitted documents viewer

## Styling

The app uses a custom design system with:
- Dark theme with purple/blue gradients
- Consistent spacing and typography
- Responsive layouts
- Smooth animations and transitions
- Loading states and skeletons

## Development

```bash
# Start dev server
npm run dev

# Run linter
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```
