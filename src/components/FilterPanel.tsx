import React, { useState, useRef, useEffect } from 'react';
import { RFIFilters, RFIItem } from '../types/rfi';
import { Filter, Calendar, ChevronDown, Check, RotateCcw, Search, X } from 'lucide-react';

interface FilterPanelProps {
  rawData: RFIItem[];
  filters: RFIFilters;
  onFilterChange: (newFilters: RFIFilters) => void;
  onResetFilters: () => void;
}

interface FilterDropdownProps {
  label: string;
  options: string[];
  selectedValues: string[];
  onChange: (newSelected: string[]) => void;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  label,
  options,
  selectedValues,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter((opt) =>
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAllSelected = selectedValues.length === 0 || selectedValues.length === options.length;

  const handleSelectAll = () => {
    onChange([]); // Empty array represents "All selected / No filter"
  };

  const handleDeselectAll = () => {
    onChange(['__NONE__']); // Custom token to mean zero options selected
  };

  const handleToggleOption = (option: string) => {
    let current = selectedValues.includes('__NONE__') ? [] : [...selectedValues];

    // If currently all selected (empty array), populate with all options first then toggle
    if (current.length === 0) {
      current = [...options];
    }

    if (current.includes(option)) {
      current = current.filter((item) => item !== option);
    } else {
      current.push(option);
    }

    // If all options are selected, reset to []
    if (current.length === options.length) {
      onChange([]);
    } else if (current.length === 0) {
      onChange(['__NONE__']);
    } else {
      onChange(current);
    }
  };

  const isOptionChecked = (option: string) => {
    if (selectedValues.includes('__NONE__')) return false;
    if (selectedValues.length === 0) return true; // Default all selected
    return selectedValues.includes(option);
  };

  const getBadgeText = () => {
    if (selectedValues.includes('__NONE__')) return '선택 안함';
    if (selectedValues.length === 0) return '전체';
    if (selectedValues.length === options.length) return '전체';
    return `${selectedValues.length}개 선택`;
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Filter Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-3 py-2 bg-white border text-xs font-medium rounded-lg transition-all ${
          isOpen
            ? 'border-[#0B4F9C] ring-2 ring-blue-500/10'
            : selectedValues.length > 0 && !selectedValues.includes('__NONE__')
            ? 'border-[#0B4F9C] bg-blue-50/50 text-[#0B4F9C]'
            : 'border-slate-300 hover:border-slate-400 text-slate-700'
        }`}
      >
        <span className="font-semibold truncate max-w-[80px] sm:max-w-[100px]">{label}</span>
        <div className="flex items-center gap-1">
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              isAllSelected
                ? 'bg-slate-100 text-slate-600'
                : 'bg-blue-100 text-[#0B4F9C]'
            }`}
          >
            {getBadgeText()}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 mt-1 w-60 bg-white border border-slate-200 rounded-xl shadow-xl z-30 p-2.5 text-xs">
          {/* Header & Quick Select All / Deselect All */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="font-bold text-slate-800">{label} 필터</span>
            <div className="flex items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-[#0B4F9C] hover:underline font-semibold"
              >
                전체선택
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={handleDeselectAll}
                className="text-slate-500 hover:underline"
              >
                전체해제
              </button>
            </div>
          </div>

          {/* Option Search */}
          {options.length > 5 && (
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
              <input
                type="text"
                placeholder="검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-7 pr-6 py-1 bg-slate-50 border border-slate-200 rounded text-xs focus:outline-none focus:border-[#0B4F9C]"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Checkbox List */}
          <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
            {filteredOptions.length === 0 ? (
              <p className="text-center py-3 text-slate-400 text-xs">검색 결과가 없습니다.</p>
            ) : (
              filteredOptions.map((option) => {
                const checked = isOptionChecked(option);
                return (
                  <label
                    key={option}
                    className="flex items-center justify-between px-2 py-1.5 hover:bg-slate-50 rounded cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleOption(option)}
                        className="w-3.5 h-3.5 text-[#0B4F9C] rounded border-slate-300 focus:ring-0"
                      />
                      <span className="text-slate-700 font-medium">{option}</span>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const FilterPanel: React.FC<FilterPanelProps> = ({
  rawData,
  filters,
  onFilterChange,
  onResetFilters,
}) => {
  // Extract unique options from rawData
  const getUniqueOptions = (key: keyof RFIItem): string[] => {
    const set = new Set<string>();
    rawData.forEach((item) => {
      const val = item[key];
      if (val && typeof val === 'string') {
        set.add(val);
      }
    });
    return Array.from(set).sort();
  };

  const countries = getUniqueOptions('country');
  const targetSystems = getUniqueOptions('targetSystem');
  const queryTypes = getUniqueOptions('queryType');
  const departments = getUniqueOptions('department');
  const statuses = getUniqueOptions('status');
  const elReviews = getUniqueOptions('elReview');

  const handleDateChange = (field: 'startDate' | 'endDate', val: string) => {
    onFilterChange({
      ...filters,
      [field]: val,
    });
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-xs border border-slate-200/80 p-4 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 text-[#0B4F9C] rounded-md">
            <Filter className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">다중 조회 조건 필터</h3>
          <span className="text-xs text-slate-500 hidden sm:inline">
            (필터 변경 시 KPI, 차트, 표, AI 코멘트 및 보고서가 즉시 갱신됩니다)
          </span>
        </div>

        <button
          onClick={onResetFilters}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0B4F9C] font-semibold transition-colors self-end lg:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>필터 초기화</span>
        </button>
      </div>

      {/* Filter Options Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 mt-3">
        {/* Date Range Picker */}
        <div className="col-span-2 sm:col-span-3 lg:col-span-2 bg-slate-50/70 p-2 rounded-lg border border-slate-200 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
          <div className="flex items-center gap-1 w-full text-xs">
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleDateChange('startDate', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-[#0B4F9C]"
            />
            <span className="text-slate-400">~</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleDateChange('endDate', e.target.value)}
              className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-[#0B4F9C]"
            />
          </div>
        </div>

        {/* Multi-Select Dropdowns */}
        <FilterDropdown
          label="국가"
          options={countries}
          selectedValues={filters.countries}
          onChange={(newSel) => onFilterChange({ ...filters, countries: newSel })}
        />

        <FilterDropdown
          label="대상체계"
          options={targetSystems}
          selectedValues={filters.targetSystems}
          onChange={(newSel) => onFilterChange({ ...filters, targetSystems: newSel })}
        />

        <FilterDropdown
          label="질의유형"
          options={queryTypes}
          selectedValues={filters.queryTypes}
          onChange={(newSel) => onFilterChange({ ...filters, queryTypes: newSel })}
        />

        <FilterDropdown
          label="담당부서"
          options={departments}
          selectedValues={filters.departments}
          onChange={(newSel) => onFilterChange({ ...filters, departments: newSel })}
        />

        <FilterDropdown
          label="처리상태"
          options={statuses}
          selectedValues={filters.statuses}
          onChange={(newSel) => onFilterChange({ ...filters, statuses: newSel })}
        />

        <FilterDropdown
          label="EL검토"
          options={elReviews}
          selectedValues={filters.elReviews}
          onChange={(newSel) => onFilterChange({ ...filters, elReviews: newSel })}
        />
      </div>
    </div>
  );
};
