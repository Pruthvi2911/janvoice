import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Star,
  MessageSquare,
  AlertCircle,
  Clock,
  ShieldCheck
} from 'lucide-react';

export default function ProjectDetail({ projectId, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('feedback'); // 'feedback' | 'complaints'

  useEffect(() => {
    async function loadProject() {
      try {
        setLoading(true);
        const res = await api.getProjectDetail(projectId);
        setData(res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (projectId) {
      loadProject();
    }
  }, [projectId]);

  const handleToggleResolve = async (complaintId) => {
    try {
      await api.resolveComplaint(complaintId);
      // Reload project details to reflect changes
      const updated = await api.getProjectDetail(projectId);
      setData(updated);
    } catch (err) {
      alert(`Error updating complaint: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-600 font-medium text-sm">Loading project details and feedback...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto my-12 p-6 bg-red-50 border border-red-200 rounded-2xl text-center text-red-700">
        <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-red-600" />
        <p className="font-semibold">Failed to load project details</p>
        <button
          onClick={() => onNavigate('projects')}
          className="mt-4 text-xs bg-red-600 text-white font-medium py-2 px-4 rounded-xl cursor-pointer"
        >
          Return to Projects
        </button>
      </div>
    );
  }

  const { project, feedback = [], topComplaints = [], complaints = [] } = data;
  const isNeedsAttention = project.satisfactionScore !== null && project.satisfactionScore < 3.0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Back Button */}
      <button
        onClick={() => onNavigate('projects')}
        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Projects Overview</span>
      </button>

      {/* Project Banner Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-blue-100 text-blue-800">
                {project.category}
              </span>
              {isNeedsAttention && (
                <span className="text-xs uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-rose-100 text-rose-800 border border-rose-300">
                  Needs Attention (&lt; 3.0)
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
              {project.name}
            </h1>

            <p className="text-sm text-slate-600 flex items-center space-x-1.5">
              <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{project.department}</span>
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2">
              <div className="flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{project.district}, {project.state}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Completed: {project.completed_date}</span>
              </div>
            </div>
          </div>

          {/* Headline Stats on Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
              <div className="text-xs font-medium text-slate-500">Citizen Score</div>
              <div className={`text-2xl font-black mt-1 ${isNeedsAttention ? 'text-rose-600' : 'text-blue-700'}`}>
                {project.satisfactionScore !== null ? `${project.satisfactionScore}` : 'N/A'}
                <span className="text-xs font-normal text-slate-400"> / 5</span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
              <div className="text-xs font-medium text-slate-500">Citizen Calls</div>
              <div className="text-2xl font-black text-slate-800 mt-1">
                {project.totalSurveys || 0}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center col-span-2 sm:col-span-1">
              <div className="text-xs font-medium text-slate-500">Open Complaints</div>
              <div className={`text-2xl font-black mt-1 ${project.openComplaints > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {project.openComplaints || 0}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Complaints Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>Top Grievances & Reported Issues</span>
        </h2>

        {topComplaints.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No formal complaints recorded for this project.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {topComplaints.map((c, i) => (
              <div key={i} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 capitalize block">
                    {c.complaint_type}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {c.openCount} open • {c.resolvedCount} resolved
                  </span>
                </div>
                <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2 py-0.5 rounded-full">
                  {c.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs: Feedback Transcripts vs Complaints */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('feedback')}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'feedback'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>What Residents Said ({feedback.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('complaints')}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'complaints'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Complaints & Actions ({complaints.length})</span>
          </button>
        </div>

        {/* Tab 1: What Residents Said */}
        {activeTab === 'feedback' && (
          <div className="space-y-3">
            {feedback.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-xs">
                No resident answers logged yet. Use the Call Simulator to record real citizen feedback.
              </div>
            ) : (
              feedback.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-xs text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md">
                        {item.resident_id}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 uppercase">
                        {item.language === 'hi' ? 'Hindi' : item.language === 'te' ? 'Telugu' : 'English'}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          item.sentiment === 'positive'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : item.sentiment === 'negative'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {item.sentiment} ({item.score}/5)
                      </span>
                      {item.complaint_type && (
                        <span className="text-[11px] bg-red-50 text-red-700 px-2 py-0.5 rounded-md font-medium border border-red-200">
                          {item.complaint_type}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 font-medium mb-1">
                    Q{item.question_id}: {item.question_text}
                  </p>
                  <p className="text-sm text-slate-900 bg-slate-50/70 p-3 rounded-xl border border-slate-100 italic">
                    "{item.answer_text}"
                  </p>

                  <div className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
                    <span>{item.created_at}</span>
                    {item.is_followup === 1 && (
                      <span className="text-purple-600 font-medium">Follow-up clarification</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Complaints & Actions */}
        {activeTab === 'complaints' && (
          <div className="space-y-3">
            {complaints.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-xs">
                No open or resolved complaints recorded for this project.
              </div>
            ) : (
              complaints.map((c) => (
                <div
                  key={c.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                        {c.resident_id}
                      </span>
                      <span className="text-xs uppercase font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                        {c.complaint_type}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          c.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {c.status === 'resolved' ? 'Resolved' : 'Open'}
                      </span>
                    </div>

                    <p className="text-sm text-slate-900 font-medium pt-1">
                      "{c.complaint_text}"
                    </p>

                    <div className="text-[11px] text-slate-400 flex items-center space-x-3 pt-1">
                      <span>Logged: {c.created_at}</span>
                      {c.resolved_at && (
                        <span className="text-emerald-700">Resolved at: {c.resolved_at}</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleResolve(c.id)}
                    className={`shrink-0 text-xs font-semibold py-2 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1.5 ${
                      c.status === 'resolved'
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{c.status === 'resolved' ? 'Reopen Complaint' : 'Mark as Resolved'}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
