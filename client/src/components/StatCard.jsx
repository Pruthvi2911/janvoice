import React from 'react';

export default function StatCard({
  title,
  value,
  subtext,
  icon: Icon,
  color = 'blue',
  highlight = false
}) {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50/70',
      border: 'border-blue-200',
      text: 'text-blue-900',
      iconBg: 'bg-blue-600 text-white',
      badge: 'text-blue-700'
    },
    green: {
      bg: 'bg-emerald-50/70',
      border: 'border-emerald-200',
      text: 'text-emerald-900',
      iconBg: 'bg-emerald-600 text-white',
      badge: 'text-emerald-700'
    },
    amber: {
      bg: 'bg-amber-50/70',
      border: 'border-amber-200',
      text: 'text-amber-900',
      iconBg: 'bg-amber-500 text-white',
      badge: 'text-amber-700'
    },
    red: {
      bg: 'bg-red-50/80',
      border: 'border-red-300',
      text: 'text-red-950',
      iconBg: 'bg-red-600 text-white',
      badge: 'text-red-700 font-bold'
    }
  };

  const scheme = colorMap[color] || colorMap.blue;

  return (
    <div
      className={`rounded-2xl p-5 border shadow-sm transition-all hover:shadow-md ${scheme.bg} ${scheme.border} ${
        highlight ? 'ring-2 ring-red-400' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        {Icon && (
          <div className={`p-2 rounded-xl shadow-xs ${scheme.iconBg}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline space-x-2">
        <span className={`text-3xl font-extrabold tracking-tight ${scheme.text}`}>
          {value}
        </span>
      </div>

      {subtext && (
        <p className={`mt-1.5 text-xs font-medium text-slate-600`}>
          {subtext}
        </p>
      )}
    </div>
  );
}
