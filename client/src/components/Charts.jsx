import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LabelList
} from 'recharts';

// 3. Drop-off by question as a Funnel Chart
export function QuestionFunnelChart({ data = [] }) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 40, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" domain={[0, 'dataMax + 5']} />
          <YAxis dataKey="step" type="category" width={110} tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value, name) => [`${value} residents`, 'Count']}
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Bar dataKey="count" fill="#3b82f6" radius={[0, 6, 6, 0]}>
            <LabelList dataKey="rate" position="right" formatter={(v) => `${v}%`} fill="#475569" fontSize={12} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// 4. Satisfaction per project as a bar chart (projects under 3.0 highlighted in red)
export function ProjectSatisfactionChart({ data = [] }) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 15, right: 20, left: -10, bottom: 45 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="name"
            interval={0}
            angle={-25}
            textAnchor="end"
            tick={{ fontSize: 11 }}
          />
          <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip
            formatter={(val, name, item) => [`${val} / 5.0`, item.payload.fullName || 'Satisfaction']}
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Bar dataKey="satisfaction" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.satisfaction < 3.0 ? '#ef4444' : entry.satisfaction >= 4.0 ? '#059669' : '#3b82f6'}
              />
            ))}
            <LabelList dataKey="satisfaction" position="top" fill="#334155" fontSize={11} fontWeight={600} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// 5. Satisfaction over time as a line chart
export function SatisfactionTrendChart({ data = [] }) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 25, left: -15, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip
            formatter={(val) => [`${val} / 5.0`, 'Average Score']}
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Line
            type="monotone"
            dataKey="satisfaction"
            stroke="#1d4ed8"
            strokeWidth={3}
            dot={{ r: 5, fill: '#1d4ed8', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// 6. Sentiment split as a donut chart
export function SentimentDonutChart({ data = [] }) {
  return (
    <div className="w-full h-72 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={4}
            dataKey="count"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name, item) => [
              `${value} (${item.payload.percentage}%)`,
              item.payload.name
            ]}
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// 7. Top complaint categories as a horizontal bar chart
export function ComplaintsBarChart({ data = [] }) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 30, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" allowDecimals={false} />
          <YAxis dataKey="category" type="category" width={140} tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(val) => [`${val} complaints`, 'Total']}
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Bar dataKey="count" fill="#dc2626" radius={[0, 6, 6, 0]}>
            <LabelList dataKey="count" position="right" fill="#475569" fontSize={11} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// 8. Satisfaction by language as a grouped bar chart
export function LanguageSatisfactionChart({ data = [] }) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="language" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip
            formatter={(val) => [`${val} / 5.0`, 'Avg Satisfaction']}
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Bar dataKey="satisfaction" fill="#0891b2" radius={[6, 6, 0, 0]}>
            <LabelList dataKey="satisfaction" position="top" fill="#334155" fontSize={11} fontWeight={600} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// 10. Before vs after satisfaction for projects where complaints were fixed, as a paired bar chart
export function BeforeAfterChart({ data = [] }) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 15, right: 25, left: -10, bottom: 35 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="projectName"
            interval={0}
            angle={-15}
            textAnchor="end"
            tick={{ fontSize: 11 }}
          />
          <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip
            formatter={(val, name) => [`${val} / 5.0`, name === 'beforeScore' ? 'Before Fix' : 'After Fix']}
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Legend verticalAlign="top" height={36} iconType="circle" />
          <Bar dataKey="beforeScore" name="Before Fix" fill="#ef4444" radius={[4, 4, 0, 0]}>
            <LabelList dataKey="beforeScore" position="top" fill="#991b1b" fontSize={11} />
          </Bar>
          <Bar dataKey="afterScore" name="After Fix" fill="#10b981" radius={[4, 4, 0, 0]}>
            <LabelList dataKey="afterScore" position="top" fill="#065f46" fontSize={11} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
