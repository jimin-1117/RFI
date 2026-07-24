import React, { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Globe,
  Link,
  ArrowRight,
} from 'lucide-react';
import { DEFAULT_GOOGLE_SHEET_URL } from '../utils/excelParser';

interface UploadSectionProps {
  onFileUpload: (file: File) => void;
  onGoogleSheetFetch: (url?: string) => Promise<void>;
  loadedCount: number;
  fileName: string | null;
  dataSourceType: 'file' | 'google-sheet' | 'sample' | null;
  sheetInfo?: { docId: string; sheetName: string } | null;
  missingColumns: string[];
  isLoading: boolean;
  onResetData: () => void;
}

export const UploadSection: React.FC<UploadSectionProps> = ({
  onFileUpload,
  onGoogleSheetFetch,
  loadedCount,
  fileName,
  dataSourceType,
  sheetInfo,
  missingColumns,
  isLoading,
  onResetData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'sheet' | 'file'>('sheet');
  const [googleSheetUrl, setGoogleSheetUrl] = useState<string>(DEFAULT_GOOGLE_SHEET_URL);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        onFileUpload(file);
      } else {
        alert('엑셀 파일(.xlsx, .xls)만 업로드할 수 있습니다.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileUpload(e.target.files[0]);
    }
  };

  const handleGoogleSheetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleSheetUrl.trim()) {
      alert('구글 스프레드시트 URL 또는 tq 쿼리 주소를 입력해주세요.');
      return;
    }
    onGoogleSheetFetch(googleSheetUrl.trim());
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-xs border border-slate-200/80 p-5 mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#0B4F9C]" />
            <span>데이터 연동 및 업로드</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            구글 스프레드시트 <code className="bg-slate-100 text-[#0B4F9C] px-1 py-0.5 rounded font-mono font-semibold">/tq</code> URL 연동 또는 엑셀 파일(.xlsx)을 업로드하여 집계 및 보고서를 생성합니다.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('sheet')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'sheet'
                ? 'bg-white text-[#0B4F9C] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            <span>구글 시트 연동 (/tq)</span>
          </button>
          <button
            onClick={() => setActiveTab('file')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'file'
                ? 'bg-white text-[#0B4F9C] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span>엑셀 파일 업로드</span>
          </button>
        </div>
      </div>

      {/* Connected Data Badge */}
      {loadedCount > 0 && (
        <div className="mb-4 p-3 bg-blue-50/70 border border-blue-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full border border-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              {dataSourceType === 'google-sheet'
                ? '구글 스프레드시트 실시간 연동 중'
                : dataSourceType === 'file'
                ? '엑셀 파일 로드 완료'
                : '샘플 데이터 로드 완료'}
            </span>
            <span className="text-slate-700 font-medium">
              총 <strong className="text-[#0B4F9C] font-bold">{loadedCount}건</strong> 질의
            </span>
            {sheetInfo && (
              <span className="text-slate-500 font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-slate-200">
                시트: <strong>{sheetInfo.sheetName}</strong> | ID: {sheetInfo.docId.substring(0, 10)}...
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            {dataSourceType === 'google-sheet' && (
              <button
                onClick={() => onGoogleSheetFetch(googleSheetUrl)}
                disabled={isLoading}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#0B4F9C] hover:bg-[#0B2E59] text-white font-semibold rounded transition-colors"
                title="구글 스프레드시트 최신 데이터 재불러오기"
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                <span>시트 새로고침</span>
              </button>
            )}
            <button
              onClick={onResetData}
              className="text-slate-500 hover:text-slate-800 underline flex items-center gap-1 text-[11px]"
              title="데이터 초기화 후 다른 데이터 불러오기"
            >
              <RefreshCw className="w-3 h-3" />
              <span>초기화</span>
            </button>
          </div>
        </div>
      )}

      {/* Missing Columns Error Alert */}
      {missingColumns.length > 0 && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-xs">
          <div className="flex items-center gap-2 font-bold text-sm text-red-900 mb-1">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span>데이터 컬럼 구조가 일치하지 않습니다!</span>
          </div>
          <p className="mb-2">다음 필수 컬럼이 누락되었습니다:</p>
          <div className="flex flex-wrap gap-1.5">
            {missingColumns.map((col) => (
              <span
                key={col}
                className="bg-red-100 text-red-900 px-2 py-0.5 rounded font-mono text-[11px] font-semibold border border-red-300"
              >
                {col}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content 1: Google Sheets tq Integration */}
      {activeTab === 'sheet' && (
        <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Link className="w-3.5 h-3.5 text-[#0B4F9C]" />
              <span>구글 스프레드시트 Query URL (tq):</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setGoogleSheetUrl(DEFAULT_GOOGLE_SHEET_URL);
                onGoogleSheetFetch(DEFAULT_GOOGLE_SHEET_URL);
              }}
              disabled={isLoading}
              className="text-xs font-semibold text-[#0B4F9C] hover:text-[#0B2E59] bg-blue-100/80 hover:bg-blue-200 px-2.5 py-1 rounded transition-colors flex items-center gap-1"
            >
              <span>⚡ 지정된 RFI데이터 시트 즉시 불러오기</span>
            </button>
          </div>

          <form onSubmit={handleGoogleSheetSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={googleSheetUrl}
                onChange={(e) => setGoogleSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/{ID}/tq?&sheet=RFI데이터&tq=select *"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#0B4F9C] focus:border-transparent shadow-2xs pr-8"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-[#0B4F9C] hover:bg-[#0B2E59] disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>데이터 읽는 중...</span>
                </>
              ) : (
                <>
                  <span>구글 시트 불러오기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] text-slate-500">
            💡 <strong>지원 형태:</strong> Google Visualization API Query URL (<code className="font-mono text-slate-700">.../tq?&sheet=RFI데이터&tq=select *</code>) 또는 표준 공유 링크
          </p>
        </div>
      )}

      {/* Tab Content 2: Excel File Drag & Drop */}
      {activeTab === 'file' && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-[#0B4F9C] bg-blue-50/60 scale-[0.99]'
              : loadedCount > 0
              ? 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/60'
              : 'border-slate-300 hover:border-[#0B4F9C] bg-slate-50/70 hover:bg-blue-50/30'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".xlsx, .xls"
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center gap-2">
            {isLoading ? (
              <div className="flex items-center gap-2 text-sm text-[#0B4F9C] font-semibold py-2">
                <div className="w-5 h-5 border-2 border-[#0B4F9C] border-t-transparent rounded-full animate-spin" />
                <span>엑셀 데이터를 읽어오는 중입니다...</span>
              </div>
            ) : loadedCount > 0 ? (
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mb-1" />
                <p className="text-sm font-semibold text-slate-800">
                  현재 데이터: <span className="text-[#0B4F9C]">{fileName || 'RFI_데이터.xlsx'}</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  클릭하거나 새로운 엑셀 파일을 드래그하여 데이터를 변경할 수 있습니다.
                </p>
              </div>
            ) : (
              <>
                <div className="w-10 h-10 rounded-full bg-blue-100/80 text-[#0B4F9C] flex items-center justify-center mb-1">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  엑셀 파일(.xlsx, .xls)을 여기에 드래그하거나 <span className="text-[#0B4F9C] underline">클릭하여 선택</span>하세요
                </p>
                <p className="text-xs text-slate-400">
                  필수 컬럼: 질의ID, 접수일, 회신기한, 고객코드, 국가, 대상체계, 질의유형, 담당부서, 처리상태, EL검토여부, 보안등급, 소요일수, 수정횟수
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

