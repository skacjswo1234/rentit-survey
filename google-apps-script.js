/**
 * Google Apps Script 코드
 * 
 * 사용 방법:
 * 1. Google Drive에서 새 Google Sheets 파일 생성
 * 2. 확장 프로그램 > Apps Script 클릭
 * 3. 아래 코드를 복사하여 붙여넣기
 * 4. doPost 함수 저장
 * 5. 배포 > 새 배포 > 유형 선택: 웹 앱
 * 6. 다음 사용자로 실행: 나
 * 7. 액세스 권한: 모든 사용자
 * 8. 배포 버튼 클릭
 * 9. 생성된 웹 앱 URL을 config.js의 GOOGLE_SHEET_WEB_APP_URL에 입력
 */

function doPost(e) {
  try {
    // 요청 데이터 파싱
    const data = JSON.parse(e.postData.contents);
    
    // 스프레드시트 열기 (제공된 구글 시트 ID 사용)
    const SPREADSHEET_ID = '16bxaoK3Q8Y81CrvcXuLneleFV2x0l9pWq8r0qD2kwQI';
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getActiveSheet();
    
    // 헤더가 없으면 추가
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        '제출일시',
        '구매시기',
        '문의차종',
        '구매유형',
        '성함/상호명',
        '연락처',
        '지역',
        '회사명'
      ]);
    }
    
    // 데이터 추가
    sheet.appendRow([
      data.timestamp,
      data.purchaseTiming,
      data.carModels,
      data.purchaseType,
      data.fullname,
      data.phone,
      data.city,
      data.companyname
    ]);
    
    // 성공 응답 반환
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: '데이터가 성공적으로 저장되었습니다.'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // 에러 응답 반환
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// 테스트 함수 (선택사항)
function testDoPost() {
  const testData = {
    timestamp: new Date().toLocaleString('ko-KR'),
    purchaseTiming: '조건맞을 시 즉시출고',
    carModels: '스포티지, 쏘렌토',
    purchaseType: '장기렌트',
    fullname: '테스트 사용자',
    phone: '010-1234-5678',
    city: '서울',
    companyname: '테스트 회사'
  };
  
  const mockEvent = {
    postData: {
      contents: JSON.stringify(testData)
    }
  };
  
  const result = doPost(mockEvent);
  Logger.log(result.getContent());
}

