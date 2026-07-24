import React, { useState } from 'react';
import { WeeklyReportData, RFIItem } from '../types/rfi';
import { X, Copy, Printer, Check, FileText, AlertTriangle, Building, ShieldCheck } from 'lucide-react';

interface WeeklyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportData: WeeklyReportData;
}

export const WeeklyReportModal: React.FC<WeeklyReportModalProps> = ({
  isOpen,
  onClose,
  reportData,
}) => {
  const [copySuccess, setCopySuccess] = useState(false);

  if (!isOpen) return null;

  // Generate plain text version for copy to clipboard
  const generatePlainText = () => {
    return `========================================
[ 주간 RFI 대응 현황 보고서 ]
========================================
1. 개요 및 분석 기간
 - 작성일: ${reportData.createdDateText}
 - 분석 기간: ${reportData.periodText}

2. 핵심 대응 성과 (KPI)
 - 전체 질의: ${reportData.kpis.totalCount}건
 - 회신 완료율: ${reportData.kpis.completionRate}% (${reportData.kpis.completedCount}건 완료)
 - 평균 소요일수: ${reportData.kpis.avgDaysTaken}일
 - 기한 임박: ${reportData.kpis.impendingCount}건 | 지연: ${reportData.kpis.overdueCount}건
 - EL 검토 대상: ${reportData.kpis.elTargetCount}건

3. 국가별 분석 (상위 3개국)
${reportData.topCountries
  .map((c, i) => ` ${i + 1}. ${c.country}: ${c.count}건 (${c.percentage}%)`)
  .join('\n')}

4. 대상체계 분석 (상위 5개)
${reportData.topTargetSystems
  .map((s, i) => ` ${i + 1}. ${s.system}: ${s.count}건 (${s.percentage}%)`)
  .join('\n')}

5. EL 및 보안 등급 현황
 - EL 대상: ${reportData.elSecurityStatus.elTargetCount}건
 - EL 대기/검토중: ${reportData.elSecurityStatus.elPendingCount}건
 - 보안등급: ${Object.entries(reportData.elSecurityStatus.securityGradeCounts)
   .map(([g, cnt]) => `${g} ${cnt}건`)
   .join(', ')}

6. 주요 확인 및 조치 사항
 - 3일 이내 기한 임박: ${reportData.keyActionItems.impendingList.length}건
 - 기한 지연 질의: ${reportData.keyActionItems.overdueList.length}건
 - 집중 관리 대상: 국가(${reportData.keyActionItems.topCountry}), 체계(${reportData.keyActionItems.topSystem})

7. 종합 요약
${reportData.executiveSummary}
========================================`;
  };

  const handleCopyText = () => {
    const text = generatePlainText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2500);
        })
        .catch(() => {
          fallbackCopyText(text);
        });
    } else {
      fallbackCopyText(text);
    }
  };

  const fallbackCopyText = (text: string) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    } catch {
      alert('복사에 실패했습니다. 직접 텍스트를 선택해 드래그 복사해 주세요.');
    }
    document.body.removeChild(textArea);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      {/* Print-specific style overrides */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #weekly-report-print-area, #weekly-report-print-area * {
            visibility: visible;
          }
          #weekly-report-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 20px;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col my-auto overflow-hidden">
        {/* Modal Top Control Bar (Hidden on Print) */}
        <div className="no-print bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">주간 RFI 대응 현황 A4 보고서</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg text-xs font-semibold transition-colors border border-slate-700"
            >
              {copySuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">복사 완료!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-blue-300" />
                  <span>텍스트 복사</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>인쇄 / PDF 다운로드</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Canvas (A4 Styled Box) */}
        <div className="p-6 sm:p-10 overflow-y-auto bg-slate-50">
          <div
            id="weekly-report-print-area"
            className="bg-white p-8 sm:p-12 rounded-xl shadow-md border border-slate-200 max-w-3xl mx-auto text-slate-800 font-sans leading-normal"
          >
            {/* Header Title Banner */}
            <div className="border-b-2 border-[#0B2E59] pb-4 mb-6">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
                <span>해외사업관리팀 주간 보고서</span>
                <span>보안등급: 대외비</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2E59] tracking-tight">
                {reportData.reportTitle}
              </h1>
              <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 mt-3 pt-2 border-t border-slate-100">
                <div>
                  <strong>분석 기간:</strong> {reportData.periodText}
                </div>
                <div>
                  <strong>작성일:</strong> {reportData.createdDateText}
                </div>
              </div>
            </div>

            {/* 1. 핵심 대응 성과 (KPI) Grid */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-[#0B2E59] border-l-4 border-[#0B4F9C] pl-2.5 mb-3">
                1. 핵심 대응 성과 요약
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200 text-center">
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">전체 질의</div>
                  <div className="text-xl font-bold text-[#0B2E59] mt-0.5">
                    {reportData.kpis.totalCount}건
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">회신 완료율</div>
                  <div className="text-xl font-bold text-emerald-700 mt-0.5">
                    {reportData.kpis.completionRate}%
                  </div>
                  <div className="text-[10px] text-slate-400">({reportData.kpis.completedCount}건 완료)</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">평균 소요일수</div>
                  <div className="text-xl font-bold text-blue-800 mt-0.5">
                    {reportData.kpis.avgDaysTaken}일
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">기한 임박 / 지연</div>
                  <div className="text-xl font-bold text-amber-700 mt-0.5">
                    {reportData.kpis.impendingCount} / {reportData.kpis.overdueCount}건
                  </div>
                </div>
              </div>
            </div>

            {/* 2. 국가 및 대상체계 현황 (Two Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
              {/* 국가별 상위 3 */}
              <div className="bg-slate-50/70 p-4 rounded-lg border border-slate-200">
                <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-[#0B4F9C]" />
                  <span>2-1. 국가별 분석 (Top 3)</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {reportData.topCountries.map((item, idx) => (
                    <li key={item.country} className="flex items-center justify-between border-b border-slate-200/60 pb-1">
                      <span className="font-semibold">
                        {idx + 1}. {item.country}
                      </span>
                      <span className="font-mono text-slate-600">
                        {item.count}건 ({item.percentage}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 대상체계 상위 5 */}
              <div className="bg-slate-50/70 p-4 rounded-lg border border-slate-200">
                <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#0B4F9C]" />
                  <span>2-2. 대상체계 분석 (Top 5)</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {reportData.topTargetSystems.map((item, idx) => (
                    <li key={item.system} className="flex items-center justify-between border-b border-slate-200/60 pb-1">
                      <span className="font-semibold">
                        {idx + 1}. {item.system}
                      </span>
                      <span className="font-mono text-slate-600">
                        {item.count}건 ({item.percentage}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 3. EL 및 보안 등급 현황 */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-[#0B2E59] border-l-4 border-[#0B4F9C] pl-2.5 mb-2.5">
                3. EL (Export License) 및 보안 등급 현황
              </h3>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-2">
                <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-700" />
                    <span>
                      EL 검토 대상 건수: <strong className="text-purple-900 font-bold">{reportData.elSecurityStatus.elTargetCount}건</strong>
                    </span>
                  </div>
                  <div className="text-slate-400">|</div>
                  <div>
                    EL 대기/검토중 건수: <strong className="text-amber-800 font-bold">{reportData.elSecurityStatus.elPendingCount}건</strong>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-2 text-slate-600">
                  <span className="font-bold text-slate-800">보안 등급별 분포:</span>
                  {Object.entries(reportData.elSecurityStatus.securityGradeCounts).map(([grade, count]) => (
                    <span key={grade} className="bg-white px-2 py-0.5 rounded border border-slate-300 font-mono">
                      {grade}: {count}건
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. 주요 확인 및 긴급 조치 대상 */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-[#0B2E59] border-l-4 border-amber-500 pl-2.5 mb-2.5 flex items-center justify-between">
                <span>4. 주요 확인 및 긴급 조치 대상</span>
                <span className="text-xs font-normal text-amber-700">
                  (기한 3일 이내 및 지연 항목)
                </span>
              </h3>

              {reportData.keyActionItems.overdueList.length === 0 &&
              reportData.keyActionItems.impendingList.length === 0 ? (
                <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-200">
                  현재 지연되거나 3일 이내 기한이 임박한 질의가 없습니다. (양호)
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Overdue Items */}
                  {reportData.keyActionItems.overdueList.length > 0 && (
                    <div className="bg-red-50/70 p-3 rounded-lg border border-red-200 text-xs">
                      <div className="font-bold text-red-900 flex items-center gap-1 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                        <span>기한 지연 질의 목록 ({reportData.keyActionItems.overdueList.length}건)</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {reportData.keyActionItems.overdueList.map((item) => (
                          <span
                            key={item.id}
                            className="bg-white text-red-800 px-2 py-1 rounded border border-red-300 font-mono font-semibold"
                          >
                            [{item.id}] {item.country} ({item.department}, 회신기한: {item.dueDate})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Impending Items */}
                  {reportData.keyActionItems.impendingList.length > 0 && (
                    <div className="bg-amber-50/70 p-3 rounded-lg border border-amber-200 text-xs">
                      <div className="font-bold text-amber-900 flex items-center gap-1 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        <span>기한 임박 질의 목록 ({reportData.keyActionItems.impendingList.length}건)</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {reportData.keyActionItems.impendingList.map((item) => (
                          <span
                            key={item.id}
                            className="bg-white text-amber-900 px-2 py-1 rounded border border-amber-300 font-mono font-semibold"
                          >
                            [{item.id}] {item.country} ({item.department}, 회신기한: {item.dueDate})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 5. 종합 요약 */}
            <div className="bg-blue-50/60 border border-blue-200/80 p-4 rounded-xl text-xs text-slate-800">
              <h3 className="font-bold text-[#0B2E59] mb-1">5. 종합 요약 및 담당자 의견</h3>
              <p className="leading-relaxed text-slate-700">{reportData.executiveSummary}</p>
            </div>

            {/* Signature Footer */}
            <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-400">
              <span>해외사업관리팀 주간 보고 시스템 자동 생성</span>
              <span>확인자: __________________ (인)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
