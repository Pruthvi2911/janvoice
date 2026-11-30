import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import StatCard from '../components/StatCard.jsx';
import { ProjectSatisfactionChart } from '../components/Charts.jsx';
import {
  Users,
  CheckCircle,
  Star,
  AlertTriangle,
  ArrowRight,
  Building2,
  TrendingDown,
  MapPin,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';

export default function Dashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        const res = await api.getDashboardStats();
        setData(res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-600 font-medium text-sm">Loading citizen feedback dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto my-12 p-6 bg-red-50 border border-red-200 rounded-2xl text-center text-red-700">
        <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-red-600" />
        <p className="font-semibold">Failed to load dashboard data</p>
        <p className="text-xs mt-1">{error}</p>
      </div>
    );
  }

  const { headline, projects = [], needsAttention = [] } = data || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Title & Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>National Infrastructure Monitoring</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Citizen Voice Feedback Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time citizen sentiment analysis and grievance tracking for completed public projects.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('survey')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl text-xs shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
          >
            <span>Simulate Citizen Call</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 1. Headline Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Citizens Contacted"
          value={headline?.citizensContacted || 0}
          subtext={`${headline?.completedSurveys || 0} completed surveys`}
          icon={Users}
          color="blue"
        />

        <StatCard
          title="Survey Completion Rate"
          value={`${headline?.completionRate || 0}%`}
          subtext={`${headline?.answerRate || 0}% call answer rate`}
          icon={CheckCircle}
          color="green"
        />

        <StatCard
          title="Overall Satisfaction"
          value={`${headline?.overallSatisfaction || 0} / 5`}
          subtext="Computed average score across all questions"
          icon={Star}
          color="amber"
        />

        <StatCard
          title="Open Complaints"
          value={headline?.openComplaints || 0}
          subtext={`${headline?.totalComplaints || 0} total grievances logged`}
          icon={AlertTriangle}
          color="red"
          highlight={(headline?.openComplaints || 0) > 0}
        />
      </div>

      {/* 2. Needs Attention List (< 3.0 in Red) */}
      {needsAttention.length > 0 && (
        <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-rose-600 text-white rounded-xl shadow-xs">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-rose-950">
                  Needs Immediate Attention (Satisfaction &lt; 3.0)
                </h2>
                <p className="text-xs text-rose-700">
                  Projects scoring below the 3.0 benchmark require quality audits and engineering rectification.
                </p>
              </div>
            </div>
            <span className="bg-rose-200/80 text-rose-900 text-xs font-bold px-3 py-1 rounded-full border border-rose-300">
              {needsAttention.length} Project{needsAttention.length > 1 ? 's' : ''} Flagged
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {needsAttention.map((proj) => (
              <div
                key={proj.id}
                onClick={() => onNavigate('projectDetail', proj.id)}
                className="bg-white rounded-xl p-4 border border-rose-200 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="text-xs uppercase font-semibold text-rose-600 tracking-wider">
                      {proj.category}
                    </span>
                    <span className="bg-rose-600 text-white font-bold text-xs px-2 py-0.5 rounded-full">
                      {proj.satisfactionScore || '0.0'} / 5.0
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm mt-2 line-clamp-2">
                    {proj.name}
                  </h3>

                  <div className="flex items-center text-xs text-slate-500 mt-2 space-x-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{proj.district}, {proj.state}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-rose-700 font-semibold">
                    {proj.openComplaintCount || 0} active complaint{proj.openComplaintCount !== 1 ? 's' : ''}
                  </span>
                  <span className="text-blue-600 font-medium flex items-center space-x-1">
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Project Comparison Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Project Satisfaction Comparison
            </h2>
            <p className="text-xs text-slate-500">
              Average citizen satisfaction ratings out of 5.0 across all monitored infrastructure projects.
            </p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-medium">
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-600" />
              <span>Good (&gt;= 4.0)</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-500" />
              <span>Moderate (3.0 - 3.9)</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-sm bg-rose-500" />
              <span>Needs Attention (&lt; 3.0)</span>
            </span>
          </div>
        </div>

        <ProjectSatisfactionChart
          data={projects.map((p) => ({
            id: p.id,
            name: p.name.length > 20 ? p.name.substring(0, 18) + '...' : p.name,
            fullName: p.name,
            satisfaction: p.satisfactionScore || 0
          }))}
        />
      </div>
    </div>
  );
}
