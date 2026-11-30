import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import {
  Search,
  Filter,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Building2,
  Calendar,
  MessageSquare,
  Sparkles
} from 'lucide-react';

export default function Feedback() {
  const [complaints, setComplaints] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [actionInProgress, setActionInProgress] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [complaintsData, projectsData] = await Promise.all([
        api.getComplaints({
          projectId: selectedProject,
          status: selectedStatus,
          complaintType: selectedType,
          search
        }),
        api.getProjects()
      ]);
      setComplaints(complaintsData || []);
      setProjects(projectsData || []);
    } catch (err) {
      console.error('Failed to load feedback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProject, selectedStatus, selectedType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleResolveToggle = async (complaintId) => {
    try {
      setActionInProgress(complaintId);
      // Instant optimistic UI update
      setComplaints((prev) =>
        prev.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status: c.status === 'resolved' ? 'open' : 'resolved',
                resolved_at: c.status === 'resolved' ? null : new Date().toISOString()
              }
            : c
        )
      );

      await api.resolveComplaint(complaintId);
    } catch (err) {
      alert(`Failed to update complaint: ${err.message}`);
      loadData();
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Citizen Grievance Resolution & Feedback
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time citizen complaints recorded from voice calls with instant "Mark as resolved" action.
          </p>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative min-w-[300px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search complaint text, resident ID..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
          />
        </form>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters:</span>
        </div>

        {/* Project Selector */}
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none cursor-pointer"
        >
          <option value="">All Monitored Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        {/* Status Selector */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none cursor-pointer"
        >
          <option value="">All Statuses (Open & Resolved)</option>
          <option value="open">Open Complaints Only</option>
          <option value="resolved">Resolved Complaints Only</option>
        </select>

        {/* Grievance Type Selector */}
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none cursor-pointer"
        >
          <option value="">All Issue Categories</option>
          <option value="potholes">Potholes / Road Damage</option>
          <option value="leakage">Pipeline Leakage</option>
          <option value="no water supply">No Water Supply</option>
          <option value="waterlogging">Waterlogging & Drain Block</option>
          <option value="poor quality">Poor Quality Materials</option>
          <option value="delay">Project Delay</option>
          <option value="officials unresponsive">Officials Unresponsive</option>
          <option value="other">Other Issues</option>
        </select>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Loading citizen feedback...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center max-w-lg mx-auto">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Complaints Match Filters</h3>
          <p className="text-xs text-slate-500 mt-1">
            All issues for this criteria are either resolved or no grievances have been logged yet.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((item) => {
            const isResolved = item.status === 'resolved';
            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-5 transition-all shadow-xs hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isResolved ? 'border-slate-200 bg-slate-50/40' : 'border-rose-200 bg-white'
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-xs text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md">
                      {item.resident_id}
                    </span>

                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        isResolved
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}
                    >
                      {item.status}
                    </span>

                    <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md capitalize">
                      {item.complaint_type}
                    </span>

                    {item.score && (
                      <span className="text-xs font-medium text-slate-500">
                        Score: {item.score}/5
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    "{item.complaint_text}"
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="font-semibold text-slate-700 flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      <span>{item.projectName}</span>
                    </span>
                    <span>•</span>
                    <span>{item.district}, {item.state}</span>
                    <span>•</span>
                    <span>Logged: {item.created_at}</span>
                    {item.resolved_at && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-700 font-medium">
                          Resolved: {item.resolved_at}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Instant "Mark as resolved" Button */}
                <div className="shrink-0 flex items-center space-x-2">
                  <button
                    onClick={() => handleResolveToggle(item.id)}
                    disabled={actionInProgress === item.id}
                    className={`text-xs font-semibold py-2.5 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1.5 shadow-xs ${
                      isResolved
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-700/20'
                    }`}
                  >
                    {isResolved ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reopen</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark as Resolved</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
