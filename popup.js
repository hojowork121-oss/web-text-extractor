document.getElementById('extractTxt').addEventListener('click', async () => {
  handleExtraction("extractCleanText", "text", ".txt");
});

document.getElementById('extractCsv').addEventListener('click', async () => {
  handleExtraction("extractStructuredCSV", "csv", ".csv");
});

async function handleExtraction(action, key, extension) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.id) {
    alert("アクティブタブが取得できません");
    return;
  }

  const safeTitle = tab.title
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 40);

  chrome.tabs.sendMessage(tab.id, { action }, (response) => {
    if (chrome.runtime.lastError) {
      alert("このページでは実行できません（Chrome内部ページなど）");
      return;
    }

    if (!response || !response[key]) {
      alert("データ取得に失敗しました");
      return;
    }

    downloadWithBOM(response[key], `${safeTitle}_${key}_`, extension);
  });
}

// ダウンロード処理
function downloadWithBOM(text, prefix, extension) {
  const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
  const encoder = new TextEncoder();
  const utf8Array = encoder.encode(text);

  const combined = new Uint8Array(bom.length + utf8Array.length);
  combined.set(bom, 0);
  combined.set(utf8Array, bom.length);

  const blob = new Blob([combined], {
    type: extension === '.csv'
      ? 'text/csv;charset=utf-8'
      : 'text/plain;charset=utf-8'
  });

  const url = URL.createObjectURL(blob);

  chrome.downloads.download({
    url: url,
    filename: prefix + new Date().toISOString().slice(0, 10) + extension,
    saveAs: true
  });
}