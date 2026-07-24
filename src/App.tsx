import React, { useState, useEffect, useMemo } from 'react';
import { RFIItem, RFIFilters } from './types/rfi';
import {
  parseExcelWorkbook,
  generateSampleRFIData,
  exportSampleExcelFile,
  fetchGoogleSheetData,
  DEFAULT_GOOGLE_SHEET_URL,
} from './utils/excelParser';
import {
  applyFilters,
  calculateKPIs,
  generateAIComments,
  generateWeeklyReportData,
} from './utils/dataProcessor';

import { Header } from './components/Header';
import { UploadSection } from './components/UploadSection';
import { KpiCards } from './components/KpiCards';
import { FilterPanel } from './components/FilterPanel';
import { ChartsSection } from './components/ChartsSection';
import { DataTable } from './components/DataTable';
import { AiCommentSection } from './components/AiCommentSection';
import { WeeklyReportModal } from './components/WeeklyReportModal';

export default function App() {
  const [rawData, setRawData] = useState<RFIItem[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dataSourceType, setDataSourceType] = useState<'file' | 'google-sheet' | 'sample' | null>(null);
  const [sheetInfo, setSheetInfo] = useState<{ docId: string; sheetName: string } | null>(null);
  const [missingColumns, setMissingColumns] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Initial Filter State
  const initialFilters: RFIFilters = {
    startDate: '',
    endDate: '',
    countries: [],
    targetSystems: [],
    queryTypes: [],
    departments: [],
    statuses: [],
    elReviews: [],
  };

  const [filters, setFilters] = useState<RFIFilters>(initialFilters);

  // Handle Google Sheet Fetch
  const handleGoogleSheetFetch = async (url?: string) => {
    setIsLoading(true);
    setMissingColumns([]);
    const targetUrl = url || DEFAULT_GOOGLE_SHEET_URL;

    try {
      const { items, missingColumns: missing, docId, sheetName } = await fetchGoogleSheetData(targetUrl);

      if (missing.length > 0) {
        setMissingColumns(missing);
        setIsLoading(false);
        return;
      }

      setRawData(items);
      setDataSourceType('google-sheet');
      setSheetInfo({ docId, sheetName });
      setFileName(`구글시트_${sheetName}`);
      setFilters(initialFilters);
    } catch (err: any) {
      alert(`구글 스프레드시트 연동 실패: ${err.message || '데이터를 읽어올 수 없습니다.'}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial mount: Load from user's Google Sheet URL with fallback to local sample data
  useEffect(() => {
    let isMounted = true;
    const initData = async () => {
      setIsLoading(true);
      try {
        const { items, docId, sheetName, missingColumns: missing } = await fetchGoogleSheetData(DEFAULT_GOOGLE_SHEET_URL);
        if (isMounted && items.length > 0 && missing.length === 0) {
          setRawData(items);
          setDataSourceType('google-sheet');
          setSheetInfo({ docId, sheetName });
          setFileName(`구글시트_${sheetName}`);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.info('Initial Google Sheets fetch failed, loading fallback sample data:', err);
      }

      if (isMounted) {
        const samples = generateSampleRFIData();
        setRawData(samples);
        setDataSourceType('sample');
        setFileName('해외_RFI_샘플데이터.xlsx');
        setIsLoading(false);
      }
    };

    initData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle Excel File Upload
  const handleFileUpload = (file: File) => {
    setIsLoading(true);
    setMissingColumns([]);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const { items, missingColumns: missing } = parseExcelWorkbook(buffer);

        if (missing.length > 0) {
          setMissingColumns(missing);
          setIsLoading(false);
          return;
        }

        setRawData(items);
        setDataSourceType('file');
        setSheetInfo(null);
        setFileName(file.name);
        setFilters(initialFilters); // Reset filters on new file upload
      } catch (err) {
        alert('엑셀 파일을 파싱하는 중 오류가 발생했습니다. 파일 형식을 확인해주세요.');
      } finally {
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      alert('파일을 읽는데 실패했습니다.');
      setIsLoading(false);
    };

    reader.readAsArrayBuffer(file);
  };

  // Load sample dataset trigger
  const handleLoadSampleData = () => {
    setIsLoading(true);
    setTimeout(() => {
      const samples = generateSampleRFIData();
      setRawData(samples);
      setDataSourceType('sample');
      setSheetInfo(null);
      setFileName('해외_RFI_샘플데이터.xlsx');
      setMissingColumns([]);
      setFilters(initialFilters);
      setIsLoading(false);
    }, 200);
  };

  // Reset all data
  const handleResetData = () => {
    setRawData([]);
    setDataSourceType(null);
    setSheetInfo(null);
    setFileName(null);
    setMissingColumns([]);
    setFilters(initialFilters);
  };

  // Reset filters only
  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  // Download Sample Excel Template
  const handleDownloadTemplate = () => {
    exportSampleExcelFile(rawData.length > 0 ? rawData : undefined);
  };

  // Derived Reactive Pipeline: rawData -> filteredData -> KPIs -> Charts -> Comments -> Report
  const filteredData = useMemo(() => {
    return applyFilters(rawData, filters);
  }, [rawData, filters]);

  const kpis = useMemo(() => {
    return calculateKPIs(filteredData);
  }, [filteredData]);

  const aiComments = useMemo(() => {
    return generateAIComments(filteredData, kpis);
  }, [filteredData, kpis]);

  const weeklyReportData = useMemo(() => {
    return generateWeeklyReportData(filteredData);
  }, [filteredData]);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#333333] font-sans flex flex-col antialiased">
      {/* Header Bar */}
      <Header
        onLoadSampleData={handleLoadSampleData}
        onGoogleSheetFetch={handleGoogleSheetFetch}
        onDownloadTemplate={handleDownloadTemplate}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onResetFilters={handleResetFilters}
        loadedCount={rawData.length}
      />

      {/* Main Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Upload Section */}
        <UploadSection
          onFileUpload={handleFileUpload}
          onGoogleSheetFetch={handleGoogleSheetFetch}
          loadedCount={rawData.length}
          fileName={fileName}
          dataSourceType={dataSourceType}
          sheetInfo={sheetInfo}
          missingColumns={missingColumns}
          isLoading={isLoading}
          onResetData={handleResetData}
        />

        {rawData.length === 0 ? (
          <div className="bg-white rounded-xl shadow-xs border border-slate-200/80 p-12 text-center my-6">
            <h3 className="text-lg font-bold text-slate-800 mb-2">분석할 데이터가 없습니다</h3>
            <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
              상단의 [구글 시트 연동] 버튼을 누르거나 RFI 엑셀 파일을 업로드하여 데이터를 불러와주세요.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => handleGoogleSheetFetch()}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm"
              >
                구글 스프레드시트 (RFI데이터) 연동
              </button>
              <button
                onClick={handleLoadSampleData}
                className="px-5 py-2.5 bg-[#0B4F9C] hover:bg-[#0B2E59] text-white font-semibold rounded-lg text-sm transition-colors shadow-sm"
              >
                샘플 데이터 로드하기
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Cards (5 Cards) */}
            <KpiCards kpis={kpis} />

            {/* Filter Panel */}
            <FilterPanel
              rawData={rawData}
              filters={filters}
              onFilterChange={setFilters}
              onResetFilters={handleResetFilters}
            />

            {/* Charts Section (Line, Horizontal Bar, Vertical Bar) */}
            <ChartsSection data={filteredData} />

            {/* AI Auto Comments */}
            <AiCommentSection comments={aiComments} data={filteredData} kpis={kpis} />

            {/* Data Table */}
            <DataTable data={filteredData} />
          </>
        )}
      </main>

      {/* Weekly Report Modal */}
      <WeeklyReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        reportData={weeklyReportData}
      />

      {/* Footer */}
      <footer className="w-full bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        <p>해외사업관리팀 주간 해외 기술질의(RFI) 대응 현황 분석 대시보드 ⓒ 2026</p>
      </footer>
    </div>
  );
}

