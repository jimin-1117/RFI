export interface RFIDataRaw {
  질의ID?: any;
  접수일?: any;
  회신기한?: any;
  고객코드?: any;
  국가?: any;
  대상체계?: any;
  질의유형?: any;
  담당부서?: any;
  처리상태?: any;
  EL검토여부?: any;
  보안등급?: any;
  소요일수?: any;
  수정횟수?: any;
  [key: string]: any;
}

export interface RFIItem {
  id: string; // 질의ID
  receiptDate: string | null; // 접수일 (yyyy-MM-dd)
  receiptDateObj: Date | null;
  dueDate: string | null; // 회신기한 (yyyy-MM-dd)
  dueDateObj: Date | null;
  customerCode: string; // 고객코드
  country: string; // 국가
  targetSystem: string; // 대상체계
  queryType: string; // 질의유형
  department: string; // 담당부서
  status: string; // 처리상태 (회신완료, 진행중, 접수대기, 지연)
  elReview: string; // EL검토여부 (대상, 비대상, 검토중, 완료 등)
  securityGrade: string; // 보안등급 (일반, 대외비, II급비밀, III급비밀 등)
  daysTaken: number; // 소요일수
  revisionCount: number; // 수정횟수
}

export interface RFIFilters {
  startDate: string;
  endDate: string;
  countries: string[];
  targetSystems: string[];
  queryTypes: string[];
  departments: string[];
  statuses: string[];
  elReviews: string[];
}

export interface KPIMetrics {
  totalCount: number;
  completionRate: number; // percentage (0-100)
  completedCount: number;
  avgDaysTaken: number; // average turnaround days
  impendingCount: number; // due within 3 days and not completed
  overdueCount: number; // past due date and not completed
  elTargetCount: number; // EL review required items
}

export interface AICommentResult {
  summaryPoints: string[];
  attentionPoints: string[];
}

export interface WeeklyReportData {
  reportTitle: string;
  periodText: string;
  createdDateText: string;
  kpis: KPIMetrics;
  topCountries: { country: string; count: number; percentage: number }[];
  processingStatus: {
    completionRate: number;
    avgDays: number;
    impendingCount: number;
    overdueCount: number;
  };
  topTargetSystems: { system: string; count: number; percentage: number }[];
  elSecurityStatus: {
    elTargetCount: number;
    elPendingCount: number;
    securityGradeCounts: Record<string, number>;
  };
  keyActionItems: {
    impendingList: RFIItem[];
    overdueList: RFIItem[];
    topCountry: string;
    topSystem: string;
  };
  executiveSummary: string;
}
