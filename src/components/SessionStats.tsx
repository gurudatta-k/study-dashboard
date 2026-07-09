import { BookOpen, Coffee, Target, AlertTriangle } from 'lucide-react';
import type { SessionStats as SessionStatsType } from '@/hooks/useSessionStats';

interface SessionStatsProps {
  stats: SessionStatsType;
  formatDuration: (seconds: number) => string;
}

export default function SessionStats({ stats, formatDuration }: SessionStatsProps) {
  const statItems = [
    {
      label: 'Study Time',
      value: formatDuration(stats.totalStudySeconds),
      icon: BookOpen,
    },
    {
      label: 'Breaks Taken',
      value: stats.breaksTaken.toString(),
      icon: Coffee,
    },
    {
      label: 'Focus Score',
      value: `${stats.focusScore}%`,
      icon: Target,
    },
    {
      label: 'Away Alerts',
      value: stats.awayAlerts.toString(),
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-[#e5e5e5] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-6 md:p-8">
      {/* Header */}
      <h3 className="text-xl font-bold text-[#333333] mb-6">Today&apos;s Session</h3>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="bg-[#f6f6f6] rounded-xl p-5"
          >
            <div className="flex items-center gap-2 mb-2">
              <item.icon className="w-4 h-4 text-[#999999]" />
              <span className="text-xs font-semibold text-[#999999] uppercase tracking-wide">
                {item.label}
              </span>
            </div>
            <span className="text-3xl font-bold text-[#333333]">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
