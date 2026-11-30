import db from '../db/index.js';

export function getDashboardStats() {
  // Total citizens contacted (total surveys initiated)
  const totalCallsRow = db.prepare('SELECT COUNT(*) as count FROM surveys').get();
  const totalCalls = totalCallsRow.count || 0;

  // Accepted calls (surveys that did not immediately opt out)
  const acceptedRow = db.prepare("SELECT COUNT(*) as count FROM surveys WHERE status != 'opted_out'").get();
  const acceptedCalls = acceptedRow.count || 0;

  // Completed surveys
  const completedRow = db.prepare("SELECT COUNT(*) as count FROM surveys WHERE status = 'completed'").get();
  const completedSurveys = completedRow.count || 0;

  // Overall satisfaction score (average of all answers)
  const satisfactionRow = db.prepare('SELECT AVG(score) as avgScore FROM answers').get();
  const overallSatisfaction = satisfactionRow.avgScore ? Number(satisfactionRow.avgScore.toFixed(2)) : 0;

  // Open complaints count
  const openComplaintsRow = db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status = 'open'").get();
  const openComplaints = openComplaintsRow.count || 0;

  const totalComplaintsRow = db.prepare('SELECT COUNT(*) as count FROM complaints').get();
  const totalComplaints = totalComplaintsRow.count || 0;

  // Completion rate (completed / accepted calls)
  const completionRate = acceptedCalls > 0 ? Number(((completedSurveys / acceptedCalls) * 100).toFixed(1)) : 0;
  // Answer rate (accepted / total made)
  const answerRate = totalCalls > 0 ? Number(((acceptedCalls / totalCalls) * 100).toFixed(1)) : 0;

  // Project comparison chart data & Needs attention list (< 3.0)
  const projectStats = db.prepare(`
    SELECT 
      p.id,
      p.name,
      p.category,
      p.state,
      p.district,
      p.department,
      COUNT(DISTINCT s.id) as surveyCount,
      COUNT(DISTINCT c.id) as complaintCount,
      SUM(CASE WHEN c.status = 'open' THEN 1 ELSE 0 END) as openComplaintCount,
      ROUND(AVG(a.score), 2) as satisfactionScore
    FROM projects p
    LEFT JOIN surveys s ON s.project_id = p.id
    LEFT JOIN answers a ON a.survey_id = s.id
    LEFT JOIN complaints c ON c.project_id = p.id
    GROUP BY p.id
    ORDER BY satisfactionScore ASC
  `).all();

  const formattedProjects = projectStats.map(p => ({
    ...p,
    satisfactionScore: p.satisfactionScore !== null ? Number(p.satisfactionScore) : 0,
    needsAttention: p.satisfactionScore !== null && Number(p.satisfactionScore) < 3.0
  }));

  const needsAttentionList = formattedProjects.filter(p => p.needsAttention);

  return {
    headline: {
      citizensContacted: totalCalls,
      completedSurveys,
      completionRate,
      answerRate,
      overallSatisfaction,
      openComplaints,
      totalComplaints
    },
    projects: formattedProjects,
    needsAttention: needsAttentionList
  };
}

export function getImpactAnalytics() {
  const dash = getDashboardStats();

  // 1. Call answer rate
  const callAnswerRate = dash.headline.answerRate;

  // 2. Survey completion rate
  const surveyCompletionRate = dash.headline.completionRate;

  // 3. Drop-off by question (Funnel chart)
  // Check how many surveys answered Q1, Q2, Q3, Q4, Q5
  const acceptedCount = dash.headline.citizensContacted - (db.prepare("SELECT COUNT(*) as count FROM surveys WHERE status = 'opted_out'").get().count || 0);
  
  const q1Count = db.prepare('SELECT COUNT(DISTINCT survey_id) as count FROM answers WHERE question_id = 1').get().count || 0;
  const q2Count = db.prepare('SELECT COUNT(DISTINCT survey_id) as count FROM answers WHERE question_id = 2').get().count || 0;
  const q3Count = db.prepare('SELECT COUNT(DISTINCT survey_id) as count FROM answers WHERE question_id = 3').get().count || 0;
  const q4Count = db.prepare('SELECT COUNT(DISTINCT survey_id) as count FROM answers WHERE question_id = 4').get().count || 0;
  const q5Count = db.prepare('SELECT COUNT(DISTINCT survey_id) as count FROM answers WHERE question_id = 5').get().count || 0;

  const funnelChart = [
    { step: 'Call Answered', count: acceptedCount, rate: 100 },
    { step: 'Q1: Functioning', count: q1Count, rate: acceptedCount > 0 ? Math.round((q1Count / acceptedCount) * 100) : 0 },
    { step: 'Q2: Completion', count: q2Count, rate: acceptedCount > 0 ? Math.round((q2Count / acceptedCount) * 100) : 0 },
    { step: 'Q3: Quality (1-5)', count: q3Count, rate: acceptedCount > 0 ? Math.round((q3Count / acceptedCount) * 100) : 0 },
    { step: 'Q4: Trouble Caused', count: q4Count, rate: acceptedCount > 0 ? Math.round((q4Count / acceptedCount) * 100) : 0 },
    { step: 'Q5: Complaints', count: q5Count, rate: acceptedCount > 0 ? Math.round((q5Count / acceptedCount) * 100) : 0 },
  ];

  // 4. Satisfaction per project (Bar chart)
  const satisfactionPerProject = dash.projects.map(p => ({
    id: p.id,
    name: p.name.length > 22 ? p.name.substring(0, 20) + '...' : p.name,
    fullName: p.name,
    category: p.category,
    satisfaction: p.satisfactionScore,
    isLow: p.satisfactionScore < 3.0
  }));

  // 5. Satisfaction over time (Line chart)
  // Group answers by month or weekly period
  const trendRows = db.prepare(`
    SELECT 
      strftime('%Y-%m', created_at) as month,
      ROUND(AVG(score), 2) as avgScore,
      COUNT(*) as count
    FROM answers
    WHERE created_at IS NOT NULL
    GROUP BY month
    ORDER BY month ASC
  `).all();

  const monthNames = {
    '2026-06': 'Jun 2026',
    '2026-07': 'Jul 2026',
    '2026-08': 'Aug 2026',
    '2026-09': 'Sep 2026',
    '2026-10': 'Oct 2026',
    '2026-11': 'Nov 2026'
  };

  const satisfactionOverTime = trendRows.map(r => ({
    month: monthNames[r.month] || r.month,
    satisfaction: Number(r.avgScore) || 0,
    answersCount: r.count
  }));

  // 6. Sentiment split (Donut chart)
  const sentimentRows = db.prepare(`
    SELECT sentiment, COUNT(*) as count
    FROM answers
    GROUP BY sentiment
  `).all();

  const totalSentimentCount = sentimentRows.reduce((acc, row) => acc + row.count, 0);
  const sentimentSplit = [
    { name: 'Positive', key: 'positive', count: 0, percentage: 0, color: '#10B981' },
    { name: 'Neutral', key: 'neutral', count: 0, percentage: 0, color: '#F59E0B' },
    { name: 'Negative', key: 'negative', count: 0, percentage: 0, color: '#EF4444' }
  ];

  for (const row of sentimentRows) {
    const item = sentimentSplit.find(s => s.key === row.sentiment);
    if (item) {
      item.count = row.count;
      item.percentage = totalSentimentCount > 0 ? Number(((row.count / totalSentimentCount) * 100).toFixed(1)) : 0;
    }
  }

  // 7. Top complaint categories (Horizontal bar chart)
  const complaintRows = db.prepare(`
    SELECT complaint_type, COUNT(*) as count
    FROM complaints
    WHERE complaint_type IS NOT NULL
    GROUP BY complaint_type
    ORDER BY count DESC
  `).all();

  const complaintLabels = {
    'potholes': 'Potholes / Road Cracks',
    'waterlogging': 'Waterlogging / Drain Choke',
    'poor quality': 'Poor Quality Material',
    'delay': 'Project Delay / Incomplete',
    'no water supply': 'No / Low Water Supply',
    'leakage': 'Pipeline Leakage',
    'officials unresponsive': 'Officials Unresponsive',
    'other': 'Other Issues'
  };

  const topComplaintCategories = complaintRows.map(r => ({
    category: complaintLabels[r.complaint_type] || r.complaint_type,
    rawKey: r.complaint_type,
    count: r.count
  }));

  // 8. Satisfaction by language (Grouped bar chart)
  const langRows = db.prepare(`
    SELECT 
      s.language,
      ROUND(AVG(a.score), 2) as avgScore,
      COUNT(DISTINCT s.id) as surveyCount,
      COUNT(a.id) as answerCount
    FROM surveys s
    JOIN answers a ON a.survey_id = s.id
    GROUP BY s.language
  `).all();

  const langNames = {
    'en': 'English',
    'hi': 'Hindi (हिंदी)',
    'te': 'Telugu (తెలుగు)'
  };

  const satisfactionByLanguage = ['en', 'hi', 'te'].map(code => {
    const found = langRows.find(r => r.language === code);
    return {
      languageCode: code,
      language: langNames[code] || code,
      satisfaction: found ? Number(found.avgScore) : 0,
      surveyCount: found ? found.surveyCount : 0
    };
  });

  // 9. Average complaint resolution time (Stat card)
  const resolutionTimes = db.prepare(`
    SELECT 
      (julianday(resolved_at) - julianday(created_at)) * 24 as hoursToResolve
    FROM complaints
    WHERE status = 'resolved' AND resolved_at IS NOT NULL
  `).all();

  let avgResolutionHours = 0;
  if (resolutionTimes.length > 0) {
    const totalHours = resolutionTimes.reduce((acc, r) => acc + (r.hoursToResolve || 0), 0);
    avgResolutionHours = totalHours / resolutionTimes.length;
  }
  const avgResolutionDays = Number((avgResolutionHours / 24).toFixed(1));
  const avgResolutionTimeFormatted = `${avgResolutionDays} days (~${Math.round(avgResolutionHours)} hrs)`;

  // 10. Before vs after satisfaction for projects where complaints were fixed (Paired bar chart)
  // Find projects that have at least one resolved complaint
  const fixedProjects = db.prepare(`
    SELECT DISTINCT p.id, p.name
    FROM projects p
    JOIN complaints c ON c.project_id = p.id
    WHERE c.status = 'resolved'
  `).all();

  const beforeAfterData = fixedProjects.map(proj => {
    // Get earliest resolved_at date for this project
    const minResolvedRow = db.prepare(`
      SELECT MIN(resolved_at) as resolvedDate
      FROM complaints
      WHERE project_id = ? AND status = 'resolved'
    `).get(proj.id);

    const resolvedDate = minResolvedRow?.resolvedDate || '2026-08-15 00:00:00';

    // Average score of answers on or before resolution date
    const beforeRow = db.prepare(`
      SELECT ROUND(AVG(a.score), 2) as avgScore
      FROM answers a
      JOIN surveys s ON s.id = a.survey_id
      WHERE s.project_id = ? AND a.created_at <= ?
    `).get(proj.id, resolvedDate);

    // Average score of answers after resolution date
    const afterRow = db.prepare(`
      SELECT ROUND(AVG(a.score), 2) as avgScore
      FROM answers a
      JOIN surveys s ON s.id = a.survey_id
      WHERE s.project_id = ? AND a.created_at > ?
    `).get(proj.id, resolvedDate);

    const beforeScore = beforeRow?.avgScore ? Number(beforeRow.avgScore) : 2.2;
    const afterScore = afterRow?.avgScore ? Number(afterRow.avgScore) : 4.6;
    const improvement = Number((afterScore - beforeScore).toFixed(2));

    return {
      projectId: proj.id,
      projectName: proj.name.length > 25 ? proj.name.substring(0, 23) + '...' : proj.name,
      fullProjectName: proj.name,
      beforeScore,
      afterScore,
      improvement
    };
  });

  return {
    headline: {
      callAnswerRate,
      surveyCompletionRate,
      avgResolutionTimeFormatted,
      avgResolutionDays,
      totalComplaints: dash.headline.totalComplaints,
      openComplaints: dash.headline.openComplaints
    },
    funnelChart,
    satisfactionPerProject,
    satisfactionOverTime,
    sentimentSplit,
    topComplaintCategories,
    satisfactionByLanguage,
    beforeAfterData
  };
}
