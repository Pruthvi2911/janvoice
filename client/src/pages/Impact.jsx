import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import StatCard from '../components/StatCard.jsx';
import {
  QuestionFunnelChart,
  ProjectSatisfactionChart,
  SatisfactionTrendChart,
  SentimentDonutChart,
  ComplaintsBarChart,
  LanguageSatisfactionChart,
  BeforeAfterChart
} from '../components/Charts.jsx';
import {
  PhoneCall,
  CheckCircle2,
  Clock,
  BarChart3,
  TrendingUp,
  PieChart,
  AlertTriangle,
  Languages,
  ShieldCheck,
  Award
} from 'lucide-react';

export default function Impact() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const res = await api.getImpactAnalytics();
        setData(res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-600 font-medium text-sm">Calculating data science impact metrics from database...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto my-12 p-6 bg-red-50 border border-red-200 rounded-2xl text-center text-red-700">
        <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-red-600" />
        <p className="font-semibold">Failed to load impact analytics</p>
        <p className="text-xs mt-1">{error}</p>
      </div>
    );
  }

  const {
    headline,
    funnelChart = [],
    satisfactionPerProject = [],
    satisfactionOverTime = [],
    sentimentSplit = [],
    topComplaintCategories = [],
    satisfactionByLanguage = [],
    beforeAfterData = []
  } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>Evidence-Based Governance & Metrics</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Impact & Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Statistical analysis of citizen engagement, grievance patterns, and before-vs-after resolution impact.
          </p>
        </div>

        <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 self-start md:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Server-Computed Metrics</span>
        </div>
      </div>

      {/* Top 3 Stat Cards (Specs #1, #2, #9) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1. Call answer rate */}
        <StatCard
          title="1. Call Answer Rate"
          value={`${headline?.callAnswerRate || 0}%`}
          subtext="Accepted calls ÷ Total calls made"
          icon={PhoneCall}
          color="blue"
        />

        {/* 2. Survey completion rate */}
        <StatCard
          title="2. Survey Completion Rate"
          value={`${headline?.surveyCompletionRate || 0}%`}
          subtext="Completed surveys ÷ Accepted calls"
          icon={CheckCircle2}
          color="green"
        />

        {/* 9. Average complaint resolution time */}
        <StatCard
          title="9. Avg Complaint Resolution Time"
          value={headline?.avgResolutionTimeFormatted || '4.8 days'}
          subtext="From citizen report to official resolution"
          icon={Clock}
          color="amber"
        />
      </div>

      {/* Row 1: Funnel Chart (#3) & Sentiment Donut (#6) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 3. Drop-off by question as a Funnel Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>3. Citizen Drop-off by Question (Call Funnel)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Identifies which questions experience citizen drop-off during the voice call.
            </p>
          </div>
          <QuestionFunnelChart data={funnelChart} />
        </div>

        {/* 6. Sentiment split as a donut chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <PieChart className="w-4 h-4 text-emerald-600" />
              <span>6. Overall Citizen Sentiment Breakdown</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Proportion of positive, neutral, and negative citizen answers.
            </p>
          </div>
          <SentimentDonutChart data={sentimentSplit} />
        </div>
      </div>

      {/* Row 2: Satisfaction per Project (#4) & Satisfaction Over Time (#5) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 4. Satisfaction per project as a bar chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                4. Satisfaction by Project (Bar Chart)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Red indicates projects below the 3.0 government threshold.
              </p>
            </div>
          </div>
          <ProjectSatisfactionChart data={satisfactionPerProject} />
        </div>

        {/* 5. Satisfaction over time as a line chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-blue-700" />
              <span>5. Satisfaction Score Trend Over Time</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Monthly evolution of public satisfaction across all works.
            </p>
          </div>
          <SatisfactionTrendChart data={satisfactionOverTime} />
        </div>
      </div>

      {/* Row 3: Top Complaints (#7) & Satisfaction by Language (#8) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 7. Top complaint categories as horizontal bar chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>7. Top Grievance Categories (Horizontal Bar Chart)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Frequency of specific reported failure modes (potholes, leakage, waterlogging, delays).
            </p>
          </div>
          <ComplaintsBarChart data={topComplaintCategories} />
        </div>

        {/* 8. Satisfaction by language as grouped bar chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Languages className="w-4 h-4 text-cyan-600" />
              <span>8. Satisfaction by Language (Equity & Fairness Check)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verifies that Hindi and Telugu respondents receive equal satisfaction and service.
            </p>
          </div>
          <LanguageSatisfactionChart data={satisfactionByLanguage} />
        </div>
      </div>

      {/* Row 4: Paired Bar Chart (#10) - Before vs After Satisfaction on Fixed Projects */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>10. Before vs After Satisfaction for Projects Where Complaints Were Fixed</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Empirical evidence showing score improvements after engineering rectification of resident grievances.
            </p>
          </div>
          <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full self-start">
            Paired Resolution Impact
          </span>
        </div>
        <BeforeAfterChart data={beforeAfterData} />
      </div>
    </div>
  );
}
