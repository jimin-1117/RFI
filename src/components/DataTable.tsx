import React, { useState, useMemo } from 'react';
import { RFIItem } from '../types/rfi';
import { Search, ArrowUpDown, ArrowUp, ArrowDown, Database, ChevronLeft, ChevronRight } from 'lucide-react';

interface DataTableProps {
  data: RFIItem[];
}

type SortField = keyof RFIItem;

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('receiptDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Search filter
  const searchedData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase().trim();
    return data.filter((item) => {
      return (
        item.id.toLowerCase().includes(term) ||
        item.country.toLowerCase().includes(term) ||
        item.customerCode.toLowerCase().includes(term) ||
        item.targetSystem.toLowerCase().includes(term) ||
        item.queryType.toLowerCase().includes(term) ||
        item.department.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.elReview.toLowerCase().includes(term) ||
        item.securityGrade.toLowerCase().includes(term)
      );
    });
  }, [data, searchTerm]);

  // Sorting
  const sortedData = useMemo(() => {
    const list = [...searchedData];
    list.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (valA === null || valA === undefined) valA = '';
      if (valB === null || valB === undefined) valB = '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();

      if (strA < strB) return sortDirection === 'asc' ? -1 : 1;
      if (strA > strB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [searchedData, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#0B4F9C]" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#0B4F9C]" />
    );
  };

  // Status Badge Styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case '회신완료':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case '진행중':
        return 'bg-blue-100 text-[#0B4F9C] border-blue-300';
      case '접수대기':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case '지연':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // EL Review Badge
  const getELBadge = (el: string) => {
    if (el === '대상' || el === '검토중') {
      return 'bg-purple-100 text-purple-800 border-purple-300';
    }
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  // Due Date Highlight (Overdue or Impending)
  const getDueDateBadge = (dueDateStr: string | null, status: string) => {
    if (!dueDateStr) return <span className="text-slate-400">-</span>;
    if (status === '회신완료') {
      return <span className="text-slate-600 font-mono text-xs">{dueDateStr}</span>;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const todayMs = new Date(todayStr).getTime();
    const dueMs = new Date(dueDateStr).getTime();
    const diffDays = Math.ceil((dueMs - todayMs) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-800 border border-red-300">
          {dueDateStr} (지연 {Math.abs(diffDays)}일)
        </span>
      );
    } else if (diffDays <= 3) {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
          {dueDateStr} (D-{diffDays})
        </span>
      );
    }

    return <span className="text-slate-600 font-mono text-xs">{dueDateStr}</span>;
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-xs border border-slate-200/80 p-5 mb-6">
      {/* Table Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 text-[#0B4F9C] rounded-md">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">RFI 상세 데이터 목록</h3>
            <p className="text-xs text-slate-500">
              필터 적용 결과 총 <strong className="text-[#0B4F9C] font-bold">{sortedData.length}건</strong>이 검색되었습니다.
            </p>
          </div>
        </div>

        {/* Search & Page Size */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="통합 키워드 검색..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-48 sm:w-60 focus:outline-none focus:border-[#0B4F9C] focus:bg-white"
            />
          </div>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-slate-50 border border-slate-200 rounded-lg text-xs py-1.5 px-2 text-slate-700 focus:outline-none focus:border-[#0B4F9C]"
          >
            <option value={10}>10개씩 보기</option>
            <option value={20}>20개씩 보기</option>
            <option value={50}>50개씩 보기</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
              <th
                onClick={() => handleSort('id')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>질의ID</span>
                  {renderSortIcon('id')}
                </div>
              </th>
              <th
                onClick={() => handleSort('receiptDate')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>접수일</span>
                  {renderSortIcon('receiptDate')}
                </div>
              </th>
              <th
                onClick={() => handleSort('dueDate')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>회신기한</span>
                  {renderSortIcon('dueDate')}
                </div>
              </th>
              <th
                onClick={() => handleSort('country')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>국가</span>
                  {renderSortIcon('country')}
                </div>
              </th>
              <th
                onClick={() => handleSort('targetSystem')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>대상체계</span>
                  {renderSortIcon('targetSystem')}
                </div>
              </th>
              <th
                onClick={() => handleSort('queryType')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>질의유형</span>
                  {renderSortIcon('queryType')}
                </div>
              </th>
              <th
                onClick={() => handleSort('department')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>담당부서</span>
                  {renderSortIcon('department')}
                </div>
              </th>
              <th
                onClick={() => handleSort('status')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>처리상태</span>
                  {renderSortIcon('status')}
                </div>
              </th>
              <th
                onClick={() => handleSort('elReview')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>EL검토</span>
                  {renderSortIcon('elReview')}
                </div>
              </th>
              <th
                onClick={() => handleSort('daysTaken')}
                className="py-2.5 px-3 cursor-pointer group hover:bg-slate-200/60 transition-colors whitespace-nowrap text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>소요일수</span>
                  {renderSortIcon('daysTaken')}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-8 text-center text-slate-400">
                  조건에 일치하는 질의 데이터가 없습니다.
                </td>
              </tr>
            ) : (
              paginatedData.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors text-slate-700">
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#0B4F9C] whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                    {item.receiptDate || '-'}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {getDueDateBadge(item.dueDate, item.status)}
                  </td>
                  <td className="py-2.5 px-3 font-medium whitespace-nowrap">{item.country}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{item.targetSystem}</td>
                  <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{item.queryType}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{item.department}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${getELBadge(
                        item.elReview
                      )}`}
                    >
                      {item.elReview}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-right text-slate-800 whitespace-nowrap">
                    {item.daysTaken}일
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
          <div>
            Page <strong className="text-slate-800">{currentPage}</strong> of{' '}
            <strong className="text-slate-800">{totalPages}</strong>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded text-slate-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono font-semibold text-slate-700">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded text-slate-700 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
