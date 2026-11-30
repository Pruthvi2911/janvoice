const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || `HTTP error ${response.status}`);
  }

  return data.data !== undefined ? data.data : data;
}

export const api = {
  // Projects
  getProjects: () => request('/projects'),
  getProjectDetail: (id) => request(`/projects/${id}`),

  // Surveys
  startSurvey: (projectId, language) =>
    request('/surveys/start', {
      method: 'POST',
      body: JSON.stringify({ projectId, language })
    }),

  submitAnswer: ({ surveyId, questionId, questionText, answerText, isFollowup }) =>
    request('/surveys/answer', {
      method: 'POST',
      body: JSON.stringify({ surveyId, questionId, questionText, answerText, isFollowup })
    }),

  finishSurvey: (surveyId, status = 'completed') =>
    request('/surveys/finish', {
      method: 'POST',
      body: JSON.stringify({ surveyId, status })
    }),

  optOutSurvey: (surveyId) =>
    request('/surveys/opt-out', {
      method: 'POST',
      body: JSON.stringify({ surveyId })
    }),

  // Complaints
  getComplaints: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.projectId) searchParams.append('projectId', params.projectId);
    if (params.status) searchParams.append('status', params.status);
    if (params.complaintType) searchParams.append('complaintType', params.complaintType);
    if (params.search) searchParams.append('search', params.search);

    const query = searchParams.toString();
    return request(`/complaints${query ? `?${query}` : ''}`);
  },

  resolveComplaint: (id) =>
    request(`/complaints/${id}/resolve`, {
      method: 'PATCH'
    }),

  // Analytics
  getDashboardStats: () => request('/analytics/dashboard'),
  getImpactAnalytics: () => request('/analytics/impact'),

  // Demo
  resetDemoData: () =>
    request('/demo/reset', {
      method: 'POST'
    })
};

export default api;
