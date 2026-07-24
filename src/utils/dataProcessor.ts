import { RFIItem, RFIFilters, KPIMetrics, AICommentResult, WeeklyReportData } from '../types/rfi';

/**
 * 필터 적용 함수 (rawData -> filteredData)
 */
export function applyFilters(data: RFIItem[], filters: RFIFilters): RFIItem[] {
  return data.filter((item) => {
    // 1. 접수일 범위 필터
    if (filters.startDate && item.receiptDate) {
      if (item.receiptDate < filters.startDate) return false;
    }
    if (filters.endDate && item.receiptDate) {
      if (item.receiptDate > filters.endDate) return false;
    }

    // 2. 국가 다중 필터
    if (filters.countries.length > 0 && !filters.countries.includes(item.country)) {
      return false;
    }

    // 3. 대상체계 다중 필터
    if (filters.targetSystems.length > 0 && !filters.targetSystems.includes(item.targetSystem)) {
      return false;
    }

    // 4. 질의유형 다중 필터
    if (filters.queryTypes.length > 0 && !filters.queryTypes.includes(item.queryType)) {
      return false;
    }

    // 5. 담당부서 다중 필터
    if (filters.departments.length > 0 && !filters.departments.includes(item.department)) {
      return false;
    }

    // 6. 처리상태 다중 필터
    if (filters.statuses.length > 0 && !filters.statuses.includes(item.status)) {
      return false;
    }

    // 7. EL검토여부 다중 필터
    if (filters.elReviews.length > 0 && !filters.elReviews.includes(item.elReview)) {
      return false;
    }

    return true;
  });
}

/**
 * KPI 카운트 및 비율 계산
 */
export function calculateKPIs(data: RFIItem[]): KPIMetrics {
  const totalCount = data.length;
  if (totalCount === 0) {
    return {
      totalCount: 0,
      completionRate: 0,
      completedCount: 0,
      avgDaysTaken: 0,
      impendingCount: 0,
      overdueCount: 0,
      elTargetCount: 0,
    };
  }

  const completedItems = data.filter((item) => item.status === '회신완료');
  const completedCount = completedItems.length;
  const completionRate = Math.round((completedCount / totalCount) * 1000) / 10; // xx.x%

  const totalDays = completedItems.reduce((acc, curr) => acc + curr.daysTaken, 0);
  const avgDaysTaken = completedCount > 0 ? Math.round((totalDays / completedCount) * 10) / 10 : 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayMs = new Date(todayStr).getTime();
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000;

  let impendingCount = 0;
  let overdueCount = 0;

  data.forEach((item) => {
    if (item.status !== '회신완료' && item.dueDate) {
      const dueMs = new Date(item.dueDate).getTime();
      const diffMs = dueMs - todayMs;

      if (diffMs < 0) {
        overdueCount++;
      } else if (diffMs <= threeDaysMs) {
        impendingCount++;
      }
    }
  });

  const elTargetCount = data.filter(
    (item) => item.elReview === '대상' || item.elReview === '검토중' || item.elReview === '필요'
  ).length;

  return {
    totalCount,
    completionRate,
    completedCount,
    avgDaysTaken,
    impendingCount,
    overdueCount,
    elTargetCount,
  };
}

/**
 * AI 자동 코멘트 생성 (계산된 정량 데이터 기반)
 */
export function generateAIComments(data: RFIItem[], kpis: KPIMetrics): AICommentResult {
  if (data.length === 0) {
    return {
      summaryPoints: ['분석 대상 데이터가 없습니다. 필터를 변경하시거나 데이터를 업로드해주세요.'],
      attentionPoints: ['주의 항목이 없습니다.'],
    };
  }

  // 1. 국가별 집계
  const countryCounts: Record<string, number> = {};
  data.forEach((item) => {
    countryCounts[item.country] = (countryCounts[item.country] || 0) + 1;
  });
  const topCountry = Object.entries(countryCounts).sort((a, b) => b[1] - a[1])[0];

  // 2. 대상체계별 집계
  const systemCounts: Record<string, number> = {};
  data.forEach((item) => {
    systemCounts[item.targetSystem] = (systemCounts[item.targetSystem] || 0) + 1;
  });
  const topSystem = Object.entries(systemCounts).sort((a, b) => b[1] - a[1])[0];

  // 3. 담당부서별 미회신 건 집계
  const pendingByDept: Record<string, number> = {};
  data.forEach((item) => {
    if (item.status !== '회신완료') {
      pendingByDept[item.department] = (pendingByDept[item.department] || 0) + 1;
    }
  });
  const topPendingDept = Object.entries(pendingByDept).sort((a, b) => b[1] - a[1])[0];

  const summaryPoints: string[] = [
    `현재 필터 기준 총 ${kpis.totalCount}건의 RFI 중 회신 완료율은 ${kpis.completionRate}%(${kpis.completedCount}건 완료)입니다.`,
    `최다 질의 발생 국가는 '${topCountry ? topCountry[0] : '미입력'}'이며, 전체 질의의 ${
      topCountry ? Math.round((topCountry[1] / kpis.totalCount) * 100) : 0
    }%(${topCountry ? topCountry[1] : 0}건)를 차지하고 있습니다.`,
    `회신 완료 건의 평균 소요일수는 ${kpis.avgDaysTaken}일이며, 가장 비중이 높은 대상체계는 '${
      topSystem ? topSystem[0] : '미입력'
    }'(${topSystem ? topSystem[1] : 0}건)입니다.`,
  ];

  const attentionPoints: string[] = [];

  if (kpis.impendingCount > 0 || kpis.overdueCount > 0) {
    attentionPoints.push(
      `회신기한 관리가 시급합니다: 기한 초과(지연) ${kpis.overdueCount}건, 3일 이내 기한 임박 ${kpis.impendingCount}건이 존재합니다.`
    );
  } else {
    attentionPoints.push(`현재 기한 초과 및 3일 이내 임박 질의 건이 없습니다. (양호)`);
  }

  if (kpis.elTargetCount > 0) {
    attentionPoints.push(
      `EL(Export License) 검토 대상/대기 물량은 총 ${kpis.elTargetCount}건으로 사전 보안 승인 절차가 요구됩니다.`
    );
  }

  if (topPendingDept) {
    attentionPoints.push(
      `미회신 질의가 가장 많이 적체된 부서는 '${topPendingDept[0]}'(${topPendingDept[1]}건)입니다. 집중 지원이 필요합니다.`
    );
  }

  return { summaryPoints, attentionPoints };
}

/**
 * 주간 보고서 생성 데이터 계산
 */
export function generateWeeklyReportData(data: RFIItem[]): WeeklyReportData {
  const kpis = calculateKPIs(data);

  // 날짜 범위 추출
  const dates = data.map((d) => d.receiptDate).filter(Boolean) as string[];
  dates.sort();
  const startDate = dates.length > 0 ? dates[0] : '-';
  const endDate = dates.length > 0 ? dates[dates.length - 1] : '-';
  const periodText = `${startDate} ~ ${endDate}`;

  const todayStr = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // 국가별 상위 3
  const countryCounts: Record<string, number> = {};
  data.forEach((item) => {
    countryCounts[item.country] = (countryCounts[item.country] || 0) + 1;
  });
  const sortedCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]);
  const topCountries = sortedCountries.slice(0, 3).map(([country, count]) => ({
    country,
    count,
    percentage: Math.round((count / (data.length || 1)) * 1000) / 10,
  }));

  // 대상체계 상위 5
  const systemCounts: Record<string, number> = {};
  data.forEach((item) => {
    systemCounts[item.targetSystem] = (systemCounts[item.targetSystem] || 0) + 1;
  });
  const sortedSystems = Object.entries(systemCounts).sort((a, b) => b[1] - a[1]);
  const topTargetSystems = sortedSystems.slice(0, 5).map(([system, count]) => ({
    system,
    count,
    percentage: Math.round((count / (data.length || 1)) * 1000) / 10,
  }));

  // EL / 보안 현황
  let elTargetCount = 0;
  let elPendingCount = 0;
  const securityGradeCounts: Record<string, number> = {};

  data.forEach((item) => {
    if (item.elReview === '대상') elTargetCount++;
    if (item.elReview === '검토중' || item.elReview === '대상') elPendingCount++;
    securityGradeCounts[item.securityGrade] = (securityGradeCounts[item.securityGrade] || 0) + 1;
  });

  // 주요 확인 사항 리스트
  const todayMs = new Date().getTime();
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000;

  const impendingList: RFIItem[] = [];
  const overdueList: RFIItem[] = [];

  data.forEach((item) => {
    if (item.status !== '회신완료' && item.dueDate) {
      const dueMs = new Date(item.dueDate).getTime();
      const diff = dueMs - todayMs;
      if (diff < 0) {
        overdueList.push(item);
      } else if (diff <= threeDaysMs) {
        impendingList.push(item);
      }
    }
  });

  const topCountryName = sortedCountries.length > 0 ? sortedCountries[0][0] : '미입력';
  const topSystemName = sortedSystems.length > 0 ? sortedSystems[0][0] : '미입력';

  const executiveSummary = `금주 해외 RFI 대응 현황 점검 결과, 총 ${data.length}건의 질의 중 ${
    kpis.completedCount
  }건이 처리 완료되어 회신 완료율 ${kpis.completionRate}%를 기록하였습니다. 주요 접수국은 ${topCountryName}, 주 대상체계는 ${topSystemName}로 집계되었으며, 적기 회신을 위해 기한 임박 ${
    kpis.impendingCount
  }건 및 지연 ${kpis.overdueCount}건에 대한 담당 부서별 신속한 대응 조치가 권장됩니다.`;

  return {
    reportTitle: '주간 RFI 대응 현황 보고서',
    periodText,
    createdDateText: todayStr,
    kpis,
    topCountries,
    processingStatus: {
      completionRate: kpis.completionRate,
      avgDays: kpis.avgDaysTaken,
      impendingCount: kpis.impendingCount,
      overdueCount: kpis.overdueCount,
    },
    topTargetSystems,
    elSecurityStatus: {
      elTargetCount,
      elPendingCount,
      securityGradeCounts,
    },
    keyActionItems: {
      impendingList,
      overdueList,
      topCountry: topCountryName,
      topSystem: topSystemName,
    },
    executiveSummary,
  };
}
