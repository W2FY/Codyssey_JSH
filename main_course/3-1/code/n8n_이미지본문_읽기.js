// n8n Code 노드 (Mode: Run Once for Each Item)
// 대상 한계: 링커리어 공고 본문이 이미지로만 되어 있어 글만 읽는 AI 단계가 내용을 판단하지 못함
// 하는 일: 공고 상세 페이지에서 본문 HTML만 꺼내 이미지 주소를 찾고, 첫 번째 이미지를 내려받아
//          다음 노드(Google Gemini "Analyze image")가 읽을 수 있는 바이너리(image)로 넘긴다.
// 입력: 공고 링크가 들어 있는 항목 ($json.url 또는 $json['공고 링크'])
// 출력: 기존 값 + imageUrls, imageCount, textLength, binary.image

const url = $json.url || $json['공고 링크'];
if (!url) {
  return { json: { ...$json, imageUrls: [], imageCount: 0, textLength: 0, note: '공고 링크 없음' } };
}

const html = await this.helpers.httpRequest({ url, method: 'GET', json: false });

// 상세 페이지에는 다른 사람의 합격 자소서 등 개인정보도 있으므로 본문(ActivityText)만 꺼낸다
const m = html.match(/"__typename":"ActivityText","id":"\d+","text":"((?:[^"\\]|\\.)*)"/);
if (!m) {
  return { json: { ...$json, imageUrls: [], imageCount: 0, textLength: 0, note: '본문을 찾지 못함' } };
}
const bodyHtml = JSON.parse('"' + m[1] + '"');

const imageUrls = [...bodyHtml.matchAll(/<img[^>]+src="([^"]+)"/g)].map((x) => x[1]);
const text = bodyHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const result = {
  json: { ...$json, imageUrls, imageCount: imageUrls.length, textLength: text.length },
};

if (imageUrls.length > 0) {
  const buf = await this.helpers.httpRequest({ url: imageUrls[0], method: 'GET', encoding: 'arraybuffer', json: false });
  result.binary = { image: await this.helpers.prepareBinaryData(Buffer.from(buf), 'posting_image') };
}

return result;
