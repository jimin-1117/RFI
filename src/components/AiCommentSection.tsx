import React, { useState } from 'react';
import { AICommentResult, RFIItem, KPIMetrics } from '../types/rfi';
import { Sparkles, CheckCircle2, AlertTriangle, Lightbulb, Loader2 } from 'lucide-react';

interface AiCommentSectionProps {
  comments: AICommentResult;
  data: RFIItem[];
  kpis: KPIMetrics;
}

export const AiCommentSection: React.FC<AiCommentSectionProps> = ({ comments, data, kpis }) => {
  const [aiInsightText, setAiInsightText] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Gemini AI Server Call for deep insights (optional enhancement)
  const handleGenerateGeminiInsight = async () => {
    setIsGeneratingAi(true);
    try {
      const response = await fetch('/api/ai-comment', {
        method: 'POST',
        headers: { 'Content-[#0B4F9C]': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalCount: kpis.totalCount,
          completionRate: kpis.completionRate,
          completedCount: kpis.completedCount,
          avgDaysTaken: kpis.avgDaysTaken,
          impendingCount: kpis.impendingCount,
          overdueCount: kpis.overdueCount,
          elTargetCount: kpis.elTargetCount,
        }),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.text) {
          setAiInsightText(json.text);
        }
      } else {
        // Fallback local executive summary
        setAiInsightText(
          `[AI 정량분석] 전체 RFI ${kpis.totalCount}건 중 완료율은 ${kpis.completionRate}%이며 평균 소요일수는 ${kpis.avgDaysTaken}일입니다. 기한 임박 ${kpis.impendingCount}건 및 지연 ${kpis.overdueCount}건에 대한 긴급 처리 모니터링이 필요하며, EL 검토 대상 ${kpis.elTargetCount}건은 사전 규약 승인을 준비하시기 바랍니다.`
        );
      }
    } catch {
      setAiInsightText(
        `[AI 정량분석] 전체 RFI ${kpis.totalCount}건 중 완료율은 ${kpis.completionRate}%이며 평균 소요일수는 ${kpis.avgDaysTaken}일입니다. 기한 임박 ${kpis.impendingCount}건 및 지연 ${kpis.overdueCount}건에 대한 긴급 처리 모니터링이 필요합니다.`
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="w-full bg-linear-to-r from-slate-900 via-slate-800 to-blue-950 rounded-xl text-white p-5 shadow-lg mb-6 border border-slate-700/60">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-700/80 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-400/20 text-amber-300 rounded-lg border border-amber-400/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>AI 자동 요약 코멘트</span>
              <span className="text-[10px] bg-blue-500/30 text-blue-200 border border-blue-400/30 px-2 py-0.5 rounded font-mono">
                Real-Time Data Driven
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              현재 선택된 필터 데이터를 실시간 정량 계산하여 자동 생성된 요약 분석입니다.
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerateGeminiInsight}
          disabled={isGeneratingAi || data.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all shadow-xs shrink-0 self-start sm:self-auto"
        >
          {isGeneratingAi ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
              <span>AI 심층분석 생성중...</span>
            </>
          ) : (
            <>
              <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
              <span>AI 심층 보고 코멘트 생성</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* ① 핵심 현황 요약 */}
        <div className="bg-slate-800/80 rounded-lg p-4 border border-slate-700">
          <h4 className="text-xs font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>① 핵심 현황 요약</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-200">
            {comments.summaryPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="text-blue-400 font-bold shrink-0">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* ② 주의 필요 사항 */}
        <div className="bg-slate-800/80 rounded-lg p-4 border border-slate-700">
          <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>② 주의 필요 사항</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-200">
            {comments.attentionPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="text-amber-400 font-bold shrink-0">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Optional Gemini AI Deep Insight */}
      {aiInsightText && (
        <div className="mt-4 p-3 bg-blue-900/40 border border-blue-500/40 rounded-lg text-xs text-blue-100 flex items-start gap-2 animate-fadeIn">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-200 mr-1">[생성형 AI 총평]</span>
            <span>{aiInsightText}</span>
          </div>
        </div>
      )}
    </div>
  );
};
