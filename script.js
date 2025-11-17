// 설문조사 데이터 저장
let surveyData = {
    purchaseTiming: null,
    carModels: [],
    purchaseType: null,
    contactInfo: {}
};

// 현재 단계 관리
let currentStep = 1;
const totalSteps = 4;

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', function() {
    updateStepIndicator(1);
    initializeStep1();
    initializeStep2();
    initializeStep3();
    initializeStep4();
});

// 단계 인디케이터 업데이트
function updateStepIndicator(step) {
    const stepItems = document.querySelectorAll('.step-item');
    const connectors = document.querySelectorAll('.step-connector');
    
    stepItems.forEach((item, index) => {
        const stepNumber = index + 1;
        item.classList.remove('active', 'completed');
        
        if (stepNumber < step) {
            // 완료된 단계
            item.classList.add('completed');
        } else if (stepNumber === step) {
            // 현재 단계
            item.classList.add('active');
        }
    });
    
    connectors.forEach((connector, index) => {
        connector.classList.remove('completed');
        if (index + 1 < step) {
            connector.classList.add('completed');
        }
    });
}

// 1단계: 구매시기 선택
function initializeStep1() {
    const radioInputs = document.querySelectorAll('[data-step="1"] .radio-input');
    const nextButton = document.getElementById('nextButton1');

    radioInputs.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.checked) {
                surveyData.purchaseTiming = this.value;
                nextButton.disabled = false;
                // 메타픽셀 이벤트 추적
                trackMetaPixelEvent('purchase_timing_selected', { value: this.value });
            }
        });
    });

    nextButton.addEventListener('click', function() {
        if (!this.disabled && surveyData.purchaseTiming) {
            goToStep(2);
        }
    });
}

// 2단계: 차종 선택 (복수 선택)
function initializeStep2() {
    const checkboxInputs = document.querySelectorAll('[data-step="2"] .checkbox-input');
    const nextButton = document.getElementById('nextButton2');

    checkboxInputs.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            updateCarModels();
            if (surveyData.carModels.length > 0) {
                nextButton.disabled = false;
            } else {
                nextButton.disabled = true;
            }
            // 메타픽셀 이벤트 추적
            trackMetaPixelEvent('car_model_selected', { 
                models: surveyData.carModels,
                count: surveyData.carModels.length 
            });
        });
    });

    nextButton.addEventListener('click', function() {
        if (!this.disabled && surveyData.carModels.length > 0) {
            goToStep(3);
        }
    });
}

// 차종 선택 업데이트
function updateCarModels() {
    const checkedBoxes = document.querySelectorAll('[data-step="2"] .checkbox-input:checked');
    surveyData.carModels = Array.from(checkedBoxes).map(cb => cb.value);
}

// 3단계: 구매유형 선택
function initializeStep3() {
    const radioInputs = document.querySelectorAll('[data-step="3"] .radio-input');
    const nextButton = document.getElementById('nextButton3');

    radioInputs.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.checked) {
                surveyData.purchaseType = this.value;
                nextButton.disabled = false;
                // 메타픽셀 이벤트 추적
                trackMetaPixelEvent('purchase_type_selected', { value: this.value });
            }
        });
    });

    nextButton.addEventListener('click', function() {
        if (!this.disabled && surveyData.purchaseType) {
            goToStep(4);
        }
    });
}

// 4단계: 연락처 정보 입력
function initializeStep4() {
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 폼 데이터 수집
        surveyData.contactInfo = {
            fullname: document.getElementById('fullname').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            city: document.getElementById('city').value.trim(),
            companyname: document.getElementById('companyname').value.trim()
        };

        // 유효성 검사
        if (!surveyData.contactInfo.fullname || !surveyData.contactInfo.phone || !surveyData.contactInfo.city) {
            alert('필수 항목을 모두 입력해주세요.');
            return;
        }

        // 메타픽셀 이벤트 추적 - 문의 완료
        trackMetaPixelEvent('contact_form_submitted', {
            purchaseTiming: surveyData.purchaseTiming,
            carModels: surveyData.carModels,
            purchaseType: surveyData.purchaseType,
            contactInfo: surveyData.contactInfo
        });

        // 여기서 실제 서버로 데이터 전송
        submitSurveyData();
    });
}

// 단계 전환 함수
function goToStep(step) {
    // 현재 단계 숨기기
    const currentStepContainer = document.querySelector(`[data-step="${currentStep}"]`);
    if (currentStepContainer) {
        currentStepContainer.style.display = 'none';
    }

    // 다음 단계 보이기
    currentStep = step;
    const nextStepContainer = document.querySelector(`[data-step="${currentStep}"]`);
    if (nextStepContainer) {
        nextStepContainer.style.display = 'block';
        // 단계 인디케이터 업데이트
        updateStepIndicator(currentStep);
        // 스크롤을 맨 위로
        window.scrollTo(0, 0);
    }
}

// 구매시기 한글 변환
function getPurchaseTimingLabel(value) {
    const labels = {
        'immediate': '조건맞을 시 즉시출고',
        '1month': '1개월 이내',
        '3months': '3개월 이내',
        '6months': '6개월 이내',
        'undecided': '미정'
    };
    return labels[value] || value;
}

// 차종 한글 변환
function getCarModelLabel(value) {
    const labels = {
        'sportage': '스포티지',
        'sorento': '쏘렌토',
        'santafe': '싼타페',
        'carnival': '카니발',
        'gv80': 'GV80',
        'avante': '아반떼',
        'grandeur': '그랜저',
        'ev6': 'EV6',
        'morning': '모닝',
        'spark': '스파크'
    };
    return labels[value] || value;
}

// 구매유형 한글 변환
function getPurchaseTypeLabel(value) {
    const labels = {
        'long-term-rent': '장기렌트',
        'lease': '리스',
        'consultation': '상담 후 결정'
    };
    return labels[value] || value;
}

// 설문조사 데이터 제출
function submitSurveyData() {
    const submitButton = document.getElementById('submitButton');
    const originalText = submitButton.textContent;
    
    // 버튼 비활성화 및 로딩 표시
    submitButton.disabled = true;
    submitButton.textContent = '전송 중...';

    // 구글 시트에 저장할 데이터 포맷팅
    const sheetData = {
        timestamp: new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
        purchaseTiming: getPurchaseTimingLabel(surveyData.purchaseTiming),
        carModels: surveyData.carModels.map(model => getCarModelLabel(model)).join(', '),
        purchaseType: getPurchaseTypeLabel(surveyData.purchaseType),
        fullname: surveyData.contactInfo.fullname,
        phone: surveyData.contactInfo.phone,
        city: surveyData.contactInfo.city,
        companyname: surveyData.contactInfo.companyname || ''
    };

    // 구글 시트로 데이터 전송
    if (GOOGLE_SHEET_WEB_APP_URL && GOOGLE_SHEET_WEB_APP_URL !== 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        fetch(GOOGLE_SHEET_WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(sheetData)
        })
        .then(() => {
            // no-cors 모드에서는 응답을 받을 수 없지만, 전송은 성공
            alert('문의가 접수되었습니다. 감사합니다!');
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        })
        .catch(error => {
            console.error('Error:', error);
            alert('오류가 발생했습니다. 다시 시도해주세요.');
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        });
    } else {
        // 설정이 안 되어 있을 경우
        console.log('구글 시트 데이터:', sheetData);
        alert('구글 시트 URL이 설정되지 않았습니다. config.js 파일을 확인해주세요.');
        submitButton.textContent = originalText;
        submitButton.disabled = false;
    }
}

// 메타픽셀 이벤트 추적 함수
function trackMetaPixelEvent(eventName, eventData) {
    // 메타픽셀 코드가 추가되면 여기에 구현
    // 예시:
    // if (typeof fbq !== 'undefined') {
    //     fbq('track', eventName, eventData);
    // }
    console.log('Meta Pixel Event:', eventName, eventData);
}
