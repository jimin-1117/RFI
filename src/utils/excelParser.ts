import * as XLSX from 'xlsx';
import { RFIItem, RFIDataRaw } from '../types/rfi';

export const REQUIRED_COLUMNS = [
  '질의ID',
  '접수일',
  '회신기한',
  '고객코드',
  '국가',
  '대상체계',
  '질의유형',
  '담당부서',
  '처리상태',
  'EL검토여부',
  '보안등급',
  '소요일수',
  '수정횟수',
];

/**
 * Excel Serial Date 또는 문자열 날짜를 Date 객체로 변환
 */
export function parseDateValue(value: any): { dateObj: Date | null; formatted: string | null } {
  if (value === null || value === undefined || value === '') {
    return { dateObj: null, formatted: null };
  }

  let date: Date | null = null;

  if (value instanceof Date && !isNaN(value.getTime())) {
    date = value;
  } else if (typeof value === 'number') {
    // Excel Serial Date conversion
    // 25569 is offset for 1970-01-01 in Excel serial days (accounting for 1900 leap year bug)
    const utcDays = Math.floor(value - 25569);
    const utcValue = utcDays * 86400;
    const dateInfo = new Date(utcValue * 1000);
    if (!isNaN(dateInfo.getTime())) {
      date = dateInfo;
    }
  } else if (typeof value === 'string') {
    const cleanStr = value.trim().replace(/[\.\/]/g, '-');
    const parsed = new Date(cleanStr);
    if (!isNaN(parsed.getTime())) {
      date = parsed;
    } else {
      // Try matching yyyy-MM-dd
      const match = cleanStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (match) {
        date = new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
      }
    }
  }

  if (!date || isNaN(date.getTime())) {
    return { dateObj: null, formatted: null };
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return {
    dateObj: date,
    formatted: `${year}-${month}-${day}`,
  };
}

/**
 * Raw JSON 행 배열을 RFIItem 배열로 변환 및 검증
 */
export function parseRawRows(rawRows: Record<string, any>[]): { items: RFIItem[]; missingColumns: string[] } {
  if (!rawRows || rawRows.length === 0) {
    return { items: [], missingColumns: REQUIRED_COLUMNS };
  }

  // Column verification
  const firstRow = rawRows[0];
  const sampleRowKeys = Object.keys(firstRow).map((k) => k.trim());
  const missingColumns = REQUIRED_COLUMNS.filter((col) => !sampleRowKeys.includes(col));

  if (missingColumns.length > 0) {
    return { items: [], missingColumns };
  }

  // Map keys with trimmed matching
  const keyMap: Record<string, string> = {};
  Object.keys(firstRow).forEach((key) => {
    keyMap[key.trim()] = key;
  });

  const items: RFIItem[] = rawRows.map((row, index) => {
    const getValue = (colName: string) => {
      const actualKey = keyMap[colName] || colName;
      return row[actualKey];
    };

    const idVal = getValue('질의ID');
    const id = idVal ? String(idVal).trim() : `RFI-${index + 1}`;

    const receiptDateData = parseDateValue(getValue('접수일'));
    const dueDateData = parseDateValue(getValue('회신기한'));

    const customerCode = getValue('고객코드') ? String(getValue('고객코드')).trim() : '미입력';
    const country = getValue('국가') ? String(getValue('국가')).trim() : '미입력';
    const targetSystem = getValue('대상체계') ? String(getValue('대상체계')).trim() : '미입력';
    const queryType = getValue('질의유형') ? String(getValue('질의유형')).trim() : '미입력';
    const department = getValue('담당부서') ? String(getValue('담당부서')).trim() : '미입력';
    const status = getValue('처리상태') ? String(getValue('처리상태')).trim() : '미입력';
    const elReview = getValue('EL검토여부') ? String(getValue('EL검토여부')).trim() : '미입력';
    const securityGrade = getValue('보안등급') ? String(getValue('보안등급')).trim() : '미입력';

    const rawDays = Number(getValue('소요일수'));
    const daysTaken = isNaN(rawDays) ? 0 : Math.max(0, rawDays);

    const rawRev = Number(getValue('수정횟수'));
    const revisionCount = isNaN(rawRev) ? 0 : Math.max(0, rawRev);

    return {
      id,
      receiptDate: receiptDateData.formatted,
      receiptDateObj: receiptDateData.dateObj,
      dueDate: dueDateData.formatted,
      dueDateObj: dueDateData.dateObj,
      customerCode,
      country,
      targetSystem,
      queryType,
      department,
      status,
      elReview,
      securityGrade,
      daysTaken,
      revisionCount,
    };
  });

  return { items, missingColumns: [] };
}

/**
 * Excel 파일 ArrayBuffer 또는 File을 RFIItem 배열로 파싱
 */
export function parseExcelWorkbook(data: ArrayBuffer): { items: RFIItem[]; missingColumns: string[] } {
  const workbook = XLSX.read(data, { type: 'array', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];

  // Convert to JSON
  const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

  return parseRawRows(rawRows);
}

export const DEFAULT_GOOGLE_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1KBNQVpS0NkZretlfh-axX0ckWw-OK7SDfREQcQ9oQ3I/tq?&sheet=RFI데이터&tq=select *';

/**
 * 구글 스프레드시트 URL 또는 tq Query URL로부터 실시간 데이터 패치
 */
export async function fetchGoogleSheetData(urlOrInput?: string): Promise<{
  items: RFIItem[];
  missingColumns: string[];
  docId: string;
  sheetName: string;
}> {
  const input = (urlOrInput || DEFAULT_GOOGLE_SHEET_URL).trim();

  let docId = '1KBNQVpS0NkZretlfh-axX0ckWw-OK7SDfREQcQ9oQ3I';
  let sheetName = 'RFI데이터';
  let tqQuery = 'select *';

  // Extract docId
  const docIdMatch = input.match(/\/d\/([a-zA-Z0-9-_]+)/) || input.match(/^([a-zA-Z0-9-_]{30,})/);
  if (docIdMatch) {
    docId = docIdMatch[1];
  }

  // Extract sheetName and tq parameter from URL
  try {
    const fullUrl = input.startsWith('http')
      ? input
      : `https://docs.google.com/spreadsheets/d/${input}`;
    const urlObj = new URL(fullUrl);
    const sParam = urlObj.searchParams.get('sheet');
    if (sParam) {
      sheetName = decodeURIComponent(sParam);
    }
    const tParam = urlObj.searchParams.get('tq');
    if (tParam) {
      tqQuery = decodeURIComponent(tParam);
    }
  } catch (e) {
    // Ignore URL parse error
  }

  let lastError: Error | null = null;

  // Method 1: Google Visualization Query API (JSON setResponse)
  try {
    const jsonUrl = `https://docs.google.com/spreadsheets/d/${docId}/tq?sheet=${encodeURIComponent(
      sheetName
    )}&tq=${encodeURIComponent(tqQuery)}`;
    const res = await fetch(jsonUrl);
    if (res.ok) {
      const text = await res.text();
      const jsonMatch = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?/);
      if (jsonMatch && jsonMatch[1]) {
        const json = JSON.parse(jsonMatch[1]);
        if (json.status === 'ok' && json.table) {
          const cols = json.table.cols || [];
          const rows = json.table.rows || [];

          const rawRows = rows.map((row: any) => {
            const rowObj: Record<string, any> = {};
            (row.c || []).forEach((cell: any, idx: number) => {
              const colLabel = cols[idx]?.label || cols[idx]?.id || `col_${idx}`;
              let val = cell ? (cell.f !== undefined ? cell.f : cell.v) : '';
              if (typeof val === 'string' && val.startsWith('Date(')) {
                const dateParts = val.match(/\d+/g);
                if (dateParts && dateParts.length >= 3) {
                  const y = dateParts[0];
                  const m = String(Number(dateParts[1]) + 1).padStart(2, '0');
                  const d = String(dateParts[2]).padStart(2, '0');
                  val = `${y}-${m}-${d}`;
                }
              }
              rowObj[colLabel.trim()] = val;
            });
            return rowObj;
          });

          if (rawRows.length > 0) {
            const parsed = parseRawRows(rawRows);
            return { ...parsed, docId, sheetName };
          }
        } else if (json.status === 'error') {
          const errMsg = json.errors?.[0]?.detailed_message || json.errors?.[0]?.message || '구글 시트 쿼리 오류';
          throw new Error(errMsg);
        }
      }
    }
  } catch (err: any) {
    console.warn('Google Sheets tq JSON fetch failed:', err);
    lastError = err;
  }

  // Method 2: gviz/tq CSV format
  try {
    const csvUrl = `https://docs.google.com/spreadsheets/d/${docId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
      sheetName
    )}&tq=${encodeURIComponent(tqQuery)}`;
    const res = await fetch(csvUrl);
    if (res.ok) {
      const csvText = await res.text();
      if (!csvText.trim().startsWith('<') && !csvText.includes('<!DOCTYPE html>')) {
        const workbook = XLSX.read(csvText, { type: 'string', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

        if (rawRows && rawRows.length > 0) {
          const parsed = parseRawRows(rawRows);
          return { ...parsed, docId, sheetName };
        }
      }
    }
  } catch (err: any) {
    console.warn('Google Sheets gviz CSV fetch failed:', err);
    lastError = err;
  }

  // Method 3: Direct export fallback
  try {
    const exportUrl = `https://docs.google.com/spreadsheets/d/${docId}/export?format=csv`;
    const res = await fetch(exportUrl);
    if (res.ok) {
      const csvText = await res.text();
      if (!csvText.trim().startsWith('<') && !csvText.includes('<!DOCTYPE html>')) {
        const workbook = XLSX.read(csvText, { type: 'string', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

        if (rawRows && rawRows.length > 0) {
          const parsed = parseRawRows(rawRows);
          return { ...parsed, docId, sheetName };
        }
      }
    }
  } catch (err: any) {
    console.warn('Google Sheets export CSV fetch failed:', err);
    lastError = err;
  }

  throw lastError || new Error('구글 스프레드시트 데이터를 불러올 수 없습니다. 권한이 "링크가 있는 모든 사용자 읽기 가능"으로 설정되어 있는지 확인해주세요.');
}

/**
 * 풍부하고 현실적인 해외사업 RFI 샘플 데이터 생성
 */
export function generateSampleRFIData(): RFIItem[] {
  const countries = ['미국', '인도네시아', '폴란드', '사우디아라비아', '아랍에미리트', '필리핀', '호주', '캐나다', '말레이시아', '영국'];
  const systems = ['지상무기', '항공체계', '함정체계', '유도무기', 'C4I체계', '무인체계', '군수지원'];
  const queryTypes = ['기술스펙', '납기/일정', '보안/EL', '단가/비용', '품질/검사', '인증/규격', '운용유지'];
  const departments = ['해외기술지원팀', '시스템공학팀', '보안검토팀', '품질보증팀', '사업관리팀', '소프트웨어팀'];
  const statuses = ['회신완료', '회신완료', '회신완료', '진행중', '진행중', '접수대기', '지연'];
  const elReviews = ['비대상', '비대상', '대상', '검토중', '완료'];
  const securityGrades = ['일반', '일반', '대외비', '대외비', 'II급비밀', 'III급비밀'];

  const sampleData: RFIItem[] = [];
  const baseDate = new Date(); // Current date as baseline

  for (let i = 1; i <= 38; i++) {
    const country = countries[i % countries.length];
    const targetSystem = systems[(i * 3) % systems.length];
    const queryType = queryTypes[(i * 2) % queryTypes.length];
    const department = departments[(i * 5) % departments.length];
    const status = statuses[i % statuses.length];
    const elReview = elReviews[(i * 4) % elReviews.length];
    const securityGrade = securityGrades[i % securityGrades.length];

    // Days offset from baseline
    const receiptDaysAgo = 35 - Math.floor(i * 0.8);
    const receiptDateObj = new Date(baseDate.getTime() - receiptDaysAgo * 86400000);
    
    // Due date (5 ~ 15 days after receipt date)
    const dueDaysAfter = 5 + (i % 10);
    const dueDateObj = new Date(receiptDateObj.getTime() + dueDaysAfter * 86400000);

    const fmt = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const daysTaken = status === '회신완료' ? Math.floor(3 + (i % 7)) : Math.floor((baseDate.getTime() - receiptDateObj.getTime()) / 86400000);

    sampleData.push({
      id: `RFI-2026-${String(i).padStart(3, '0')}`,
      receiptDate: fmt(receiptDateObj),
      receiptDateObj,
      dueDate: fmt(dueDateObj),
      dueDateObj,
      customerCode: `CUST-${country.substring(0, 2).toUpperCase()}-${String(100 + (i % 9))}`,
      country,
      targetSystem,
      queryType,
      department,
      status,
      elReview,
      securityGrade,
      daysTaken: Math.max(1, daysTaken),
      revisionCount: i % 3,
    });
  }

  return sampleData;
}

/**
 * 엑셀 템플릿 파일 (.xlsx) 다운로드 기능
 */
export function exportSampleExcelFile(items?: RFIItem[]) {
  const dataToExport = items && items.length > 0 ? items : generateSampleRFIData();

  const excelRows = dataToExport.map((item) => ({
    '질의ID': item.id,
    '접수일': item.receiptDate || '',
    '회신기한': item.dueDate || '',
    '고객코드': item.customerCode,
    '국가': item.country,
    '대상체계': item.targetSystem,
    '질의유형': item.queryType,
    '담당부서': item.department,
    '처리상태': item.status,
    'EL검토여부': item.elReview,
    '보안등급': item.securityGrade,
    '소요일수': item.daysTaken,
    '수정횟수': item.revisionCount,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'RFI대응현황');

  XLSX.writeFile(workbook, '해외_RFI_대응현황_양식.xlsx');
}
