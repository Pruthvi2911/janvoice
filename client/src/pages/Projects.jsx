import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import {
  Building2,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Star,
  ArrowRight,
  Filter,
  Search
} from 'lucide-react';

export default function Projects({ onNavigate }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);
        const data = await api.getProjects();
        setProjects(data || []);
      } catch (err) {
        console.error('Failed to load projects:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  const categories = ['all', 'roads', 'water', 'drainage', 'sanitation'];
  const states = ['all', ...new Set(projects.map((p) => p.state).filter(Boolean))];

  const filteredProjects = projects.filter((p) => {
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesState = stateFilter === 'all' || p.state === stateFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesState && matchesSearch;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-600 font-medium text-sm">Loading infrastructure projects...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Public Infrastructure Projects
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Overview of monitored completed works with citizen satisfaction scores and grievance counts.
          </p>
        </div>

        {/* Search */}
        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search project name, district..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
          <Filter className="w-3.5 h-3.5" />
          <span>Category:</span>
        </div>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategoryFilter(c)}
            className={`text-xs px-3 py-1.5 rounded-lg capitalize font-medium transition cursor-pointer ${
              categoryFilter === c
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {c}
          </button>
        ))}

        <div className="h-4 w-[1px] bg-slate-300 mx-2 hidden sm:block" />

        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
          <span>State:</span>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="bg-slate-100 text-slate-700 rounded-lg px-2 py-1 text-xs font-medium focus:outline-none cursor-pointer"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All States' : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((p) => {
          const isLowScore = p.satisfactionScore !== null && p.satisfactionScore < 3.0;
          return (
            <div
              key={p.id}
              onClick={() => onNavigate('projectDetail', p.id)}
              className={`bg-white rounded-2xl border transition-all duration-200 p-6 flex flex-col justify-between shadow-xs hover:shadow-md cursor-pointer ${
                isLowScore
                  ? 'border-rose-300 hover:border-rose-400'
                  : 'border-slate-200 hover:border-blue-300'
              }`}
            >
              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                    {p.category}
                  </span>
                  <div
                    className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                      isLowScore
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : p.satisfactionScore >= 4.0
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}
                  >
                    <Star className="w-3 h-3 fill-current" />
                    <span>{p.satisfactionScore !== null ? `${p.satisfactionScore} / 5.0` : 'Pending'}</span>
                  </div>
                </div>

                {/* Project Title */}
                <h3 className="text-base font-bold text-slate-900 line-clamp-2 leading-snug">
                  {p.name}
                </h3>

                {/* Department & District */}
                <p className="text-xs text-slate-500 mt-1.5 flex items-center space-x-1.5">
                  <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{p.department}</span>
                </p>

                <div className="flex items-center space-x-4 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{p.district}, {p.state}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{p.completed_date}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Card Footer */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3 text-slate-600">
                  <span><strong>{p.totalSurveys || 0}</strong> calls</span>
                  <span className="text-slate-300">•</span>
                  <span className={p.openComplaints > 0 ? 'text-rose-600 font-semibold' : ''}>
                    <strong>{p.openComplaints || 0}</strong> open
                  </span>
                </div>

                <span className="text-blue-600 font-medium flex items-center space-x-1 hover:underline">
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
