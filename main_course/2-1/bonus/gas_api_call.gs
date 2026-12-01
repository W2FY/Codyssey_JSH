/**
 * 보너스 4 초안: 생성 도구 API를 Google Apps Script에서 호출하고 응답을 기록한다.
 *
 * 사용법
 * 1. script.google.com 에서 새 프로젝트를 만들고 이 코드를 붙여 넣는다.
 * 2. 프로젝트 설정 > 스크립트 속성에 API_KEY 를 추가한다. (키를 코드나 제출물에 적지 않는다)
 * 3. CONFIG 의 endpoint / buildBody 를 고른 도구의 공식 문서에 맞게 바꾼다.
 * 4. callGenerationApi 를 실행하고, 실행 로그의 요청·응답을 스토리보드 문서 보너스 4 칸에 옮겨 적는다.
 *
 * 작업 큐를 쓰는 도구(영상 생성 등)는 한 번 실행으로 결과가 오지 않을 수 있다.
 * 그 경우 요청을 보낸 기록과 받은 응답(작업 ID 등)만 적어도 충족한다.
 */

const CONFIG = {
  // TODO: 공식 문서에서 확인한 엔드포인트로 교체
  endpoint: 'https://api.example.com/v1/generate',
  // TODO: 도구가 요구하는 인증 헤더 형식으로 교체 (예: 'Authorization': 'Bearer ' + key)
  buildHeaders: (key) => ({ Authorization: 'Bearer ' + key }),
  // TODO: 스토리보드에 기록한 프롬프트를 그대로 사용
  buildBody: () => ({
    prompt: 'TODO: 스토리보드 씬 프롬프트 원문',
  }),
};

function callGenerationApi() {
  const key = PropertiesService.getScriptProperties().getProperty('API_KEY');
  if (!key) {
    Logger.log('API_KEY 스크립트 속성이 없습니다. 키를 발급하지 못했다면 그 사실을 문서에 적습니다.');
    return;
  }

  const body = CONFIG.buildBody();
  const sentAt = new Date().toISOString();

  const response = UrlFetchApp.fetch(CONFIG.endpoint, {
    method: 'post',
    contentType: 'application/json',
    headers: CONFIG.buildHeaders(key),
    payload: JSON.stringify(body),
    muteHttpExceptions: true, // 오류 응답도 기록하기 위해 예외로 끊지 않음
  });

  Logger.log('[요청] %s POST %s', sentAt, CONFIG.endpoint);
  Logger.log('[요청 본문] %s', JSON.stringify(body));
  Logger.log('[응답 코드] %s', response.getResponseCode());
  Logger.log('[응답 본문] %s', response.getContentText().slice(0, 2000));
}
