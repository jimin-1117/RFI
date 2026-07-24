import React from 'react';
import { RFIItem } from '../types/rfi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { TrendingUp, Globe, Layers } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ChartsSectionProps {
  data: RFIItem[];
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="w-full bg-white rounded-xl shadow-xs border border-slate-200/80 p-8 text-center text-slate-400 text-sm mb-6">
        표시할 데이터가 없습니다. 필터 조건을 확인해주세요.
      </div>
    );
  }

  // 1. 접수 추이 (Line Chart) - X: 접수일(Sorted), Y: 건수
  const dateCounts: Record<string, number> = {};
  data.forEach((item) => {
    if (item.receiptDate) {
      dateCounts[item.receiptDate] = (dateCounts[item.receiptDate] || 0) + 1;
    }
  });

  const sortedDates = Object.keys(dateCounts).sort();
  const lineChartData = {
    labels: sortedDates,
    datasets: [
      {
        label: '일별 접수 건수',
        data: sortedDates.map((d) => dateCounts[d]),
        borderColor: '#0B4F9C',
        backgroundColor: 'rgba(11, 79, 156, 0.1)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#0B4F9C',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` 접수 질의: ${context.parsed.y}건`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } },
      },
      y: {
        beginAtZero: true,
        ticks: { precision: 0, font: { size: 10 } },
      },
    },
  };

  // 2. 국가별 질의 현황 (Horizontal Bar Chart) - Top 7 + 기타
  const countryCounts: Record<string, number> = {};
  data.forEach((item) => {
    countryCounts[item.country] = (countryCounts[item.country] || 0) + 1;
  });

  const sortedCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]);
  const top7 = sortedCountries.slice(0, 7);
  const remaining = sortedCountries.slice(7);

  const topCountryLabels = top7.map(([c]) => c);
  const topCountryData = top7.map(([, count]) => count);

  if (remaining.length > 0) {
    const remainingSum = remaining.reduce((acc, [, count]) => acc + count, 0);
    topCountryLabels.push('기타');
    topCountryData.push(remainingSum);
  }

  const horizontalBarData = {
    labels: topCountryLabels,
    datasets: [
      {
        label: '질의 건수',
        data: topCountryData,
        backgroundColor: '#1F77D0',
        borderRadius: 4,
      },
    ],
  };

  const horizontalBarOptions: ChartOptions<'bar'> = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` 질의: ${context.parsed.x}건`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: { precision: 0, font: { size: 10 } },
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
    },
  };

  // 3. 대상체계별 질의 현황 (Vertical Bar Chart) - Descending
  const systemCounts: Record<string, number> = {};
  data.forEach((item) => {
    systemCounts[item.targetSystem] = (systemCounts[item.targetSystem] || 0) + 1;
  });

  const sortedSystems = Object.entries(systemCounts).sort((a, b) => b[1] - a[1]);
  const systemLabels = sortedSystems.map(([s]) => s);
  const systemValues = sortedSystems.map(([, count]) => count);

  const verticalBarData = {
    labels: systemLabels,
    datasets: [
      {
        label: '질의 건수',
        data: systemValues,
        backgroundColor: '#0B2E59',
        borderRadius: 6,
      },
    ],
  };

  const verticalBarOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` 질의: ${context.parsed.y}건`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        ticks: { precision: 0, font: { size: 10 } },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* 1. 접수 추이 (Line) */}
      <div className="bg-white rounded-[12px] p-5 shadow-xs border border-slate-200/80 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 text-[#0B4F9C] rounded-md">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">접수 추이</h3>
          </div>
          <span className="text-[11px] text-slate-400">일별 접수 건수</span>
        </div>
        <div className="h-60 w-full relative">
          <Line data={lineChartData} options={lineChartOptions} />
        </div>
      </div>

      {/* 2. 국가별 질의 현황 (Horizontal Bar) */}
      <div className="bg-white rounded-[12px] p-5 shadow-xs border border-slate-200/80 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-sky-50 text-[#1F77D0] rounded-md">
              <Globe className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">국가별 질의 현황</h3>
          </div>
          <span className="text-[11px] text-slate-400">상위 7개 + 기타</span>
        </div>
        <div className="h-60 w-full relative">
          <Bar data={horizontalBarData} options={horizontalBarOptions} />
        </div>
      </div>

      {/* 3. 대상체계별 질의 현황 (Vertical Bar) */}
      <div className="bg-white rounded-[12px] p-5 shadow-xs border border-slate-200/80 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-slate-100 text-[#0B2E59] rounded-md">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">대상체계별 질의 현황</h3>
          </div>
          <span className="text-[11px] text-slate-400">내림차순 정렬</span>
        </div>
        <div className="h-60 w-full relative">
          <Bar data={verticalBarData} options={verticalBarOptions} />
        </div>
      </div>
    </div>
  );
};
