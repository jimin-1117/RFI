import React from 'react';
import { KPIMetrics } from '../types/rfi';
import { HelpCircle, CheckCircle2, Clock, AlertCircle, ShieldAlert, FileText } from 'lucide-react';

interface KpiCardsProps {
  kpis: KPIMetrics;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ kpis }) => {
  const cards = [
    {
      id: 'total',
      title: '전체 질의 건수',
      value: `${kpis.totalCount}건`,
      subtext: '현재 관리 대상 전체 RFI',
      question: '관리해야 하는 질의는 몇 건인가?',
      icon: FileText,
      colorClass: 'text-[#0B4F9C]',
      bgIconClass: 'bg-blue-50 text-[#0B4F9C]',
      badge: null,
    },
    {
      id: 'completion',
      title: '회신 완료율',
      value: `${kpis.completionRate}%`,
      subtext: `총 ${kpis.completedCount}건 회신 완료`,
      question: '대응 완료 수준은 어느 정도인가?',
      icon: CheckCircle2,
      colorClass: 'text-emerald-700',
      bgIconClass: 'bg-emerald-50 text-emerald-700',
      badge: `${kpis.completedCount}/${kpis.totalCount} 완료`,
    },
    {
      id: 'avgDays',
      title: '평균 소요일수',
      value: `${kpis.avgDaysTaken}일`,
      subtext: '회신 완료 건 기준 평균 소요',
      question: '평균적으로 회신까지 얼마나 걸리는가?',
      icon: Clock,
      colorClass: 'text-blue-800',
      bgIconClass: 'bg-indigo-50 text-indigo-700',
      badge: null,
    },
    {
      id: 'impending',
      title: '기한 임박 건수',
      value: `${kpis.impendingCount}건`,
      subtext: '회신기한 3일 이내 미회신',
      question: '오늘 우선 확인해야 할 질의는 몇 건인가?',
      icon: AlertCircle,
      colorClass: kpis.impendingCount > 0 || kpis.overdueCount > 0 ? 'text-amber-700' : 'text-slate-700',
      bgIconClass: kpis.impendingCount > 0 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600',
      badge: kpis.overdueCount > 0 ? `지연 ${kpis.overdueCount}건 포함` : null,
      badgeColor: 'bg-red-100 text-red-800',
    },
    {
      id: 'el',
      title: 'EL 검토 대상 건수',
      value: `${kpis.elTargetCount}건`,
      subtext: 'EL 사전 검토/승인 필요한 건',
      question: 'EL 검토 대상은 얼마나 되는가?',
      icon: ShieldAlert,
      colorClass: 'text-purple-700',
      bgIconClass: 'bg-purple-50 text-purple-700',
      badge: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className="bg-white rounded-[12px] p-4 flex flex-col justify-between transition-all hover:translate-y-[-2px]"
            style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}
          >
            <div>
              {/* Card Header: Icon & Title */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  {card.title}
                </span>
                <div className={`p-2 rounded-lg ${card.bgIconClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              {/* Big Figure */}
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-2xl sm:text-3xl font-extrabold ${card.colorClass}`}>
                  {card.value}
                </span>
                {card.badge && (
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      card.badgeColor || 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {card.badge}
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Subtext and Tooltip Question */}
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="truncate">{card.subtext}</span>
              <span
                className="cursor-help text-slate-400 hover:text-slate-600"
                title={card.question}
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
