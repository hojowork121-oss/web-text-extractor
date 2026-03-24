chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

  if (request.action === "extractCleanText") {
    let text = document.body.innerText || "";

    // 行単位で安全に除去
    text = text
      .split("\n")
      .filter(line => !/^(広告|Sponsored|PR|関連記事|おすすめ)$/i.test(line.trim()))
      .join("\n");

    // URL除去
    text = text.replace(/https?:\/\/\S+/g, "");

    // 改行整理
    text = text.replace(/\n{4,}/g, "\n\n\n");

    sendResponse({ text: text.trim() });
  }

  if (request.action === "extractStructuredCSV") {
    let rows = [["種類", "内容"]];

    // 見出し取得
    document.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((el, i) => {
      const txt = el.innerText.trim().replace(/"/g, '""');
      if (txt) rows.push([`見出し${i + 1}`, txt]);
    });

    // 本文抽出（精度改善）
    const seen = new Set();

    document.querySelectorAll('article p, main p, section p').forEach(el => {
      let t = el.innerText.trim();

      if (t.length > 50) {
        const key = t.substring(0, 100);

        if (!seen.has(key)) {
          seen.add(key);
          rows.push(["本文", t.replace(/"/g, '""')]);
        }
      }
    });

    const csv = rows.map(row =>
      row.map(field => `"${field}"`).join(',')
    ).join('\n');

    sendResponse({ csv });
  }

  return true; // 非同期対応
});