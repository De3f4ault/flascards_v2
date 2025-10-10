'use client';

interface DeckStatsProps {
  stats: any;
  isLoading?: boolean;
}

export default function DeckStats({ stats, isLoading }: DeckStatsProps) {
  const statCards = [
    { label: 'Total', value: stats.total, color: 'text-blue-400' },
    { label: 'New', value: stats.new, color: 'text-green-400' },
    { label: 'Learning', value: stats.learning, color: 'text-orange-400' },
    { label: 'Review', value: stats.review, color: 'text-yellow-400' },
    { label: 'Mastered', value: stats.mastered, color: 'text-purple-400' },
    { label: 'Due Today', value: stats.due_today, color: 'text-red-400' },
    { label: 'Accuracy', value: `${Math.round(stats.avg_accuracy)}%`, color: 'text-indigo-400' },
    { label: 'Studied', value: stats.total_studied, color: 'text-pink-400' },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="bg-slate-800 border border-slate-700 rounded-lg p-4 animate-pulse">
            <div className="h-8 bg-slate-700 rounded mb-2"></div>
            <div className="h-4 bg-slate-700 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
      {statCards.map((stat) => (
        <div
          key={stat.label}
          className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
        >
          <p className={`text-2xl font-bold ${stat.color} mb-1`}>
            {stat.value}
          </p>
          <p className="text-xs text-slate-400">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}