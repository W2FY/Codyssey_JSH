// 보너스 3 - 2판: 1판 + 마감일 가까운 순 정렬, 읽는 시트를 n8n 파일로 변경
// 읽기 전용. 시트에 아무것도 쓰지 않는다.
const SHEET_ID = '12CqxeBHtIDAyK2GgevYYRjSSdB5KFVOUVM-j6MNbokM'; // 채용공고 자동 정리_n8n
const COLS = ['회사', '공고 제목', '근무지', '마감일', '관련도 점수', '공고 링크'];

function doGet() {
  const values = SpreadsheetApp.openById(SHEET_ID).getSheetByName('공고').getDataRange().getDisplayValues();
  const header = values[0];
  const idx = COLS.map(c => header.indexOf(c));
  const rows = values.slice(1)
    .filter(r => Number(r[header.indexOf('관련도 점수')]) >= 4)
    .map(r => idx.map(i => r[i]))
    .sort((a, b) => a[3].localeCompare(b[3])); // 마감일(YYYY-MM-DD) 오름차순
  return HtmlService.createHtmlOutput(render(rows, '2판, 마감 임박순'))
    .setTitle('관심 공고 목록');
}

function render(rows, version) {
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const body = rows.map(r => '<tr>' + r.map((v, i) =>
    i === COLS.length - 1 ? `<td><a href="${esc(v)}" target="_blank">열기</a></td>` : `<td>${esc(v)}</td>`
  ).join('') + '</tr>').join('');
  return `<style>body{font-family:sans-serif;margin:16px}table{border-collapse:collapse;width:100%}
    th,td{border:1px solid #ccc;padding:6px;font-size:14px}th{background:#f2f2f2}</style>
    <h2>관심 공고 목록 (${version}, ${rows.length}건)</h2>
    <table><tr>${COLS.map(c => `<th>${c}</th>`).join('')}</tr>${body}</table>`;
}
