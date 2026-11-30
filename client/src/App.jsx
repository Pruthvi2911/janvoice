import React, { useState, useEffect } from 'react';
import api from './api/index.js';
import Dashboard from './pages/Dashboard.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Survey from './pages/Survey.jsx';
import Feedback from './pages/Feedback.jsx';
import Impact from './pages/Impact.jsx';

import {
  LayoutDashboard,
  Building,
  PhoneCall,
  MessageSquare,
  BarChart3,
  RotateCcw,
  ShieldCheck,
  Check
} from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Sync with browser hash if present (e.g., #/projects)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '');
      if (hash.startsWith('projects/')) {
        const id = hash.split('/')[1];
        setSelectedProjectId(id);
        setCurrentPage('projectDetail');
      } else if (['dashboard', 'projects', 'survey', 'feedback', 'impact'].includes(hash)) {
        setCurrentPage(hash);
      }
    };

    if (window.location.hash) {
      handleHashChange();
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page, projectId = null) => {
    if (page === 'projectDetail' && projectId) {
      setSelectedProjectId(projectId);
      setCurrentPage('projectDetail');
      window.location.hash = `#/projects/${projectId}`;
    } else {
      setCurrentPage(page);
      window.location.hash = `#/${page}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDemo = async () => {
    if (!window.confirm('Reset all demo data back to initial realistic state?')) return;
    try {
      setIsResetting(true);
      await api.resetDemoData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3000);
      // Reload current screen data
      window.location.reload();
    } catch (err) {
      alert(`Reset error: ${err.message}`);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Government Tricolor Stripe */}
      <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-white to-emerald-600" />

      {/* Main Government Portal Header */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-50 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Logo & National Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigateTo('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center font-black text-xl shadow-md border border-blue-400/30">
              <PhoneCall className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold tracking-tight text-white">JanVoice</span>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Citizen Voice AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Public Infrastructure Feedback System • भारत सरकार
              </p>
            </div>
          </div>

          {/* Actions: Reset Demo Button */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleResetDemo}
              disabled={isResetting}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl border border-slate-700 transition flex items-center space-x-1.5 cursor-pointer shadow-xs disabled:opacity-50"
              title="Reset sample projects and responses to pristine state"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
              <span>{isResetting ? 'Resetting...' : resetSuccess ? 'Data Reset!' : 'Reset Demo Data'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-950/70 border-t border-slate-800/80 px-4">
          <nav className="max-w-7xl mx-auto flex items-center space-x-1 overflow-x-auto py-1 scrollbar-none">
            <button
              onClick={() => navigateTo('dashboard')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                currentPage === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => navigateTo('projects')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                currentPage === 'projects' || currentPage === 'projectDetail'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>Projects</span>
            </button>

            <button
              onClick={() => navigateTo('survey')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                currentPage === 'survey'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call Simulator</span>
            </button>

            <button
              onClick={() => navigateTo('feedback')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                currentPage === 'feedback'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Citizen Feedback</span>
            </button>

            <button
              onClick={() => navigateTo('impact')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                currentPage === 'impact'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Impact & Analytics</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {currentPage === 'dashboard' && <Dashboard onNavigate={navigateTo} />}
        {currentPage === 'projects' && <Projects onNavigate={navigateTo} />}
        {currentPage === 'projectDetail' && (
          <ProjectDetail projectId={selectedProjectId} onNavigate={navigateTo} />
        )}
        {currentPage === 'survey' && <Survey />}
        {currentPage === 'feedback' && <Feedback />}
        {currentPage === 'impact' && <Impact />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-6 text-xs text-center mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>JanVoice • Ministry of Infrastructure & Public Works Monitoring</span>
          </div>
          <p>
            Automated Voice Grievance Redressal in Hindi, English, and Telugu.
          </p>
        </div>
      </footer>
    </div>
  );
}
