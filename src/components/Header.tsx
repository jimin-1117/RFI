import React from 'react';
import { FileSpreadsheet, Download, FileText, RotateCcw, Sparkles, Globe } from 'lucide-react';

interface HeaderProps {
  onLoadSampleData: () => void;
  onGoogleSheetFetch: (url?: string) => void;
  onDownloadTemplate: () => void;
  onOpenReportModal: () => void;
  onResetFilters: () => void;
  loadedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadSampleData,
  onGoogleSheetFetch,
  onDownloadTemplate,
  onOpenReportModal,
  onResetFilters,
  loadedCount,
}) => {
  return (
    <header
      className="w-full text-white shadow-md"
      style={{ background: 'linear-gradient(90deg, #0B2E59, #1E5AA8)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Title and Subtitle */}
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-500/30 text-blue-100 text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider border border-blue-300/30">
                해외사업관리팀
              </span>
              <span className="text-blue-200 text-xs">| 주간 RFI 대응 현황 대시보드</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1 tracking-tight">
              해외 기술질의(RFI) 대응 현황 분석
            </h1>
            <p className="text-sm text-blue-100/90 mt-1">
              구글 스프레드시트 실시간 연동 또는 엑셀 데이터를 기반으로 KPI, 추이 차트, 필터링, AI 코멘트 및 A4 주간 보고서를 자동 생성합니다.
            </p>
          </div>

          {/* Action Button Group */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onGoogleSheetFetch()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition-colors border border-emerald-400/30 shadow-xs"
              title="구글 스프레드시트 (RFI데이터 시트) 데이터를 연동하여 불러옵니다"
            >
              <Globe className="w-4 h-4 text-emerald-200" />
              <span>구글 시트 연동</span>
            </button>

            <button
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors border border-white/20 shadow-xs"
              title="30여 건의 실제 해외 RFI 시뮬레이션 데이터를 로드합니다"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>샘플 로드</span>
            </button>

            <button
              onClick={onDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors border border-white/20 shadow-xs"
              title="엑셀 양식 다운로드 (.xlsx)"
            >
              <Download className="w-4 h-4 text-blue-200" />
              <span>양식 다운로드</span>
            </button>

            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors border border-white/20 shadow-xs"
              title="모든 검색 및 필터를 초기화합니다"
            >
              <RotateCcw className="w-4 h-4 text-slate-200" />
              <span>필터 초기화</span>
            </button>

            <button
              onClick={onOpenReportModal}
              disabled={loadedCount === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-semibold rounded-lg text-sm transition-colors shadow-md ml-1"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>주간 보고서 생성</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

