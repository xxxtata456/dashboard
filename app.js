/* ====== 設定區 ====== */
const CLIENT_ID = "171109654782-ngcl41juffgr1nrc4csjfk8n050bt11g.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/drive.readonly";
const SHEET_NAME_HINT = "訂單追蹤表"; // 優先找這個分頁名稱

/* 客戶清單：之後要加新客戶，只要在這裡加一行 { label, query } 即可
   label：畫面上顯示的名稱／query：用來搜尋 Google Drive 檔案名稱的關鍵字（建議用中文客戶名，較不易撞名） */
const CUSTOMERS = [
  { label: '📊 全部客戶總覽', brandCn: '全部客戶總覽', brandVn: '所有客戶彙整 · 業績總覽', isAggregate: true },
  { label: '得力 DELICACY', brandCn: '得力 DELICACY', brandVn: 'ĐƠN HÀNG DELICACY · 訂單儀表板', query: 'DELICACY',
    codeAliases: {
      // HT-26 bs：代碼常常少打一個4，打成 A271B，正確代碼是 A2714B，兩個其實是同一個產品
      'A271B': 'A2714B'
    }
  },
  { label: '巧良 CHEAU LIANG', brandCn: '巧良 CHEAU LIANG', brandVn: 'ĐƠN HÀNG CHEAU LIANG · 訂單儀表板', query: 'CHEAU LIANG' },
  { label: '強盛 CHYANG SHENG', brandCn: '強盛 CHYANG SHENG', brandVn: 'ĐƠN HÀNG CHYANG SHENG · 訂單儀表板', query: 'CHYANG SHENG' },
  { label: '晶苑 CRYSTAL ELEGANCER', brandCn: '晶苑 CRYSTAL ELEGANCER', brandVn: 'ĐƠN HÀNG CRYSTAL ELEGANCER · 訂單儀表板', query: 'CRYSTAL ELEGANCER',
    // 代碼更新對照表：客戶端改了代碼／品名，但其實是同一個產品，這裡手動登記「舊代碼 → 新代碼」
    // 之後發現新的改名案例，直接在這裡加一行 '舊代碼': '新代碼' 就好，不用改任何其他邏輯
    codeAliases: {
      // HT-232 → HT-232H（品名也一起變了，但代碼比對只需要代碼本身）
      '33B1135': '9A00-ADL3037',
      '9A00-CDP1135': '9A00-ADL3037',
      // KROMALON YELLOW／RED／BLUE PQS-N：各自都換過兩次代碼，統一併到目前使用的代碼
      '9A00-DRD1000': '9A00-DRL513A', // YELLOW
      '9A00-DRD3000': '9A00-DRL533A', // RED
      '9A00DRD3000': '9A00-DRL533A',  // RED（其中一筆代碼打字漏了槓）
      '9A00-DRD5000': '9A00-DRL553A'  // BLUE
    }
  },
  { label: '德昂 DEON VN', brandCn: '德昂 DEON VN', brandVn: 'ĐƠN HÀNG DEON VN · 訂單儀表板', query: 'DEON VN' },
  { label: '德皇 ĐỨC HOÀNG', brandCn: '德皇 ĐỨC HOÀNG', brandVn: 'ĐƠN HÀNG ĐỨC HOÀNG · 訂單儀表板', query: 'ĐỨC HOÀNG', inactive: true },
  { label: '儒鴻 ECLAT', brandCn: '儒鴻 ECLAT', brandVn: 'ĐƠN HÀNG ECLAT · 訂單儀表板', query: 'ECLAT' },
  { label: '巨竹 HUGE BAMBOO', brandCn: '巨竹 HUGE BAMBOO', brandVn: 'ĐƠN HÀNG HUGE BAMBOO · 訂單儀表板', query: 'HUGE BAMBOO' },
  { label: '金成興 KIM THÀNH HƯNG', brandCn: '金成興 KIM THÀNH HƯNG', brandVn: 'ĐƠN HÀNG KIM THÀNH HƯNG · 訂單儀表板', query: 'KIM THÀNH HƯNG' },
  { label: '蘭陳 LAN TRẦN', brandCn: '蘭陳 LAN TRẦN', brandVn: 'ĐƠN HÀNG LAN TRẦN · 訂單儀表板', query: 'LAN TRẦN' },
  { label: 'NEEU', brandCn: 'NEEU', brandVn: 'ĐƠN HÀNG NEEU · 訂單儀表板', query: 'NEEU' },
  { label: '歐昇 ALL SEVEN', brandCn: '歐昇 ALL SEVEN', brandVn: 'ĐƠN HÀNG ALL SEVEN · 訂單儀表板', query: 'ALL SEVEN' },
  { label: '綠平福 BÌNH PHƯỚC XANH', brandCn: '綠平福 BÌNH PHƯỚC XANH', brandVn: 'ĐƠN HÀNG BÌNH PHƯỚC XANH · 訂單儀表板', query: 'BÌNH PHƯỚC XANH', inactive: true },
  { label: '展越 CHAIN YARN', brandCn: '展越 CHAIN YARN', brandVn: 'ĐƠN HÀNG CHAIN YARN · 訂單儀表板', query: 'CHAIN YARN' },
  { label: '百和 PAI HO', brandCn: '百和 PAI HO', brandVn: 'ĐƠN HÀNG PAI HO · 訂單儀表板', query: '百和' },
  { label: '百宏 PAI HONG', brandCn: '百宏 PAI HONG', brandVn: 'ĐƠN HÀNG PAI HONG · 訂單儀表板', query: '百宏）', altQueries: ['百宏'],
    // 嚴格區分「百宏」和「百宏成衣」是兩家客戶：百宏的檔名不能含「成衣」，百宏成衣的檔名一定要含「成衣」
    exclude: ['成衣'],
    // 「HT-RC bs/THIOUREA DIOXIDE」跟「THIOUREA DIOXIDE」是同一個產品，只是品名寫法不同（多了簡稱前綴），
    // 品名含有這個關鍵字就視為同一產品（只在百宏這個客戶內生效，不影響其他客戶）
    nameMergeRules: ['THIOUREA DIOXIDE']
  },
  { label: '百宏成衣 PAI HONG-3B', brandCn: '百宏成衣 PAI HONG-3B', brandVn: 'ĐƠN HÀNG PAI HONG-3B · 訂單儀表板', query: '百宏成衣', mustInclude: ['成衣'] },
  { label: '鼎峰 PARAMOUNT', brandCn: '鼎峰 PARAMOUNT', brandVn: 'ĐƠN HÀNG PARAMOUNT · 訂單儀表板', query: 'PARAMOUNT' },
  { label: '日鼎 RADIAN', brandCn: '日鼎 RADIAN', brandVn: 'ĐƠN HÀNG RADIAN · 訂單儀表板', query: 'RADIAN' },
  { label: '順利發 THUẬN LỢI PHÁT', brandCn: '順利發 THUẬN LỢI PHÁT', brandVn: 'ĐƠN HÀNG THUẬN LỢI PHÁT · 訂單儀表板', query: 'THUẬN LỢI PHÁT', inactive: true },
  { label: '冠星 Top Sports', brandCn: '冠星 Top Sports', brandVn: 'ĐƠN HÀNG Top Sports · 訂單儀表板', query: 'Top Sports' },
  { label: '越昆 VIET CÔN', brandCn: '越昆 VIET CÔN', brandVn: 'ĐƠN HÀNG VIET CÔN · 訂單儀表板', query: 'VIET CÔN' },
  { label: '中聚 ZHONG JU', brandCn: '中聚 ZHONG JU', brandVn: 'ĐƠN HÀNG ZHONG JU · 訂單儀表板', query: 'ZHONG JU' },
  { label: '綿春 MEN CHUEN', brandCn: '綿春 MEN CHUEN', brandVn: 'ĐƠN HÀNG MEN CHUEN · 訂單儀表板', query: 'MEN CHUEN' },
  { label: '南方訂單', brandCn: '南方訂單', brandVn: '南方訂單 · 訂單儀表板', query: '南方訂單',
    // 品名合併規則（僅限這個客戶自己的資料）：品名只要含有這些關鍵字，就視為同一產品，
    // 不影響其他客戶——跟全域的 KEYWORD_MERGE_RULES 不同，那個是不分客戶全部一起合併
    // HT-HAS → SODIUM FORMALDEHYDE SULFOXYLATE (HT-HAS)：後來把簡稱換成正式化學名，其實是同一個產品
    nameMergeRules: ['HT-HAS']
  },
  { label: '遠東 POLYTEX', brandCn: '遠東 POLYTEX', brandVn: 'ĐƠN HÀNG POLYTEX · 訂單儀表板', query: 'POLYTEX' },
  { label: '裕源 YU YUANG', brandCn: '裕源 YU YUANG', brandVn: 'ĐƠN HÀNG YU YUANG · 訂單儀表板', query: 'YU YUANG' },
  { label: '振泰 CHEN TAI', brandCn: '振泰 CHEN TAI', brandVn: 'ĐƠN HÀNG CHEN TAI · 訂單儀表板', query: 'CHEN TAI' },
  { label: '大豪 ĐẠI HÀO', brandCn: '大豪 ĐẠI HÀO', brandVn: 'ĐƠN HÀNG ĐẠI HÀO · 訂單儀表板', query: 'ĐẠI HÀO' },
  { label: '揚子 DWS', brandCn: '揚子 DWS', brandVn: 'ĐƠN HÀNG DWS · 訂單儀表板', query: 'DWS', inactive: true },
  { label: '二億-穎辰 E.C.I', brandCn: '二億-穎辰 E.C.I', brandVn: 'ĐƠN HÀNG E.C.I · 訂單儀表板', query: '穎辰' },
  { label: '吉太 GI TAI', brandCn: '吉太 GI TAI', brandVn: 'ĐƠN HÀNG GI TAI · 訂單儀表板', query: 'GI TAI' },
  { label: '韓國 HÀN QUỐC ktd', brandCn: '韓國 HÀN QUỐC ktd', brandVn: 'ĐƠN HÀNG HÀN QUỐC ktd · 訂單儀表板', query: 'HÀN QUỐC', inactive: true },
  { label: '華隆 HUALON', brandCn: '華隆 HUALON', brandVn: 'ĐƠN HÀNG HUALON · 訂單儀表板', query: 'HUALON' },
  { label: '華特 HUATEX', brandCn: '華特 HUATEX', brandVn: 'ĐƠN HÀNG HUATEX · 訂單儀表板', query: 'HUATEX' },
  { label: '興泰 HƯNG THÁI', brandCn: '興泰 HƯNG THÁI', brandVn: 'ĐƠN HÀNG HƯNG THÁI · 訂單儀表板', query: 'HƯNG THÁI' },
  { label: 'UNIWIN', brandCn: 'UNIWIN', brandVn: 'ĐƠN HÀNG I（UNIWIN）· 訂單儀表板', query: 'UNIWIN' },
  { label: '印染 ING', brandCn: '印染 ING', brandVn: 'ĐƠN HÀNG ING · 訂單儀表板', query: 'ING_' },
  { label: '利勤 LI CHENG', brandCn: '利勤 LI CHENG', brandVn: 'ĐƠN HÀNG LI CHENG · 訂單儀表板', query: 'LI CHENG' },
  { label: '二億-興帛 NEWISH TETILE', brandCn: '二億-興帛 NEWISH TETILE', brandVn: 'ĐƠN HÀNG NEWISH TETILE · 訂單儀表板', query: '興帛' },
  { label: '潤耀 RUN YAO', brandCn: '潤耀 RUN YAO', brandVn: 'ĐƠN HÀNG RUN YAO · 訂單儀表板', query: 'RUN YAO' },
  { label: '森美 SAMMY', brandCn: '森美 SAMMY', brandVn: 'ĐƠN HÀNG SAMMY · 訂單儀表板', query: 'SAMMY' },
  { label: '全興 TOÀN HÙNG', brandCn: '全興 TOÀN HÙNG', brandVn: 'ĐƠN HÀNG TOÀN HÙNG · 訂單儀表板', query: 'TOÀN HÙNG' },
  { label: '億鑫 TRILLIONS', brandCn: '億鑫 TRILLIONS', brandVn: 'ĐƠN HÀNG TRILLIONS · 訂單儀表板', query: 'TRILLIONS' },
  { label: '唯鼎 WEI DEAN', brandCn: '唯鼎 WEI DEAN', brandVn: 'ĐƠN HÀNG WEI DEAN · 訂單儀表板', query: 'WEI DEAN' },
  { label: '藝超 YICHAO', brandCn: '藝超 YICHAO', brandVn: 'ĐƠN HÀNG YICHAO · 訂單儀表板', query: 'YICHAO' },
  { label: '友徠 YOULAI', brandCn: '友徠 YOULAI', brandVn: 'ĐƠN HÀNG YOULAI · 訂單儀表板', query: 'YOULAI' },
  { label: '百凱 BAI KAI', brandCn: '百凱 BAI KAI', brandVn: 'ĐƠN HÀNG BAI KAI · 訂單儀表板', query: 'BAI KAI' },
  { label: '大鎧灃 ĐẠI HOÀNG PHONG', brandCn: '大鎧灃 ĐẠI HOÀNG PHONG', brandVn: 'ĐƠN HÀNG ĐẠI HOÀNG PHONG · 訂單儀表板', query: 'ĐẠI HOÀNG PHONG' },
  { label: 'GDI', brandCn: 'GDI', brandVn: 'ĐƠN HÀNG GDI · 訂單儀表板', query: 'GDI ' },
  { label: '華孚 HOA PHÚ', brandCn: '華孚 HOA PHÚ', brandVn: 'ĐƠN HÀNG HOA PHÚ · 訂單儀表板', query: 'HOA PHÚ' },
  { label: '連大興 LIAN TA HSING', brandCn: '連大興 LIAN TA HSING', brandVn: 'ĐƠN HÀNG LIAN TA HSING · 訂單儀表板', query: 'LIAN TA HSING' },
  { label: '和廣 LITEX-HE GUANG', brandCn: '和廣 LITEX-HE GUANG', brandVn: 'ĐƠN HÀNG LITEX-HE GUANG · 訂單儀表板', query: 'LITEX-HE GUANG' },
  { label: '旭榮 NEW WIDE', brandCn: '旭榮 NEW WIDE', brandVn: 'ĐƠN HÀNG NEW WIDE · 訂單儀表板', query: 'NEW WIDE' },
  { label: 'S&S-A', brandCn: 'S&S-A', brandVn: 'ĐƠN HÀNG S&S- A · 訂單儀表板', query: 'S&S- A', inactive: true },
  { label: '聖發 SHENG FA', brandCn: '聖發 SHENG FA', brandVn: 'ĐƠN HÀNG SHENG FA · 訂單儀表板', query: 'SHENG FA' },
  { label: '信泰 SINCETECH', brandCn: '信泰 SINCETECH', brandVn: 'ĐƠN HÀNG SINCETECH · 訂單儀表板', query: 'SINCETECH' },
  { label: '佶聯 CÁT LIÊN', brandCn: '佶聯 CÁT LIÊN', brandVn: 'ĐƠN HÀNG-CÁT LIÊN · 訂單儀表板', query: 'CÁT LIÊN' },
];

let currentCustomer = null; // 登入後不自動讀資料：等使用者從選單選了客戶才開始讀取，縮短開啟時間
let tokenClient;
let accessToken = null;

function showError(msg){
  const box = document.getElementById('errBox');
  box.style.display = 'block';
  box.style.whiteSpace = ''; // 還原成樣式表預設（保留換行）
  box.textContent = msg;
}

/* 資料格式提醒：每一則都可以按「確認，不再提醒」關閉（例如 Excel 表頭有問題、但你沒辦法改原始檔的情況）。
   key 格式：客戶名::提醒內容；提醒內容裡含有具體的表頭文字，所以之後如果又出現「新的」問題，會是新的提醒，照樣會跳出來。
   關閉後只是不再顯示提醒，資料照常處理（自動修正等仍然有效）。 */
const FORMAT_ACK_KEY = 'dashboard_formatAck_v1';
function loadFormatAckSet(){
  try{ const raw = localStorage.getItem(FORMAT_ACK_KEY); return new Set(raw ? JSON.parse(raw) : []); }catch(e){ return new Set(); }
}
function saveFormatAckSet(set){
  try{ localStorage.setItem(FORMAT_ACK_KEY, JSON.stringify(Array.from(set))); }catch(e){ console.warn('無法儲存提醒關閉紀錄', e); }
}
let lastNotice = { errorText: '', items: [] };
let currentWarnItems = [];

function renderNotices(errorText, items){
  lastNotice = { errorText: errorText || '', items: items || [] };
  const ack = loadFormatAckSet();
  const visible = lastNotice.items.filter(it => !ack.has(`${it.label}::${it.text}`));
  currentWarnItems = visible;
  const box = document.getElementById('errBox');
  if(!lastNotice.errorText && visible.length === 0){ box.style.display = 'none'; box.innerHTML = ''; return; }
  box.style.display = 'block';
  box.style.whiteSpace = 'normal';
  let html = '';
  if(lastNotice.errorText) html += `<div style="white-space:pre-wrap;">${escapeHtml(lastNotice.errorText)}</div>`;
  if(visible.length > 0){
    html += `<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; ${lastNotice.errorText ? 'margin-top:14px;' : ''}">` +
      `<div style="font-weight:700;">⚠ 資料提醒</div>` +
      (visible.length > 1 ? `<button class="delist-btn" onclick="ackFormatWarning(-1)">全部確認，不再提醒</button>` : '') +
      `</div>`;
    html += visible.map((it, i) =>
      `<div style="display:grid; grid-template-columns:1fr auto; gap:10px; align-items:center; padding:8px 0; border-bottom:1px dashed var(--line);">` +
        `<div><div>${escapeHtml(it.text)}</div>` + (it.label ? `<div class="w-code">客戶：${escapeHtml(it.label)}</div>` : '') + `</div>` +
        `<button class="delist-btn" onclick="ackFormatWarning(${i})">確認，不再提醒</button>` +
      `</div>`).join('');
  }
  box.innerHTML = html;
}

function ackFormatWarning(idx){
  const set = loadFormatAckSet();
  const targets = idx === -1 ? currentWarnItems.slice() : (currentWarnItems[idx] ? [currentWarnItems[idx]] : []);
  targets.forEach(it => set.add(`${it.label}::${it.text}`));
  saveFormatAckSet(set);
  renderNotices(lastNotice.errorText, lastNotice.items);
}

let currentFormatAckKeys = [];
function restoreFormatAck(idx){
  const k = currentFormatAckKeys[idx];
  if(k === undefined) return;
  const set = loadFormatAckSet();
  set.delete(k);
  saveFormatAckSet(set);
  renderNotices(lastNotice.errorText, lastNotice.items); // 目前畫面上若有同一則提醒，會立刻重新出現；其他的重新讀取資料後才會出現
  renderSettingsPanel();
}

/* 讀取狀態指示：loading=轉圈中／done=已完成（綠點）／error=讀取失敗（紅點） */
function setSyncStatus(state, label){
  const el = document.getElementById('syncStatus');
  if(state === 'loading'){
    el.innerHTML = `<span class="spinner"></span> ${escapeHtml(label || '讀取中…')}`;
  } else if(state === 'error'){
    el.innerHTML = `<span class="dot" style="color:var(--seal);">●</span> ${escapeHtml(label || '讀取失敗')}`;
  } else {
    el.innerHTML = `<span class="dot">●</span> ${escapeHtml(label || '已同步最新資料')}`;
  }
}

/* 客戶排序永久保存：存在瀏覽器 localStorage，重開網頁/裝置不會遺失，直到下次跑總覽才會更新 */
const CUSTOMER_ORDER_KEY = 'dashboard_customerOrder_v1';

function saveCustomerOrder(sortedLabels){
  try{ localStorage.setItem(CUSTOMER_ORDER_KEY, JSON.stringify(sortedLabels)); }catch(e){ console.warn('無法儲存客戶排序', e); }
}

function loadCustomerOrder(){
  try{
    const raw = localStorage.getItem(CUSTOMER_ORDER_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(e){ return null; }
}

/* 已下架產品清單：使用者在「待人工確認是否下架」區塊按下確認後，永久記住不再顯示於產品分析
   key 格式為「客戶名稱::代碼或品名」，因為彙整總覽模式會把不同客戶的產品混在一起分析，要用客戶名稱區分 */
const DELISTED_KEY = 'dashboard_delisted_v1';

function loadDelistedSet(){
  try{
    const raw = localStorage.getItem(DELISTED_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  }catch(e){ return new Set(); }
}

function saveDelistedSet(set){
  try{ localStorage.setItem(DELISTED_KEY, JSON.stringify(Array.from(set))); }catch(e){ console.warn('無法儲存下架清單', e); }
}

// 目前畫面上「待人工確認是否下架」清單的暫存（供按鈕點擊時查找對應項目用）
let currentDormantItems = [];

function confirmDelistItem(idx){
  const p = currentDormantItems[idx];
  if(!p) return;
  const set = loadDelistedSet();
  const key = p.code || p.name;
  const labels = p.customerLabels && p.customerLabels.size > 0 ? Array.from(p.customerLabels) : ['__unknown__'];
  labels.forEach(label => set.add(`${label}::${key}`));
  saveDelistedSet(set);
  rerender(); // 用已讀取的資料重新套用，不需重抓 Drive
}

/* 已確認的自動合併紀錄：在「已自動合併的代碼」區塊按下確認後，永久記住不再提醒
   key 格式為「客戶名稱::舊代碼=>新代碼」，同樣用客戶名稱區分，避免彙整總覽模式互相干擾 */
const MERGE_ACK_KEY = 'dashboard_mergeAck_v1';

function loadMergeAckSet(){
  try{
    const raw = localStorage.getItem(MERGE_ACK_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  }catch(e){ return new Set(); }
}

function saveMergeAckSet(set){
  try{ localStorage.setItem(MERGE_ACK_KEY, JSON.stringify(Array.from(set))); }catch(e){ console.warn('無法儲存合併確認清單', e); }
}

// 目前畫面上「已自動合併的代碼」清單的暫存（供按鈕點擊時查找對應項目用）
let currentMergeLog = [];

function confirmMergeAck(idx){
  const entry = currentMergeLog[idx];
  if(!entry) return;
  const set = loadMergeAckSet();
  const pairKey = `${entry.from.code || entry.from.name}=>${entry.into.code || entry.into.name}`;
  const labels = new Set([
    ...(entry.from.customerLabels || []),
    ...(entry.into.customerLabels || [])
  ]);
  const labelList = labels.size > 0 ? Array.from(labels) : ['__unknown__'];
  labelList.forEach(label => set.add(`${label}::${pairKey}`));
  saveMergeAckSet(set);
  rerender();
}

/* 已確認的單價異常變動：在「單價異常變動」區塊按下確認後，不再提醒——
   key 格式為「客戶名稱::代碼/品名::舊單價=>新單價」，連這次的價格組合都寫進key裡，
   所以之後單價如果「再變一次」（不管是繼續漲還是跌），會是新的 key，照樣會重新跳出來提醒，不會被舊的確認紀錄誤蓋掉 */
const PRICE_ACK_KEY = 'dashboard_priceAck_v1';

function loadPriceAckSet(){
  try{
    const raw = localStorage.getItem(PRICE_ACK_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  }catch(e){ return new Set(); }
}

function savePriceAckSet(set){
  try{ localStorage.setItem(PRICE_ACK_KEY, JSON.stringify(Array.from(set))); }catch(e){ console.warn('無法儲存單價異常確認清單', e); }
}

// 目前畫面上「單價異常變動」清單的暫存（供按鈕點擊時查找對應項目用）
let currentPriceAnomalyItems = [];

/* 單價異常的判斷規則：只抓「單筆離群」或「來回跳動」，單純調價（A價變B價，之後維持B價）不提醒。
   按訂單日期排序後，若某一筆的單價「跟前一筆、後一筆都不同，而且比兩邊都高或都低」，
   偏離最近的那一邊超過這個百分比，就視為異常（例如 100、100、10、100：那個 10 就是異常）。
   最新一筆訂單因為還沒有「後一筆」可以比對，要等下一筆訂單進來才會判斷。 */
const PRICE_SPIKE_THRESHOLD = 15; // %

function priceAckKey(p){
  const s = p.priceSpike;
  return `${p.code || p.name}::spike::${s.prev}|${s.price}|${s.next}|${s.time}`;
}

function confirmPriceAck(idx){
  const p = currentPriceAnomalyItems[idx];
  if(!p) return;
  const set = loadPriceAckSet();
  const pairKey = priceAckKey(p);
  const labels = p.customerLabels && p.customerLabels.size > 0 ? Array.from(p.customerLabels) : ['__unknown__'];
  labels.forEach(label => set.add(`${label}::${pairKey}`));
  savePriceAckSet(set);
  rerender();
}

/* ===== 日期異常人工審核 =====
   「出貨日期比訂單日期早超過 SHIP_BEFORE_ORDER_DAYS 天」→ 一定有一邊打錯。
   - 該出貨欄的表頭日期跟前後欄順序對不上 → 判定為「出貨欄表頭日期打錯」，建議改成該欄訂單日期的中位數
   - 否則 → 判定為「訂單日期打錯」，建議改成該筆訂單最早的出貨日
   使用者確認後，修正值存在瀏覽器，之後每次讀取都會套用，且不再顯示；也可選「維持原樣」（記為 null，同樣不再提醒）。
   key 格式：客戶名::H::出貨欄表頭文字 ／ 客戶名::R::代碼|品名|原訂單日期|訂數量|單價 */
const SHIP_BEFORE_ORDER_DAYS = 14;
const DATE_FIX_KEY = 'dashboard_dateFixes_v1';
function loadDateFixes(){
  try{ const raw = localStorage.getItem(DATE_FIX_KEY); return raw ? JSON.parse(raw) : {}; }catch(e){ return {}; }
}
function saveDateFixes(obj){
  try{ localStorage.setItem(DATE_FIX_KEY, JSON.stringify(obj)); }catch(e){ console.warn('無法儲存日期修正', e); }
}
const hasOwn = (o,k) => Object.prototype.hasOwnProperty.call(o,k);

// 依已確認的修正值，產生「修正後」的出貨／訂單陣列（不改動原始資料，所以隨時可以取消修正）
function applyDateFixes(shipments, orders){
  const fixes = loadDateFixes();
  if(Object.keys(fixes).length === 0) return { shipments, orders };
  const ship2 = shipments.map(s => {
    let o = s;
    const hk = `${s.customerLabel}::H::${s.headerText}`;
    const rk = `${s.customerLabel}::R::${s.rowKey}`;
    const hd = (s.headerText && fixes[hk]) ? parseISO(fixes[hk]) : null;
    if(hd) o = { ...o, dateObj: hd, date: fmtDateShort(hd), monthKey: monthKeyOf(hd) };
    const rd = fixes[rk] ? parseISO(fixes[rk]) : null;
    if(rd) o = { ...o, orderDateObj: rd };
    return o;
  });
  const lastShip = new Map();
  ship2.forEach(s => {
    if(!s.dateObj) return;
    const k = `${s.customerLabel}::${s.rowKey}`;
    if(!lastShip.has(k) || s.dateObj > lastShip.get(k)) lastShip.set(k, s.dateObj);
  });
  const ord2 = orders.map(o => {
    let r = o;
    const rd = fixes[`${o.customerLabel}::R::${o.rowKey}`] ? parseISO(fixes[`${o.customerLabel}::R::${o.rowKey}`]) : null;
    if(rd) r = { ...r, dateObj: rd, date: fmtDateShort(rd), monthKey: monthKeyOf(rd) };
    const l = lastShip.get(`${o.customerLabel}::${o.rowKey}`);
    if(l) r = { ...r, lastShipDateObj: l };
    return r;
  });
  return { shipments: ship2, orders: ord2 };
}

let currentDateReviewItems = [];
function detectDateAnomalies(shipments){
  const fixes = loadDateFixes();
  const byHeader = new Map(), byRow = new Map();
  shipments.forEach(s => {
    if(s.headerText){ const k = `${s.customerLabel}::H::${s.headerText}`; (byHeader.get(k) || byHeader.set(k, []).get(k)).push(s); }
    const k2 = `${s.customerLabel}::R::${s.rowKey}`; (byRow.get(k2) || byRow.set(k2, []).get(k2)).push(s);
  });
  const items = new Map();
  shipments.forEach(s => {
    if(!s.orderDateObj || !s.dateObj) return;
    const gap = Math.round((s.orderDateObj - s.dateObj) / 86400000);
    if(gap <= SHIP_BEFORE_ORDER_DAYS) return;
    if(s.headerText && s.headerConsistent === false){
      const k = `${s.customerLabel}::H::${s.headerText}`;
      if(hasOwn(fixes, k) || items.has(k)) return;
      const grp = byHeader.get(k);
      const ods = grp.map(x => x.orderDateObj).filter(Boolean).sort((a,b) => a-b);
      const med = ods.length ? ods[Math.floor(ods.length/2)] : null;
      const amt = grp.reduce((t,x) => t + x.amount, 0);
      items.set(k, { type:'header', key:k, amount:amt,
        suggested: med ? fmtISO(med) : '',
        title: `${s.customerLabel}｜出貨欄 ${s.colLetter || ''}（表頭「${s.headerText}」）`,
        detail: `表頭日期 ${s.date}，但前後欄的日期順序對不上；該欄 ${grp.length} 筆出貨（合計 ${fmtInt(amt)} đ），其中對應的訂單日期比出貨日晚了 ${gap} 天，疑似表頭日期打錯。` });
    } else {
      const k = `${s.customerLabel}::R::${s.rowKey}`;
      if(hasOwn(fixes, k) || items.has(k)) return;
      const grp = byRow.get(k);
      const first = grp.reduce((m,x) => (x.dateObj && (!m || x.dateObj < m)) ? x.dateObj : m, null);
      const amt = grp.reduce((t,x) => t + x.amount, 0);
      items.set(k, { type:'order', key:k, amount:amt,
        suggested: first ? fmtISO(first) : '',
        title: `${s.customerLabel}｜${s.name || s.code}（${s.code || '無代碼'}）`,
        detail: `${s.src === 'archive' ? '歷史分頁' : '主分頁'}第 ${s.rowNo} 列：訂單日期 ${fmtDateShort(s.orderDateObj)}，但最早出貨日是 ${first ? fmtDateShort(first) : '—'}（出貨比訂單早 ${gap} 天），疑似訂單日期打錯。` });
    }
  });
  return Array.from(items.values()).sort((a,b) => (a.type === b.type ? b.amount - a.amount : (a.type === 'header' ? -1 : 1)));
}

function renderDateReview(shipments){
  const el = document.getElementById('dateReviewBlock');
  const items = detectDateAnomalies(shipments);
  currentDateReviewItems = items;
  if(items.length === 0){ el.innerHTML = ''; return; }
  const inputStyle = 'background:var(--surface-2); color:var(--ink); border:1px solid var(--line); border-radius:4px; padding:4px 6px; font-size:12px; color-scheme:dark;';
  el.innerHTML = `
    <div class="watchlist-block" style="border-color:var(--brass); border-left-color:var(--brass); margin-top:28px;">
      <div class="watchlist-title" style="color:var(--brass);">🛠 日期異常待人工審核（${items.length}）</div>
      ${items.map((it, idx) => `
        <div class="watch-row" style="grid-template-columns:1fr;">
          <div>
            <div class="w-name">${escapeHtml(it.title)}</div>
            <div class="w-code">${escapeHtml(it.detail)}</div>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="w-code">${it.type === 'header' ? '正確的出貨日期' : '正確的訂單日期'}</span>
            <input type="date" id="dateFix_${idx}" value="${escapeHtml(it.suggested)}" style="${inputStyle}">
            <button class="delist-btn" onclick="confirmDateFix(${idx})">確認修正</button>
            <button class="delist-btn" onclick="dismissDateFix(${idx})">維持原樣</button>
          </div>
        </div>`).join('')}
    </div>`;
}

function confirmDateFix(idx){
  const it = currentDateReviewItems[idx];
  if(!it) return;
  const input = document.getElementById('dateFix_' + idx);
  const v = input ? input.value : '';
  if(!parseISO(v)){ alert('請先選擇正確的日期'); return; }
  const fixes = loadDateFixes();
  fixes[it.key] = v;
  saveDateFixes(fixes);
  rerender();
}
function dismissDateFix(idx){
  const it = currentDateReviewItems[idx];
  if(!it) return;
  const fixes = loadDateFixes();
  fixes[it.key] = null; // 確認日期沒錯，維持原樣、不再提醒
  saveDateFixes(fixes);
  rerender();
}
let currentDateFixKeys = [];
function undoDateFix(idx){
  const k = currentDateFixKeys[idx];
  if(k === undefined) return;
  const fixes = loadDateFixes();
  delete fixes[k];
  saveDateFixes(fixes);
  rerender();
  renderSettingsPanel();
}

/* 停止合作客戶：預設值寫在 CUSTOMERS[].inactive，但也可以在「設定管理」面板裡直接勾選切換，
   切換的結果存在這裡（覆寫預設值），不用每次都要改程式碼 */
const INACTIVE_OVERRIDE_KEY = 'dashboard_inactiveOverride_v1';

function loadInactiveOverrides(){
  try{
    const raw = localStorage.getItem(INACTIVE_OVERRIDE_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){ return {}; }
}

function saveInactiveOverrides(obj){
  try{ localStorage.setItem(INACTIVE_OVERRIDE_KEY, JSON.stringify(obj)); }catch(e){ console.warn('無法儲存停止合作覆寫設定', e); }
}

function isCustomerInactive(c){
  const overrides = loadInactiveOverrides();
  if(Object.prototype.hasOwnProperty.call(overrides, c.label)) return overrides[c.label];
  return !!c.inactive;
}

function toggleCustomerInactive(label){
  const overrides = loadInactiveOverrides();
  const c = CUSTOMERS.find(x => x.label === label);
  if(!c) return;
  const current = isCustomerInactive(c);
  overrides[label] = !current;
  saveInactiveOverrides(overrides);
  populateCustomerSelect();
  renderSettingsPanel();
}

/* 各客戶「實際抓到的 Drive 檔案」紀錄：用來檢查有沒有抓錯檔案、或兩家客戶抓到同一個檔案（資料夾在一起） */
const SOURCE_FILES_KEY = 'dashboard_sourceFiles_v1';

function loadSourceFiles(){
  try{ const raw = localStorage.getItem(SOURCE_FILES_KEY); return raw ? JSON.parse(raw) : {}; }catch(e){ return {}; }
}

function recordSourceFile(label, query, info){
  const all = loadSourceFiles();
  all[label] = { query, id: info.id, name: info.name, modifiedTime: info.modifiedTime, candidates: info.candidates, when: new Date().toISOString() };
  try{ localStorage.setItem(SOURCE_FILES_KEY, JSON.stringify(all)); }catch(e){ console.warn('無法儲存來源檔案紀錄', e); }
}

/* 全部客戶總覽最近一次讀取失敗的紀錄，供「設定管理」面板顯示原因，方便排查 */
const LAST_FETCH_FAILURES_KEY = 'dashboard_lastFetchFailures_v1';

function saveLastFetchFailures(failures){
  try{ localStorage.setItem(LAST_FETCH_FAILURES_KEY, JSON.stringify({ when: new Date().toISOString(), failures })); }catch(e){ console.warn('無法儲存讀取失敗紀錄', e); }
}

function loadLastFetchFailures(){
  try{
    const raw = localStorage.getItem(LAST_FETCH_FAILURES_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(e){ return null; }
}

// 目前畫面上「已下架商品」「已合併確認紀錄」清單的暫存（供按鈕點擊時查找對應項目用，做法跟 currentDormantItems 一致）
let currentDelistedKeys = [];
let currentMergeAckKeys = [];

function restoreDelistItem(idx){
  const rawKey = currentDelistedKeys[idx];
  if(rawKey === undefined) return;
  const set = loadDelistedSet();
  set.delete(rawKey);
  saveDelistedSet(set);
  rerender();
  renderSettingsPanel();
}

function restoreMergeAck(idx){
  const rawKey = currentMergeAckKeys[idx];
  if(rawKey === undefined) return;
  const set = loadMergeAckSet();
  set.delete(rawKey);
  saveMergeAckSet(set);
  rerender();
  renderSettingsPanel();
}

function clearLastFetchFailures(){
  try{ localStorage.removeItem(LAST_FETCH_FAILURES_KEY); }catch(e){}
  renderSettingsPanel();
}

// 把「客戶名::key」格式的字串拆開來顯示，key 本身也可能含有 :: 以外的內容，所以只切第一個 ::
function splitLabelKey(raw){
  const idx = raw.indexOf('::');
  if(idx === -1) return { label: '（未知客戶）', rest: raw };
  return { label: raw.slice(0, idx), rest: raw.slice(idx+2) };
}

function renderSettingsPanel(){
  renderFormatAckSettings();
  // ---- A. 停止合作客戶 ----
  const realCustomers = CUSTOMERS.filter(c => !c.isAggregate);
  const inactiveListEl = document.getElementById('settingsInactiveList');
  inactiveListEl.innerHTML = realCustomers.map(c => {
    const inactive = isCustomerInactive(c);
    return `
      <div class="watch-row">
        <div>
          <div class="w-name">${escapeHtml(c.label)}</div>
          <div class="w-code">${inactive ? '目前：已停止合作，全部客戶總覽不會讀取這家' : '目前：正常合作中'}</div>
        </div>
        <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
          <input type="checkbox" ${inactive ? 'checked' : ''} onchange="toggleCustomerInactive('${c.label.replace(/'/g,"\\'")}')">
          <span class="w-tag" style="${inactive ? '' : 'color:var(--ink-dim);'}">停止合作</span>
        </label>
      </div>
    `;
  }).join('');

  // ---- B. 已下架商品 ----
  const delistedKeys = Array.from(loadDelistedSet());
  currentDelistedKeys = delistedKeys;
  const delistedListEl = document.getElementById('settingsDelistedList');
  delistedListEl.innerHTML = delistedKeys.length === 0
    ? '<div class="empty">目前沒有已下架的商品</div>'
    : delistedKeys.map((raw, idx) => {
        const { label, rest } = splitLabelKey(raw);
        return `
          <div class="watch-row">
            <div>
              <div class="w-name">${escapeHtml(rest)}</div>
              <div class="w-code">客戶：${escapeHtml(label)}</div>
            </div>
            <button class="delist-btn" onclick="restoreDelistItem(${idx})">復原（取消下架）</button>
          </div>
        `;
      }).join('');

  // ---- C. 已合併確認紀錄 ----
  const mergeAckKeys = Array.from(loadMergeAckSet());
  currentMergeAckKeys = mergeAckKeys;
  const mergeAckListEl = document.getElementById('settingsMergeAckList');
  mergeAckListEl.innerHTML = mergeAckKeys.length === 0
    ? '<div class="empty">目前沒有已確認的合併紀錄</div>'
    : mergeAckKeys.map((raw, idx) => {
        const { label, rest } = splitLabelKey(raw);
        const [from, into] = rest.split('=>');
        return `
          <div class="watch-row">
            <div>
              <div class="w-name">${escapeHtml(from||rest)} <span style="color:var(--ink-dim);">→</span> ${escapeHtml(into||'')}</div>
              <div class="w-code">客戶：${escapeHtml(label)}</div>
            </div>
            <button class="delist-btn" onclick="restoreMergeAck(${idx})">取消確認</button>
          </div>
        `;
      }).join('');

  // ---- D. 最近一次總覽讀取失敗紀錄 ----
  const failuresData = loadLastFetchFailures();
  const failuresListEl = document.getElementById('settingsFetchFailuresList');
  if(!failuresData || !failuresData.failures || failuresData.failures.length === 0){
    failuresListEl.innerHTML = '<div class="empty">上一次「全部客戶總覽」沒有讀取失敗的客戶</div>';
  } else {
    const whenStr = failuresData.when ? new Date(failuresData.when).toLocaleString('zh-Hant') : '';
    failuresListEl.innerHTML = `
      <div class="w-code" style="margin-bottom:8px;">讀取時間：${escapeHtml(whenStr)}　
        <button class="delist-btn" onclick="clearLastFetchFailures()">清除紀錄</button>
      </div>
      ${failuresData.failures.map(f => `
          <div class="watch-row">
            <div>
              <div class="w-name">${escapeHtml(f.label)}</div>
              <div class="w-code">${escapeHtml(f.message)}</div>
            </div>
          </div>
        `).join('')}
    `;
  }

  // ---- E. 資料來源檔案對照：每家客戶實際抓到哪個 Drive 檔案，並標出可疑情況 ----
  const sourceFiles = loadSourceFiles();
  const sourceEl = document.getElementById('settingsSourceFilesList');
  const labels = Object.keys(sourceFiles);
  if(labels.length === 0){
    sourceEl.innerHTML = '<div class="empty">還沒有讀取紀錄；切換到客戶或跑一次「全部客戶總覽」之後這裡就會出現</div>';
  } else {
    // 兩家以上客戶抓到同一個檔案 id → 資料一定夾在一起
    const byId = {};
    labels.forEach(l => { (byId[sourceFiles[l].id] = byId[sourceFiles[l].id] || []).push(l); });
    sourceEl.innerHTML = labels.map(l => {
      const f = sourceFiles[l];
      const sharers = byId[f.id].filter(x => x !== l);
      const warns = [];
      if(sharers.length > 0) warns.push('⚠ 跟「' + sharers.join('、') + '」抓到同一個檔案，資料會夾在一起');
      if(f.candidates && f.candidates.length > 1) warns.push('⚠ 有 ' + f.candidates.length + ' 個檔名都符合關鍵字，目前取最近修改的：' + f.candidates.join(' ｜ '));
      return `
        <div class="watch-row">
          <div>
            <div class="w-name">${escapeHtml(l)}</div>
            <div class="w-code">搜尋「${escapeHtml(f.query)}」→ ${escapeHtml(f.name)}</div>
            ${warns.map(w => `<div class="w-code" style="color:var(--seal);">${escapeHtml(w)}</div>`).join('')}
          </div>
        </div>`;
    }).join('');
  }

  // ---- F. 日期修正紀錄 ----
  const fixEntries = Object.entries(loadDateFixes());
  currentDateFixKeys = fixEntries.map(([k]) => k);
  const fixEl = document.getElementById('settingsDateFixList');
  fixEl.innerHTML = fixEntries.length === 0
    ? '<div class="empty">目前沒有日期修正紀錄</div>'
    : fixEntries.map(([k, v], idx) => {
        const parts = k.split('::');
        const label = parts[0], type = parts[1], rest = parts.slice(2).join('::');
        let what;
        if(type === 'H') what = `出貨欄表頭「${rest}」`;
        else { const [code, name, od] = rest.split('|'); what = `${code} ${name}｜原訂單日期 ${od}`; }
        return `
          <div class="watch-row">
            <div>
              <div class="w-name">${escapeHtml(what)}</div>
              <div class="w-code">客戶：${escapeHtml(label)}　→　${v ? '改為 ' + escapeHtml(v) : '確認無誤，維持原樣'}</div>
            </div>
            <button class="delist-btn" onclick="undoDateFix(${idx})">取消修正</button>
          </div>`;
      }).join('');
}

function renderFormatAckSettings(){
  let el = document.getElementById('settingsFormatAckList');
  if(!el){
    const anchor = document.getElementById('settingsDateFixList');
    if(!anchor) return;
    anchor.insertAdjacentHTML('afterend', '<div class="section-title" style="margin-top:24px;"><span class="num">G</span><h2>已關閉的資料提醒</h2></div><div class="ledger" id="settingsFormatAckList"></div>');
    el = document.getElementById('settingsFormatAckList');
  }
  const keys = Array.from(loadFormatAckSet());
  currentFormatAckKeys = keys;
  el.innerHTML = keys.length === 0
    ? '<div class="empty">目前沒有關閉的資料格式提醒</div>'
    : keys.map((k, idx) => {
        const { label, rest } = splitLabelKey(k);
        return `<div class="watch-row"><div><div class="w-name">${escapeHtml(rest)}</div><div class="w-code">客戶：${escapeHtml(label)}</div></div><button class="delist-btn" onclick="restoreFormatAck(${idx})">取消關閉</button></div>`;
      }).join('');
}

/* 依已保存的順序（若有）排列下拉選單，若尚未存過排序則用原始順序 */
// 已停止合作的客戶：資料保留，選單裡還看得到、還能手動點進去看歷史資料，
// 只是不會被排進「全部客戶總覽」的自動讀取清單裡（見 loadAllCustomers）
const optionLabel = (c) => isCustomerInactive(c) ? `${c.label}（已停止合作）` : c.label;

// 停止合作的客戶一律沉到選單最下面，不管排序清單/業績排行怎麼排，「全部客戶總覽」永遠排第一個不動
function sinkInactive(orderedIdx, aggregateIdx){
  const head = orderedIdx.filter(i => i === aggregateIdx);
  const rest = orderedIdx.filter(i => i !== aggregateIdx);
  const activeIdx = rest.filter(i => !isCustomerInactive(CUSTOMERS[i]));
  const inactiveIdx = rest.filter(i => isCustomerInactive(CUSTOMERS[i]));
  return [...head, ...activeIdx, ...inactiveIdx];
}

const PLACEHOLDER_OPTION = '<option value="">— 請選擇客戶 —</option>';

function populateCustomerSelect(){
  const sel = document.getElementById('customerSelect');
  const aggregateIdx = CUSTOMERS.findIndex(c => c.isAggregate);
  const savedOrder = loadCustomerOrder();
  let orderedIdx;
  if(savedOrder && savedOrder.length){
    const labelToIdx = {};
    CUSTOMERS.forEach((c,i) => { labelToIdx[c.label] = i; });
    const matchedIdx = savedOrder.map(l => labelToIdx[l]).filter(i => i !== undefined);
    // 新加入、尚未出現在保存排序裡的客戶，補到最後，避免消失
    const missingIdx = CUSTOMERS.map((c,i) => i).filter(i => i !== aggregateIdx && !matchedIdx.includes(i));
    orderedIdx = [aggregateIdx, ...matchedIdx, ...missingIdx];
  } else {
    orderedIdx = CUSTOMERS.map((c,i) => i);
  }
  orderedIdx = sinkInactive(orderedIdx, aggregateIdx);
  sel.innerHTML = PLACEHOLDER_OPTION + orderedIdx.map(i => `<option value="${i}">${escapeHtml(optionLabel(CUSTOMERS[i]))}</option>`).join('');
  sel.value = currentCustomer ? String(CUSTOMERS.indexOf(currentCustomer)) : '';
}

/* 依「各客戶業績排行」的順序，重新排列選單的顯示順序（value 仍對應 CUSTOMERS 原始索引，不影響其他邏輯），並永久保存 */
function reorderCustomerSelect(sortedLabels){
  const sel = document.getElementById('customerSelect');
  const currentValue = sel.value;
  const aggregateIdx = CUSTOMERS.findIndex(c => c.isAggregate);
  const labelToIdx = {};
  CUSTOMERS.forEach((c,i) => { labelToIdx[c.label] = i; });
  const matchedIdx = sortedLabels.map(l => labelToIdx[l]).filter(i => i !== undefined);
  const missingIdx = CUSTOMERS.map((c,i) => i).filter(i => i !== aggregateIdx && !matchedIdx.includes(i));
  let orderedIdx = [aggregateIdx, ...matchedIdx, ...missingIdx];
  orderedIdx = sinkInactive(orderedIdx, aggregateIdx);
  sel.innerHTML = PLACEHOLDER_OPTION + orderedIdx.map(i => `<option value="${i}">${escapeHtml(optionLabel(CUSTOMERS[i]))}</option>`).join('');
  sel.value = currentValue;
  // 保存這次排序，下次開網頁直接套用，不用重新跑總覽
  saveCustomerOrder(orderedIdx.filter(i => i !== aggregateIdx).map(i => CUSTOMERS[i].label));
}

// 尚未選擇客戶時的畫面：不讀取任何資料，只提示先選客戶
function showEmptyState(){
  const $ = (id) => document.getElementById(id);
  $('brandCn').textContent = '訂單儀表板';
  $('brandVn').textContent = '請從下方選單選擇客戶，選擇後才會開始讀取資料';
  $('dataRange').textContent = '';
  $('errBox').style.display = 'none';
  $('monthRevenue').textContent = '—';
  $('momSub').textContent = '—';
  $('pendingCount').textContent = '—';
  $('pendingQtySub').textContent = '—';
  const hint = '<div class="empty">請先從上方選單選擇客戶</div>';
  $('pendingList').innerHTML = hint;
  $('trendList').innerHTML = hint;
  $('stockList').innerHTML = hint;
  ['pendingListCount','trendMonthCount','stockListCount'].forEach(id => { $(id).textContent = ''; });
  ['calendarGrid','rollingGrid','watchlistBlock','dateReviewBlock'].forEach(id => { $(id).innerHTML = ''; });
  $('customerBreakdown').style.display = 'none';
  $('customerBreakdown').innerHTML = '';
  $('trendToggleBtn').style.display = 'none';
  $('syncStatus').textContent = '尚未讀取資料';
  lastData = null;
}

function switchCustomer(indexStr){
  if(indexStr === ''){ // 切回「請選擇客戶」：取消進行中的讀取，回到空白狀態
    currentCustomer = null;
    loadSeq++;
    setLoading(false);
    showEmptyState();
    return;
  }
  currentCustomer = CUSTOMERS[parseInt(indexStr,10)];
  document.getElementById('brandCn').textContent = currentCustomer.brandCn;
  document.getElementById('brandVn').textContent = currentCustomer.brandVn;
  loadData();
}

/* ===== 登入權杖：1 小時過期，自動續期（需在使用者操作的同一個事件裡呼叫，否則彈窗可能被擋）===== */
let tokenExpiresAt = 0;
let tokenResolve = null, tokenReject = null, tokenRefreshPromise = null;
function refreshToken(){
  if(tokenRefreshPromise) return tokenRefreshPromise;
  tokenRefreshPromise = new Promise((res, rej) => {
    tokenResolve = res; tokenReject = rej;
    try{ tokenClient.requestAccessToken({ prompt: '' }); }catch(e){ rej(e); }
  }).finally(() => { tokenRefreshPromise = null; tokenResolve = tokenReject = null; });
  return tokenRefreshPromise;
}
async function driveFetch(url){
  const go = () => fetch(url, { headers:{ Authorization:`Bearer ${accessToken}` }});
  let res = await go();
  if(res.status === 401){ await refreshToken(); res = await go(); }
  return res;
}

const BUILD_TAG = 'v16-20261219';
function showFatal(msg){
  // 儀表板已顯示就寫在錯誤框，否則寫在登入畫面，避免出錯時整個頁面「沒反應」卻看不到原因
  const dash = document.getElementById('dash');
  if(dash && dash.style.display === 'block') showError(msg);
  else { const g = document.getElementById('gateStatus'); if(g) g.textContent = msg; }
}
window.addEventListener('error', (e) => { showFatal(`網頁發生錯誤：${e.message || '未知錯誤'}（${BUILD_TAG}）`); });
window.addEventListener('unhandledrejection', (e) => { showFatal(`網頁發生錯誤：${(e.reason && e.reason.message) || e.reason || '未知錯誤'}（${BUILD_TAG}）`); });

// Google 登入元件可能比頁面慢載入：onload 先試一次，按登入時發現還沒好會再試，不會因為載入時機就永遠沒反應
function initTokenClientOnce(){
  if(tokenClient) return true;
  if(typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) return false;
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: (resp) => {
      if (resp.error) {
        if(tokenReject){ tokenReject(new Error('登入已過期且自動續期失敗，請重新整理頁面再登入')); return; }
        document.getElementById('gateStatus').textContent = '登入失敗，請再試一次。';
        return;
      }
      accessToken = resp.access_token;
      tokenExpiresAt = Date.now() + ((resp.expires_in || 3600) - 120) * 1000;
      if(tokenResolve){ tokenResolve(); return; } // 續期，不重跑登入流程
      document.getElementById('gate').style.display = 'none';
      document.getElementById('dash').style.display = 'block';
      showEmptyState(); // 登入後先不讀資料，等使用者選客戶
    },
    error_callback: () => {
      if(tokenReject){ tokenReject(new Error('登入視窗被關閉或被瀏覽器擋住，無法自動續期，請再按一次「重新整理資料」')); return; }
      document.getElementById('gateStatus').textContent = '登入視窗被關閉或被瀏覽器擋住，請再試一次。';
    }
  });
  return true;
}

// 不用 window.onload：它要等字型、外部腳本、圖片全部載入完才會觸發，任何一個資源卡住，登入按鈕就永遠沒反應
function initApp(){
  try{ populateCustomerSelect(); }catch(e){ console.error(e); showFatal(`初始化客戶選單失敗：${e.message}（${BUILD_TAG}）`); }
  initTokenClientOnce();

  document.getElementById('loginBtn').addEventListener('click', () => {
    if(!initTokenClientOnce()){
      showFatal('Google 登入元件尚未載入（網路較慢或被擋住），請稍候再按一次；若一直如此請重新整理頁面，或確認瀏覽器沒有擋 accounts.google.com。');
      return;
    }
    document.getElementById('gateStatus').textContent = '正在開啟 Google 登入…（若沒有跳出視窗，請檢查瀏覽器是否擋了彈出視窗）';
    tokenClient.requestAccessToken();
  });

  document.getElementById('reloadBtn').addEventListener('click', () => {
    loadData();
  });

  const g = document.getElementById('gateStatus');
  if(g && !g.textContent.trim()) g.textContent = `版本 ${BUILD_TAG}`;
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();

/* 讀取流程的版本號：連續切換客戶時，只有最後一次的結果會被畫出來 */
let loadSeq = 0;
let lastData = null; // 最近一次讀到的資料，供「確認／復原」按鈕直接重新 render，不用重抓 Drive
function setLoading(on){ document.body.classList.toggle('is-loading', on); }
function rerender(){ if(lastData) render(lastData.shipments, lastData.orders, lastData.isAggregate); }

/* 歷史分頁（例如「訂單追蹤表2023-2025」）：長表格式，每一列是「一筆出貨」（訂單資訊＋出貨日期＋出貨數量）。
   與主分頁的重疊期間以主分頁為準：只併入「主分頁最早出貨月份之前」的出貨；訂單則排除與主分頁相同的（避免重複計算） */
const isArchiveSheet = (n) => /訂單追蹤表\s*20\d{2}/.test(n);
const SUBTOTAL_RE = /^\s*(合計|合计|總計|总计|小計|小计|total|subtotal|sub-total|tổng)/i;

function parseArchiveSheet(rows){
  let hi = -1, header = null;
  for(let i=0; i<Math.min(rows.length, 15); i++){
    const row = rows[i].map(c => String(c));
    if(row.some(c => c.includes('訂單號碼') || c.includes('代碼'))){ hi = i; header = row; break; }
  }
  if(hi === -1) throw new Error('找不到標題列');
  const find = (ks) => { for(let i=0; i<header.length; i++){ if(ks.some(k => header[i].includes(k))) return i; } return -1; };
  const cDate = find(['訂單日期','NN','日期進']), cCode = find(['代碼']), cName = find(['Tên hàng','品名']);
  const cPrice = find(['GIA','單價']), cQty = find(['SLĐ','訂數量']), cShipDate = find(['出貨日期']);
  let cShipQty = header.findIndex(c => c.trim() === '數量'); // 「訂數量」也含「數量」，所以要完全相符
  if(cShipQty < 0 && cShipDate >= 0) cShipQty = cShipDate + 1;
  if(cShipDate < 0 || cShipQty < 0) throw new Error('找不到「出貨日期／數量」欄位');
  const num = (v) => parseFloat(String(v).replace(/,/g,'')) || 0;
  const shipments = [], orderMap = new Map();
  let badShip = 0;
  for(let i=hi+1; i<rows.length; i++){
    const row = rows[i];
    const code = cCode >= 0 ? String(row[cCode]||'').trim() : '';
    const name = cName >= 0 ? String(row[cName]||'').trim() : '';
    if(!code && !name) continue;
    if(SUBTOTAL_RE.test(name) || SUBTOTAL_RE.test(code)) continue;
    const price = cPrice >= 0 ? num(row[cPrice]) : 0;
    const qty = cQty >= 0 ? num(row[cQty]) : 0;
    const shipQty = num(row[cShipQty]);
    const od = cDate >= 0 ? toDateObj(row[cDate]) : null;
    const sd = toDateObj(row[cShipDate]);
    const rowKey = `${code}|${name}|${od ? fmtISO(od) : ''}|${qty}|${price}`;
    if(shipQty > 0 && !sd) badShip++;
    if(shipQty > 0 && sd){
      shipments.push({ code, name, price, qty: shipQty, amount: price * shipQty, date: fmtDateShort(sd), dateObj: sd, monthKey: monthKeyOf(sd),
        orderDateObj: od, headerText: null, headerConsistent: true, colLetter: '', rowNo: i+1, rowKey, src: 'archive' });
    }
    if(od){
      const o = orderMap.get(rowKey);
      if(!o) orderMap.set(rowKey, { code, name, price, qty, owed: 0, date: fmtDateShort(od), monthKey: monthKeyOf(od), dateObj: od,
        lastShipDateObj: sd || null, rowKey, rowNo: i+1, src: 'archive' }); // 歷史訂單一律視為已結清（owed=0），不進待出貨清單
      else if(sd && (!o.lastShipDateObj || sd > o.lastShipDateObj)) o.lastShipDateObj = sd;
    }
  }
  return { shipments, orders: Array.from(orderMap.values()), badShip };
}

function mergeArchive(main, arch){
  const base = main.shipments.filter(s => s.dateObj && s.headerConsistent !== false);
  if(base.length === 0) return { addedShipments: 0, addedOrders: 0, cutoff: null };
  let min = base[0].dateObj;
  base.forEach(s => { if(s.dateObj < min) min = s.dateObj; });
  const cutoff = new Date(min.getFullYear(), min.getMonth(), 1);
  const mainKeys = new Set(main.orders.map(o => o.rowKey));
  const sh = arch.shipments.filter(s => s.dateObj < cutoff);
  const od = arch.orders.filter(o => o.dateObj < cutoff && !mainKeys.has(o.rowKey));
  main.shipments.push(...sh);
  main.orders.push(...od);
  return { addedShipments: sh.length, addedOrders: od.length, cutoff };
}

function parseWorkbookFor(c, buf){
  if(typeof XLSX === 'undefined') throw new Error('Excel 解析元件（SheetJS）尚未載入，請稍候或重新整理頁面');
  const workbook = XLSX.read(buf, {type:'array', cellDates:true});
  const warnings = [];
  let sheetName = workbook.SheetNames.find(n => n.trim() === SHEET_NAME_HINT)
    || workbook.SheetNames.find(n => n.includes(SHEET_NAME_HINT) && !isArchiveSheet(n));
  if(!sheetName){
    sheetName = workbook.SheetNames[0];
    warnings.push(`找不到含「${SHEET_NAME_HINT}」的分頁，改讀第一個分頁「${sheetName}」`);
  }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {header:1, defval:''});
  const { orders, shipments, warnings: w2 } = parseLedger(rows);
  applyCodeAliases(orders, c.codeAliases);
  applyCodeAliases(shipments, c.codeAliases);
  orders.forEach(it => it.customerLabel = c.label);
  shipments.forEach(it => it.customerLabel = c.label);
  const result = { orders, shipments, warnings: [...warnings, ...w2] };

  const archName = workbook.SheetNames.find(n => n !== sheetName && isArchiveSheet(n));
  if(archName){
    try{
      const arows = XLSX.utils.sheet_to_json(workbook.Sheets[archName], {header:1, defval:''});
      const arch = parseArchiveSheet(arows);
      applyCodeAliases(arch.orders, c.codeAliases);
      applyCodeAliases(arch.shipments, c.codeAliases);
      arch.orders.forEach(it => it.customerLabel = c.label);
      arch.shipments.forEach(it => it.customerLabel = c.label);
      mergeArchive(result, arch);
      if(arch.badShip > 0) result.warnings.push(`歷史分頁有 ${arch.badShip} 列的出貨日期無法辨識（或日期異常），這幾列的出貨沒有計入`);
    }catch(e){
      result.warnings.push(`歷史分頁「${archName}」讀取失敗，未併入：${e.message || e}`);
    }
  }
  return result;
}

async function ensureToken(){
  // 必須在使用者點擊的同一個事件流程裡、第一個 await 之前呼叫，彈窗才不會被瀏覽器擋
  if(Date.now() > tokenExpiresAt) await refreshToken();
}

async function loadData(){
  if(!currentCustomer){
    showEmptyState();
    showError('請先從上方選單選擇客戶，再按「重新整理資料」。');
    return;
  }
  const seq = ++loadSeq;
  document.getElementById('errBox').style.display = 'none';
  setLoading(true);
  try{
    await ensureToken();
  }catch(e){
    if(seq === loadSeq){ setLoading(false); setSyncStatus('error', '登入已過期'); showError(e.message || String(e)); }
    return;
  }
  if(currentCustomer.isAggregate){
    await loadAllCustomers(seq);
    return;
  }
  const c = currentCustomer;
  setSyncStatus('loading', '讀取中…');
  try{
    const fileInfo = await findFile(c.query, c);
    if(seq !== loadSeq) return;
    recordSourceFile(c.label, c.query, fileInfo);
    const buf = await downloadFile(fileInfo);
    if(seq !== loadSeq) return;
    const { orders, shipments, warnings } = parseWorkbookFor(c, buf);
    render(shipments, orders, false);
    renderNotices('', warnings.map(t => ({ label: c.label, text: t })));
    setSyncStatus('done', '資料已讀取完畢');
  } catch(err){
    if(seq !== loadSeq) return;
    console.error(err);
    setSyncStatus('error', '讀取失敗');
    showError('讀取資料時發生問題：\n' + (err.message || err) + '\n\n請確認檔案名稱包含「' + c.query + '」，且你的 Google 帳號有檢視權限。');
  } finally {
    if(seq === loadSeq) setLoading(false);
  }
}

// 同一個檔案被兩家以上客戶抓到時：保留關鍵字最長的那家（同長度則依客戶清單順序），其餘標記 dropped
function dedupeByFile(results){
  const byFile = new Map();
  results.forEach(r => { (byFile.get(r.fileId) || byFile.set(r.fileId, []).get(r.fileId)).push(r); });
  byFile.forEach(list => {
    if(list.length < 2) return;
    list.sort((a,b) => (b.c.query.length - a.c.query.length) || (CUSTOMERS.indexOf(a.c) - CUSTOMERS.indexOf(b.c)));
    list.slice(1).forEach(r => { r.dropped = `抓到的檔案「${r.fileName}」同時被「${list[0].c.label}」使用，同一個檔案只能屬於一家客戶，這家客戶本次不計入。請在客戶設定用檔名關鍵字／排除規則區分。`; });
  });
  return results;
}

async function loadAllCustomers(seq){
  // 已停止合作的客戶不再讀取，加快總覽速度；資料還是保留在他們自己的分頁裡，隨時可以手動點進去看
  const realCustomers = CUSTOMERS.filter(c => !c.isAggregate && !isCustomerInactive(c));
  const allOrders = [];
  const allShipments = [];
  const failed = [];
  const warned = [];
  const results = [];
  let completed = 0;
  const CONCURRENCY = 6;
  setSyncStatus('loading', `讀取中…（0/${realCustomers.length}）`);
  const fetchOne = async (c) => {
    try{
      const fileInfo = await findFile(c.query, c);
      recordSourceFile(c.label, c.query, fileInfo);
      const buf = await downloadFile(fileInfo);
      const { orders, shipments, warnings } = parseWorkbookFor(c, buf);
      results.push({ c, fileId: fileInfo.id, fileName: fileInfo.name, orders, shipments, warnings });
    } catch(err){
      console.error(c.label, err);
      failed.push({ label: c.label, message: (err && err.message) ? err.message : String(err) });
    } finally {
      completed++;
      if(seq === loadSeq) setSyncStatus('loading', `讀取中…（${completed}/${realCustomers.length}）`);
    }
  };
  let cursor = 0;
  const worker = async () => {
    while(cursor < realCustomers.length && seq === loadSeq){
      const c = realCustomers[cursor++];
      await fetchOne(c);
    }
  };
  await Promise.all(Array.from({length: Math.min(CONCURRENCY, realCustomers.length)}, worker));
  if(seq !== loadSeq) return; // 期間使用者已切換到別的客戶，這次的結果作廢
  // 保險：同一個檔案只能屬於一家客戶。兩家客戶抓到同一個檔案時，只留關鍵字比較長（比較精確）的那一家，另一家列為失敗，絕不重複計算
  dedupeByFile(results).forEach(r => {
    if(r.dropped){ failed.push({ label: r.c.label, message: r.dropped }); return; }
    r.warnings.forEach(w => warned.push({ label: r.c.label, text: w }));
    allOrders.push(...r.orders);
    allShipments.push(...r.shipments);
  });
  try{
    saveLastFetchFailures(failed);
    const errorText = failed.length > 0 ? '以下客戶讀取失敗，總覽數字不包含這些客戶（詳細原因可以到「設定管理」分頁查看）：\n' + failed.map(f=>f.label).join('、') : '';
    renderNotices(errorText, warned);
    render(allShipments, allOrders, true);
    setSyncStatus(failed.length > 0 ? 'error' : 'done', failed.length > 0 ? `資料已讀取完畢（${failed.length} 家失敗）` : '全部客戶資料已讀取完畢');
  } finally {
    setLoading(false);
  }
}

const SHEET_MIMES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'application/vnd.ms-excel.sheet.macroEnabled.12',
  'application/vnd.google-apps.spreadsheet'
];

/* 檔名篩選規則（讓不同客戶嚴格區分，不會抓到同一個檔案）：
   ・exclude：檔名含有任何一個就排除（例如百宏排除「成衣」）
   ・mustInclude：檔名必須全部含有
   ・自動排除：如果別家客戶的關鍵字比本家更長、而且包含本家關鍵字（例如「百宏」vs「百宏成衣」），也自動排除別家的檔案
   ・altQueries：主要關鍵字找不到檔案時，依序改用這些備用關鍵字再找 */
function fileRulesFor(cfg){
  const exclude = [ ...((cfg && cfg.exclude) || []) ];
  const mustInclude = [ ...((cfg && cfg.mustInclude) || []) ];
  if(cfg && cfg.query){
    CUSTOMERS.forEach(o => {
      if(o !== cfg && !o.isAggregate && o.query && o.query.length > cfg.query.length && o.query.includes(cfg.query)) exclude.push(o.query);
    });
  }
  return { exclude, mustInclude };
}
function filterByRules(files, rules){
  const norm = (x) => String(x).normalize('NFC').toLowerCase();
  return files.filter(f => {
    const n = norm(f.name);
    return rules.mustInclude.every(t => n.includes(norm(t))) && !rules.exclude.some(t => n.includes(norm(t)));
  });
}

async function findFile(query, cfg){
  // 檔名可能是 NFC 或 NFD 編碼（越南文變音符號常見），兩種都試；只取 Excel／Google 試算表，排除資料夾與 ~$ 暫存檔
  const rules = fileRulesFor(cfg);
  const queries = [query, ...((cfg && cfg.altQueries) || [])];
  let files = [], usedQuery = query;
  outer:
  for(const qStr of queries){
    const variants = Array.from(new Set([qStr.normalize('NFC'), qStr.normalize('NFD')]));
    for(const v of variants){
      const esc = v.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
      const q = encodeURIComponent(`name contains '${esc}' and trashed = false and mimeType != 'application/vnd.google-apps.folder'`);
      const url = `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime%20desc&fields=files(id,name,mimeType,modifiedTime)&pageSize=30&supportsAllDrives=true&includeItemsFromAllDrives=true&corpora=allDrives`;
      const res = await driveFetch(url);
      if(!res.ok) throw new Error('搜尋檔案失敗 (HTTP ' + res.status + ')');
      const data = await res.json();
      files = filterByRules((data.files || []).filter(f => SHEET_MIMES.includes(f.mimeType) && !f.name.startsWith('~$')), rules);
      if(files.length > 0){ usedQuery = qStr; break outer; }
    }
  }
  if(files.length === 0){
    const ruleText = (rules.exclude.length ? `，且檔名不含「${rules.exclude.join('、')}」` : '') + (rules.mustInclude.length ? `，且檔名要含「${rules.mustInclude.join('、')}」` : '');
    throw new Error('找不到名稱包含「' + query + '」' + ruleText + '的 Excel／試算表檔案');
  }
  files.sort((a,b) => new Date(b.modifiedTime) - new Date(a.modifiedTime));
  const best = files[0];
  return { id: best.id, name: best.name, mimeType: best.mimeType, modifiedTime: best.modifiedTime, candidates: files.map(f => f.name), usedQuery };
}

async function downloadFile(fileInfo){
  const isGSheet = fileInfo.mimeType === 'application/vnd.google-apps.spreadsheet';
  const url = isGSheet
    ? `https://www.googleapis.com/drive/v3/files/${fileInfo.id}/export?mimeType=${encodeURIComponent(SHEET_MIMES[0])}&supportsAllDrives=true`
    : `https://www.googleapis.com/drive/v3/files/${fileInfo.id}?alt=media&supportsAllDrives=true`;
  const res = await driveFetch(url);
  if(!res.ok){
    let detail = '';
    try{
      const errJson = await res.json();
      detail = errJson.error ? (errJson.error.message || JSON.stringify(errJson.error)) : JSON.stringify(errJson);
    }catch(e){
      detail = '(無法讀取錯誤內容)';
    }
    throw new Error(`下載檔案失敗 (HTTP ${res.status})\n詳細原因：${detail}`);
  }
  return await res.arrayBuffer();
}

/* 解析帳本：自動找標題列，再依關鍵字比對欄位。
   表格結構：每一列是一筆訂單（訂單日期／訂數量／還欠），
   分隔線「////////」之後，每一欄的表頭是一個出貨日期，欄位裡的數字就是那天出的貨量
   （同一筆訂單可能分好幾次出貨，分散在好幾個出貨日期欄位）。
   回傳 { orders, shipments }：
   - orders：訂單本身，只用在「待出貨清單」跟「還欠」判斷（維持看訂單，不受本次調整影響）
   - shipments：拆開後的每一筆實際出貨紀錄，業績／用量／月度走勢都改用這個計算 */
/* 套用客戶專屬的「代碼更新對照表」：客戶端改了代碼/品名，但其實是同一個產品，
   把舊代碼統一改寫成新代碼，這樣後續不管是彙整業績、用量分析、還欠、待出貨，都會自動當成同一個產品處理，不用另外調整邏輯 */
function applyCodeAliases(records, aliases){
  if(!aliases) return;
  records.forEach(r => {
    if(r.code && aliases[r.code]) r.code = aliases[r.code];
  });
}

/* 分隔線後面「不是出貨日期、也不該當成出貨」的欄位表頭關鍵字：這些欄只是 Excel 裡用來結清還欠的調整欄
   （例如「特殊扣除」＝差額結清或取消訂單，還欠公式 = 訂數量 − SUM(出貨欄…特殊扣除)），不是實際出貨，所以不計入業績，也不跳提醒 */
const IGNORED_SHIP_HEADERS = ['特殊扣除'];

const MONTH_NAMES = { jan:1, january:1, feb:2, february:2, mar:3, march:3, apr:4, april:4, may:5, jun:6, june:6, jul:7, july:7, aug:8, august:8, sep:9, sept:9, september:9, oct:10, october:10, nov:11, november:11, dec:12, december:12 };
// 解析沒有年份的「日-月」表頭：16-Dec、16 Dec、Dec-16、16/12 → { day, month }，認不出來回傳 null
function parseDayMonth(text){
  const t = String(text).trim();
  // 年份位數異常（多打或少打一位，例如 02-10-20262）：日、月是對的，年份當作打錯，交給前後欄推定
  let ty = t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{3}|\d{5,})$/);
  if(ty && +ty[2] >= 1 && +ty[2] <= 12 && +ty[1] >= 1 && +ty[1] <= 31) return { day: +ty[1], month: +ty[2], yearTypo: true };
  // 中文版 Excel 的「日-月」格式：3-3月（＝3 日 3 月）、2-3月、3-2月；以及「3月3日」
  let cm = t.match(/^(\d{1,2})\s*[\-\/.]?\s*(\d{1,2})\s*月$/);
  if(cm && +cm[2] >= 1 && +cm[2] <= 12 && +cm[1] >= 1 && +cm[1] <= 31) return { day: +cm[1], month: +cm[2] };
  cm = t.match(/^(\d{1,2})\s*月\s*(\d{1,2})\s*日?$/);
  if(cm && +cm[1] >= 1 && +cm[1] <= 12 && +cm[2] >= 1 && +cm[2] <= 31) return { day: +cm[2], month: +cm[1] };
  let m = t.match(/^(\d{1,2})[\s\-\/.]*([A-Za-z]{3,9})\.?$/);
  if(m && MONTH_NAMES[m[2].toLowerCase()]) return { day: +m[1], month: MONTH_NAMES[m[2].toLowerCase()] };
  m = t.match(/^([A-Za-z]{3,9})\.?[\s\-\/.]*(\d{1,2})$/);
  if(m && MONTH_NAMES[m[1].toLowerCase()]) return { day: +m[2], month: MONTH_NAMES[m[1].toLowerCase()] };
  m = t.match(/^(\d{1,2})[\/\-.](\d{1,2})$/);
  if(m){ const d = +m[1], mo = +m[2]; if(mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return { day: d, month: mo }; }
  return null;
}

// 日或月多打了一位數字（例如 16/112/2023、116/12/2023）：去掉其中一位數字，產生所有「合法」的候選日期，
// 之後再依前後欄的日期挑出最合理的那個。格式固定為 日/月/年（跟 toDateObj 一致）
function dateRepairCandidates(text){
  const m = String(text).trim().match(/^(\d{1,3})[\/\-.](\d{1,3})[\/\-.](\d{2}|\d{4})$/);
  if(!m) return [];
  let year = +m[3]; if(year < 100) year += 2000;
  const dayOk = (v) => v >= 1 && v <= 31, monOk = (v) => v >= 1 && v <= 12;
  const fix = (str, ok) => {
    if(str.length <= 2 && ok(+str)) return [+str];
    if(str.length < 2) return [];
    const out = new Set();
    for(let i=0; i<str.length; i++){ const v = +(str.slice(0,i) + str.slice(i+1)); if(ok(v)) out.add(v); }
    return Array.from(out);
  };
  const out = [];
  fix(m[1], dayOk).forEach(d => fix(m[2], monOk).forEach(mo => {
    const dt = new Date(year, mo-1, d);
    if(dt.getMonth() === mo-1) out.push(dt);
  }));
  return out;
}

function parseLedger(rows){
  let headerRowIdx = -1;
  let headerRow = null;
  let headerRaw = null;
  for(let i=0;i<Math.min(rows.length, 15);i++){
    const row = rows[i].map(c => String(c));
    if(row.some(c => c.includes('訂單號碼') || c.includes('代碼'))){
      headerRowIdx = i;
      headerRow = row;
      headerRaw = rows[i]; // 保留原始值（Date／數字），日期表頭才不會被字串化後認不出來
      break;
    }
  }
  if(headerRowIdx === -1) throw new Error('找不到表格標題列，可能表格結構有變動');

  const findCol = (keywords) => {
    for(let i=0;i<headerRow.length;i++){
      const cell = headerRow[i];
      if(keywords.some(k => cell.includes(k))) return i;
    }
    return -1;
  };

  const colDate   = findCol(['訂單日期','NN']);
  const colCode   = findCol(['代碼']);
  const colName   = findCol(['Tên hàng','品名']);
  const colPrice  = findCol(['GIA','單價']);
  const colQty    = findCol(['SLĐ','訂數量']);
  const colOwed   = findCol(['nợ','還欠']);
  const colDivider = headerRow.findIndex(c => c.includes('////////'));

  // 出貨欄位：分隔線之後、表頭能解析成日期的欄位，每一欄代表一個出貨日
  const shipCols = [];
  const unparsedHeaders = [];
  let inferFallbackCount = 0, inferFallbackSample = '';
  const autoFixNotes = [];
  if(colDivider >= 0){
    // 先把分隔線後每一欄的表頭解析一遍：有完整日期的直接用；只有「日-月」沒有年份的（例如 16-Dec、16/12），
    // 依前一欄（沒有的話依後一欄）的日期，挑最接近的年份補上，因為出貨欄是照日期順序排列的
    const entries = [];
    for(let c = colDivider+1; c < headerRow.length; c++){
      const text = (headerRaw[c] instanceof Date) ? fmtDateShort(headerRaw[c]) : String(headerRow[c]).trim();
      if(text === '') continue;
      const d = toDateObj(headerRaw[c]);
      const dm = d ? null : parseDayMonth(text);
      entries.push({ c, text, d, dm, inferred: false, yearTypo: !!(dm && dm.yearTypo), repair: (d || dm) ? [] : dateRepairCandidates(text) });
    }
    const nearestYear = (dm, ref) => {
      let best = null;
      for(const y of [ref.getFullYear()-1, ref.getFullYear(), ref.getFullYear()+1]){
        const cand = new Date(y, dm.month-1, dm.day);
        if(cand.getMonth() !== dm.month-1) continue; // 例如 2/30 不是有效日期
        if(!best || Math.abs(cand - ref) < Math.abs(best - ref)) best = cand;
      }
      return best;
    };
    // 這一欄出貨所對應的訂單日期（中位數）：出貨日期通常在訂單日期之後不久，可以拿來交叉驗證表頭日期
    const orderMedianCache = new Map();
    const orderMedianOfCol = (c) => {
      if(orderMedianCache.has(c)) return orderMedianCache.get(c);
      const ods = [];
      for(let r = headerRowIdx+1; r < rows.length; r++){
        const raw = rows[r][c];
        if(raw === '' || raw === null || raw === undefined) continue;
        const q = parseFloat(String(raw).replace(/,/g,''));
        if(!q || q <= 0) continue;
        const od = colDate >= 0 ? toDateObj(rows[r][colDate]) : null;
        if(od) ods.push(od.getTime());
      }
      ods.sort((a,b) => a-b);
      const med = ods.length ? ods[Math.floor(ods.length/2)] : null;
      orderMedianCache.set(c, med);
      return med;
    };
    let ref = null;
    entries.forEach(e => {                       // 順向：參照前一欄
      if(e.d){ ref = e.d; }
      else if(e.dm && ref){ const d = nearestYear(e.dm, ref); if(d){ e.d = d; e.inferred = true; ref = d; } }
    });
    ref = null;
    for(let i = entries.length-1; i >= 0; i--){  // 逆向：開頭幾欄前面沒有可參照的日期，改參照後一欄
      const e = entries[i];
      if(e.d){ ref = e.d; }
      else if(e.dm && ref){ const d = nearestYear(e.dm, ref); if(d){ e.d = d; e.inferred = true; ref = d; } }
    }
    const nowRef = new Date();
    entries.forEach(e => {                       // 前後都沒有日期可參照：取「今天以前最近一次」的該日期
      if(!e.d && e.dm){
        let d = new Date(nowRef.getFullYear(), e.dm.month-1, e.dm.day);
        if(d > nowRef) d = new Date(nowRef.getFullYear()-1, e.dm.month-1, e.dm.day);
        if(d.getMonth() === e.dm.month-1){ e.d = d; e.inferred = true; inferFallbackCount++; if(!inferFallbackSample) inferFallbackSample = e.text; }
      }
    });
    // 日或月多打一位數字的表頭（例如 16/112/2023）：候選日期中，挑落在前後欄日期之間（誤差 7 天內）的那個；
    // 只有一個候選合理才自動採用，兩個都合理或都不合理就維持警告，留給你判斷
    entries.forEach((e, i) => {
      if(e.d || !e.repair || e.repair.length === 0) return;
      let prev = null, next = null;
      for(let k=i-1; k>=0; k--){ if(entries[k].d){ prev = entries[k].d.getTime(); break; } }
      for(let k=i+1; k<entries.length; k++){ if(entries[k].d){ next = entries[k].d.getTime(); break; } }
      if(prev === null && next === null) return;
      const DAY = 86400000;
      const lo = (prev !== null && next !== null) ? Math.min(prev, next) : (prev !== null ? prev : next);
      const hi = (prev !== null && next !== null) ? Math.max(prev, next) : lo;
      const tol = (prev !== null && next !== null) ? 7*DAY : 30*DAY;
      const scored = e.repair.map(c => { const t = c.getTime(); return { c, dist: t < lo ? lo - t : (t > hi ? t - hi : 0) }; })
        .filter(x => x.dist <= tol).sort((a,b) => a.dist - b.dist);
      if(scored.length === 1 || (scored.length > 1 && scored[0].dist < scored[1].dist)){
        e.d = scored[0].c; e.inferred = true; e.fixType = 'repair';
      }
    });
    // 年份格式異常的表頭（例如 02-10-20262）已依前後欄推定年份，記下來提醒使用者修正原始表頭
    entries.forEach(e => { if(e.d && e.yearTypo) e.fixType = 'yearTypo'; });
    // 順序不符的表頭（日期格式沒問題，但跟前後欄的順序對不上）：
    //   例如 02-10-2062／02-10-2025 夾在 2026 的欄位中間（年份打錯）、23-11-2024 夾在 2024/10/21～26 之間（月份打錯）。
    // 判斷是否可疑：
    //   ・夾在中間的欄：前後兩欄日期彼此接近（45 天內），這一欄卻落在它們之外超過 10 天
    //   ・頭尾的欄：唯一的鄰居位在一群接近的日期裡（跟它的下一個鄰居 45 天內），這一欄卻離鄰居超過 60 天
    // 修正：只改「一個欄位」（月份、年份，或日月對調），改完必須剛好落在前後欄之間才採用；
    //   有訂單日期可對照時，用「這一欄出貨對應的訂單日期」挑最接近的，而且不能比原本的日期更偏離訂單日期
    //   （訂單日期反而支持原本的日期，就不改）；沒有訂單日期可對照時，要剛好只有一個候選才修
    {
      const DAY = 86400000;
      const resolved = entries.filter(e => e.d);
      const snap = resolved.map(e => e.d.getTime()); // 用修正前的快照判斷，避免連鎖影響
      const fixes = [];
      resolved.forEach((e, idx) => {
        if(e.inferred) return;
        const t = snap[idx];
        const hasP = idx > 0, hasN = idx < resolved.length-1;
        let lo, hi, interior = false;
        if(hasP && hasN){
          const p = snap[idx-1], n = snap[idx+1];
          if(Math.abs(p - n) > 45*DAY) return;
          lo = Math.min(p, n); hi = Math.max(p, n);
          const outside = t < lo ? lo - t : (t > hi ? t - hi : 0);
          if(outside <= 10*DAY) return;
          interior = true;
        } else {
          const qi = hasP ? idx-1 : idx+1, q2i = hasP ? idx-2 : idx+2;
          if(qi < 0 || qi >= snap.length || q2i < 0 || q2i >= snap.length) return;
          const q = snap[qi], q2 = snap[q2i];
          if(Math.abs(q - q2) > 45*DAY) return;
          if(Math.abs(t - q) <= 60*DAY) return;
          lo = hi = q;
        }
        const y = e.d.getFullYear(), mo = e.d.getMonth(), dy = e.d.getDate();
        const cands = new Map();
        const add = (dt) => { if(dt && !isNaN(dt) && dt.getTime() !== t && dt.getFullYear() >= 2000) cands.set(dt.getTime(), dt); };
        for(let m2=0; m2<12; m2++){ const dt = new Date(y, m2, dy); if(dt.getMonth() === m2) add(dt); }          // 月份打錯
        if(dy <= 12){ const dt = new Date(y, dy-1, mo+1); if(dt.getMonth() === dy-1) add(dt); }                  // 日、月對調
        for(let k=-3; k<=3; k++){ const dt = new Date(y+k, mo, dy); if(dt.getMonth() === mo) add(dt); }          // 年份打錯
        add(nearestYear({ day: dy, month: mo+1 }, new Date((lo+hi)/2)));                                         // 換成鄰近欄位的年份
        const tol = interior ? 3*DAY : 30*DAY;
        let ok = Array.from(cands.values()).filter(c => { const tc = c.getTime(); const dd = tc < lo ? lo - tc : (tc > hi ? tc - hi : 0); return dd <= tol; });
        const med = orderMedianOfCol(e.c);
        if(med !== null){
          const dOrig = Math.abs(t - med) / DAY;
          ok = ok.filter(c => { const dc = Math.abs(c.getTime() - med) / DAY; return dc <= 200 && dc <= dOrig + 7; });
          ok.sort((a,b) => Math.abs(a.getTime() - med) - Math.abs(b.getTime() - med));
          if(ok.length > 1 && Math.abs(Math.abs(ok[0].getTime() - med) - Math.abs(ok[1].getTime() - med)) < 3*DAY) return; // 不確定是哪一個，不猜
        } else if(ok.length !== 1){ return; }
        if(ok.length === 0) return;
        const nb = (lo === hi) ? fmtDateShort(new Date(lo)) : `${fmtDateShort(new Date(lo))}～${fmtDateShort(new Date(hi))}`;
        fixes.push({ e, cand: ok[0], nb });
      });
      fixes.forEach(({ e, cand, nb }) => { e.origD = e.d; e.d = cand; e.inferred = true; e.fixType = 'outlier'; e.nbText = nb; });
    }
    // 完全無法辨識的表頭（例如 18-08-1900）：前後兩欄的日期很接近（14 天內），而且這一欄出貨所對應的訂單日期
    // 落在它們之間（誤差 7 天內），就用訂單日期推定；沒有把握就維持警告
    entries.forEach((e, i) => {
      if(e.d || IGNORED_SHIP_HEADERS.some(k => e.text.includes(k))) return;
      let prev = null, next = null;
      for(let k=i-1; k>=0; k--){ if(entries[k].d){ prev = entries[k].d.getTime(); break; } }
      for(let k=i+1; k<entries.length; k++){ if(entries[k].d){ next = entries[k].d.getTime(); break; } }
      if(prev === null || next === null) return;
      const DAY = 86400000;
      if(Math.abs(prev - next) > 14*DAY) return;
      const med = orderMedianOfCol(e.c);
      if(med === null) return;
      const lo = Math.min(prev, next), hi = Math.max(prev, next);
      if(med < lo - 7*DAY || med > hi + 7*DAY) return;
      const t = Math.min(hi, Math.max(lo, med));
      const d0 = new Date(t);
      e.d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate());
      e.inferred = true; e.fixType = 'evidence';
      e.nbText = (lo === hi) ? fmtDateShort(new Date(lo)) : `${fmtDateShort(new Date(lo))}～${fmtDateShort(new Date(hi))}`;
    });
    // 交叉驗證：出貨日期通常在訂單日期之後不久。拿「這一欄出貨所對應的訂單日期」的中位數來檢查推定結果——
    // 如果推定的日期離它超過 200 天，而換成原始表頭日期、或前一年／後一年就吻合，就改用吻合的那個
    // （避免前後欄本身不可靠，或欄位剛好放錯位置時，把原本正確的表頭改錯）
    {
      const DAY = 86400000;
      entries.forEach(e => {
        if(!e.d || !e.inferred) return;
        const med = orderMedianOfCol(e.c);
        if(med === null) return;
        const dist = (d) => Math.abs(d.getTime() - med) / DAY;
        if(dist(e.d) <= 200) return;
        const alts = [];
        if(e.origD) alts.push(e.origD);
        [-1, 1].forEach(k => { const a = new Date(e.d.getFullYear()+k, e.d.getMonth(), e.d.getDate()); if(a.getMonth() === e.d.getMonth()) alts.push(a); });
        const best = alts.map(a => ({ a, dd: dist(a) })).filter(x => x.dd <= 200).sort((x,y) => x.dd - y.dd)[0];
        if(!best) return;
        if(e.origD && best.a.getTime() === e.origD.getTime()){ e.d = e.origD; e.inferred = false; e.fixType = null; } // 原始表頭才是對的：還原，不算修正
        else { e.d = best.a; e.evidenceAdj = true; }
      });
    }
    entries.forEach(e => {
      if(!e.d || !e.fixType) return;
      const gapDays = e.origD ? Math.abs(e.origD - e.d) / 86400000 : 0;
      const gapText = gapDays >= 300 ? `約 ${Math.max(1, Math.round(gapDays/365))} 年` : (gapDays >= 45 ? `約 ${Math.round(gapDays/30)} 個月` : `${Math.round(gapDays)} 天`);
      const why = e.fixType === 'yearTypo' ? '年份格式異常，已依前後欄日期推定'
        : (e.fixType === 'repair' ? '日或月多打了數字，已依前後欄日期判斷'
        : (e.fixType === 'evidence' ? `這不是合理的日期；前後欄是 ${e.nbText}，已對照這一欄的訂單日期推定`
        : `日期格式本身沒問題，但前後欄是 ${e.nbText}，跟這一欄差了${gapText}，疑似年份或月份打錯，已改成與前後欄相符的日期`));
      autoFixNotes.push(`已自動修正表頭「${e.text}」→ ${fmtDateShort(e.d)}（${why}${e.evidenceAdj ? '，並對照訂單日期調整' : ''}；建議修正 Excel 原始表頭）`);
    });
    entries.forEach(e => {
      if(e.d){
        shipCols.push({ idx:e.c, dateObj:e.d, monthKey:`${e.d.getFullYear()}-${String(e.d.getMonth()+1).padStart(2,'0')}`, dateStr: fmtDateShort(e.d),
          headerText: e.inferred ? `${e.text}（${e.d.getFullYear()}年）` : ((headerRaw[e.c] instanceof Date) ? fmtDateShort(e.d) : e.text),
          colLetter: colLetter(e.c) });
      } else if(!IGNORED_SHIP_HEADERS.some(k => e.text.includes(k))){
        unparsedHeaders.push(e.text);
      }
    });
  }

  // 每個出貨欄的表頭日期，跟前後欄的日期順序是否吻合（用來判斷「出貨早於訂單很多」是表頭打錯，還是訂單日期打錯）
  {
    let desc = 0, asc = 0;
    for(let k=1; k<shipCols.length; k++){
      if(shipCols[k].dateObj < shipCols[k-1].dateObj) desc++;
      else if(shipCols[k].dateObj > shipCols[k-1].dateObj) asc++;
    }
    const dir = desc >= asc ? -1 : 1; // -1：左邊較新（新到舊）
    const TOL = 7*86400000;
    shipCols.forEach((sc, k) => {
      const l = k > 0 ? shipCols[k-1].dateObj.getTime() : null;
      const r = k < shipCols.length-1 ? shipCols[k+1].dateObj.getTime() : null;
      const t = sc.dateObj.getTime();
      const okL = l === null || (dir < 0 ? t <= l + TOL : t >= l - TOL);
      const okR = r === null || (dir < 0 ? t >= r - TOL : t <= r + TOL);
      sc.consistent = okL && okR;
    });
  }

  const warnings = [];
  if(colDivider < 0) warnings.push('找不到「////////」分隔線，出貨紀錄全部沒有讀到（業績會是 0）');
  else if(shipCols.length === 0) warnings.push('分隔線後面沒有可辨識的出貨日期欄位，出貨紀錄全部沒有讀到');
  autoFixNotes.slice(0,5).forEach(n => warnings.push(n));
  if(autoFixNotes.length > 5) warnings.push(`…另有 ${autoFixNotes.length-5} 個表頭也已自動修正`);
  if(inferFallbackCount > 0) warnings.push(`有 ${inferFallbackCount} 欄表頭沒有年份（例如 ${inferFallbackSample}），前後欄也沒有可參照的日期，暫以「今天以前最近一次」推定年份，請確認`);
  if(unparsedHeaders.length > 0) warnings.push(`分隔線後有 ${unparsedHeaders.length} 欄表頭無法辨識為日期（${unparsedHeaders.slice(0,3).join('、')}${unparsedHeaders.length>3?'…':''}），那幾欄的出貨沒有計入`);

  const orders = [];
  const shipments = [];
  for(let i=headerRowIdx+1;i<rows.length;i++){
    const row = rows[i];
    const code = colCode>=0 ? String(row[colCode]||'').trim() : '';
    const name = colName>=0 ? String(row[colName]||'').trim() : '';
    if(!code && !name) continue;
    // 合計／小計列不是真正的訂單，否則營收會被重複計算
    if(/^\s*(合計|合计|總計|总计|小計|小计|total|subtotal|sub-total|tổng)/i.test(name) || /^\s*(合計|合计|總計|总计|小計|小计|total|subtotal|sub-total|tổng)/i.test(code)) continue;
    const price = colPrice>=0 ? parseFloat(String(row[colPrice]).replace(/,/g,'')) || 0 : 0;
    const qty   = colQty>=0 ? parseFloat(String(row[colQty]).replace(/,/g,'')) || 0 : 0;
    const owed  = colOwed>=0 ? parseFloat(String(row[colOwed]).replace(/,/g,'')) || 0 : 0;
    const rawDate = colDate>=0 ? row[colDate] : '';
    const dateObj = toDateObj(rawDate);
    const monthKey = dateObj ? `${dateObj.getFullYear()}-${String(dateObj.getMonth()+1).padStart(2,'0')}` : null;
    const date = dateObj ? fmtDateShort(dateObj) : String(rawDate||'').trim();
    const rowKey = `${code}|${name}|${dateObj ? fmtISO(dateObj) : ''}|${qty}|${price}`; // 同一列訂單的識別碼（日期修正用）

    // 出貨欄位的解析獨立於「這一列訂數量／還欠是否為0」，避免訂數量填0但實際有出貨紀錄的列被整列漏掉
    let lastShipDateObj = null; // 這一列訂單最後一次出貨的日期，用來算「停滯天數」
    for(const sc of shipCols){
      const raw = row[sc.idx];
      if(raw === '' || raw === null || raw === undefined) continue;
      const shipQty = parseFloat(String(raw).replace(/,/g,''));
      if(!shipQty || shipQty <= 0) continue;
      if(sc.dateObj && (!lastShipDateObj || sc.dateObj > lastShipDateObj)) lastShipDateObj = sc.dateObj;
      shipments.push({
        code, name, price,
        qty: shipQty,
        amount: price * shipQty,
        date: sc.dateStr,
        dateObj: sc.dateObj,
        monthKey: sc.monthKey,
        orderDateObj: dateObj, headerText: sc.headerText, headerConsistent: sc.consistent !== false,
        colLetter: sc.colLetter, rowNo: i+1, rowKey
      });
    }

    // 數量跟還欠都是0，代表這一列本身不是真正的訂單列（可能是合併儲存格造成的殘留列），不列入「待出貨清單」的訂單資料
    // （上面的出貨欄位已經解析完成，不受影響）
    if(qty === 0 && owed === 0) continue;

    orders.push({ code, name, price, qty, owed, date, monthKey, dateObj, lastShipDateObj, rowKey, rowNo: i+1 });
  }
  return { orders, shipments, warnings };
}

/* 將儲存格原始值（可能是 Date 物件／Excel 序號／文字字串）統一轉成 Date 物件，失敗回傳 null */
function toDateObjRaw(raw){
  if(raw === null || raw === undefined || raw === '') return null;
  const mk = (y, mo, d) => (mo < 1 || mo > 12 || d < 1 || d > 31) ? null : new Date(y, mo-1, d);
  if(raw instanceof Date){
    if(isNaN(raw)) return null;
    // SheetJS 的 Date 在部分時區會有秒級偏移（例如變成前一天 23:59:xx），加 6 小時再取日期來校正
    const t = new Date(raw.getTime() + 6*3600*1000);
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  }
  if(typeof raw === 'number'){
    if(raw < 20000 || raw > 80000) return null; // 不像 Excel 日期序號的數字不當日期
    const d = new Date(Math.round((Math.floor(raw) - 25569) * 86400000));
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  }
  const str = String(raw).trim();
  // 年在前：2026/01/05、2026-01-05
  let m = str.match(/(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
  if(m) return mk(+m[1], +m[2], +m[3]);
  // 日/月/年：05/01/2026、5-1-26
  m = str.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})(?!\d)/);
  if(m){
    let yr = +m[3];
    if(yr < 100) yr += 2000;
    return mk(yr, +m[2], +m[1]);
  }
  return null;
}

// 年份小於 2000 的一律當作無法辨識（Excel 裡的小數字，例如 220，格式化成日期會變成 1900 年，不是真正的日期）
function toDateObj(raw){
  const d = toDateObjRaw(raw);
  return (d && d.getFullYear() >= 2000) ? d : null;
}

function fmtISO(d){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function parseISO(str){
  const m = String(str||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m) return null;
  const d = new Date(+m[1], +m[2]-1, +m[3]);
  return isNaN(d) ? null : d;
}
function monthKeyOf(d){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; }
function colLetter(i){
  let n = i + 1, out = '';
  while(n > 0){ const m = (n-1) % 26; out = String.fromCharCode(65+m) + out; n = Math.floor((n-1)/26); }
  return out;
}

function monthLabel(key){
  const [y,m] = key.split('-');
  return `${y}年${m}月`;
}

function switchPeriodTab(mode){
  document.getElementById('tabCalendar').classList.toggle('active', mode==='calendar');
  document.getElementById('tabRolling').classList.toggle('active', mode==='rolling');
  document.getElementById('calendarGrid').style.display = mode==='calendar' ? 'grid' : 'none';
  document.getElementById('rollingGrid').style.display = mode==='rolling' ? 'grid' : 'none';
}

// 產品備貨分析的日曆制／移動天數制切換：每個產品列都同時渲染了兩組數字（.qty-calendar / .qty-rolling），
// 切換分頁只是show/hide，不用重新渲染整個清單
function switchQtyPeriodTab(mode){
  document.getElementById('tabQtyCalendar').classList.toggle('active', mode==='calendar');
  document.getElementById('tabQtyRolling').classList.toggle('active', mode==='rolling');
  document.getElementById('stockList').classList.toggle('qty-mode-calendar', mode==='calendar');
  document.getElementById('stockList').classList.toggle('qty-mode-rolling', mode==='rolling');
}

// 產品搜尋框：依品名／代碼即時篩選，符合的類別群組整個保留，完全沒符合的類別群組整個隱藏
function filterStockList(query){
  const q = String(query||'').trim().toLowerCase();
  const groups = document.querySelectorAll('#stockList .cat-group');
  groups.forEach(group => {
    let anyVisible = false;
    group.querySelectorAll('.stock-row').forEach(row => {
      const match = !q || (row.getAttribute('data-search') || '').includes(q);
      row.style.display = match ? '' : 'none';
      if(match) anyVisible = true;
    });
    group.style.display = anyVisible ? '' : 'none';
  });
}

function switchMainTab(mode){
  document.getElementById('mainTabRevenue').classList.toggle('active', mode==='revenue');
  document.getElementById('mainTabQty').classList.toggle('active', mode==='qty');
  document.getElementById('mainTabSettings').classList.toggle('active', mode==='settings');
  document.getElementById('panelRevenue').style.display = mode==='revenue' ? 'block' : 'none';
  document.getElementById('panelQty').style.display = mode==='qty' ? 'block' : 'none';
  document.getElementById('panelSettings').style.display = mode==='settings' ? 'block' : 'none';
  if(mode==='settings') renderSettingsPanel();
}

function fmtInt(n){ return Math.round(n).toLocaleString('zh-Hant'); }
// 單價：整數照舊，有小數時保留到小數點後 2 位，避免 2.8→3.2 被四捨五入成 3→3
function fmtPrice(n){ return Number.isInteger(n) ? fmtInt(n) : Number(n).toLocaleString('zh-Hant', {maximumFractionDigits:2}); }

function fmtDateShort(d){
  return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
}

function render(shipments, orders, isAggregate){
  lastData = { shipments, orders, isAggregate }; // 保留原始資料；修正只在下面這份副本上套用
  { const fx = applyDateFixes(shipments, orders); shipments = fx.shipments; orders = fx.orders; }
  renderDateReview(shipments);
  const pending = orders.filter(i => i.owed > 0);
  const pendingQty = pending.reduce((s,i)=>s+i.owed,0);

  document.getElementById('pendingCount').textContent = pending.length;
  document.getElementById('pendingQtySub').textContent = `合計還欠 ${fmtInt(pendingQty)} 公斤`;

  /* ---- 資料涵蓋範圍：顯示最早一筆有日期的出貨紀錄，方便判斷資料是不是被搬走了一部分 ---- */
  const datedItems = shipments.filter(i => i.dateObj);
  const dataRangeEl = document.getElementById('dataRange');
  if(datedItems.length === 0){
    dataRangeEl.textContent = '';
  } else {
    const earliest = datedItems.reduce((min,i) => i.dateObj < min ? i.dateObj : min, datedItems[0].dateObj);
    const inactiveN = isAggregate ? CUSTOMERS.filter(c => !c.isAggregate && isCustomerInactive(c)).length : 0;
    dataRangeEl.textContent = `資料涵蓋：${earliest.getFullYear()}年${earliest.getMonth()+1}月起` + (inactiveN > 0 ? `（不含 ${inactiveN} 家已停止合作客戶）` : '');
  }

  /* ---- 各客戶業績排行（僅在「全部客戶總覽」模式顯示）---- */
  const customerBreakdownEl = document.getElementById('customerBreakdown');
  if(isAggregate){
    const byCustomer = {};
    shipments.forEach(i => {
      const label = i.customerLabel || '未知客戶';
      if(!byCustomer[label]) byCustomer[label] = { total:0, thisMonth:0 };
      byCustomer[label].total += i.amount;
    });
    const nowRef = new Date();
    shipments.forEach(i => {
      if(i.dateObj && i.dateObj.getFullYear()===nowRef.getFullYear() && i.dateObj.getMonth()===nowRef.getMonth()){
        const label = i.customerLabel || '未知客戶';
        byCustomer[label].thisMonth += i.amount;
      }
    });
    const rows = Object.entries(byCustomer).sort((a,b) => b[1].total - a[1].total);
    customerBreakdownEl.style.display = 'block';
    customerBreakdownEl.innerHTML = `
      <div class="section-title">
        <span class="num">00</span>
        <h2>各客戶業績排行</h2>
        <span class="count">${rows.length} 家</span>
      </div>
      <div class="ledger">
        ${rows.map(([label, v]) => `
          <div class="ledger-row">
            <div><div class="r-name">${escapeHtml(label)}</div></div>
            <div class="r-qty">${fmtInt(v.total)} đ</div>
            <div class="chop done">本月 ${fmtInt(v.thisMonth)} đ</div>
            <div class="r-date"></div>
          </div>
        `).join('')}
      </div>
    `;
    // 依業績排行的順序，重新排列客戶下拉選單（讓最常用/業績最高的客戶排在前面，方便切換）
    reorderCustomerSelect(rows.map(([label]) => label));
  } else {
    customerBreakdownEl.style.display = 'none';
    customerBreakdownEl.innerHTML = '';
  }

  /* ---- 業績週期比較：日曆制 vs 移動天數制（以出貨為準）---- */
  const today = new Date();
  today.setHours(23,59,59,999);
  const withDate = shipments.filter(i => i.dateObj);

  // 日曆制：本月／本季／本年
  const curY = today.getFullYear(), curM = today.getMonth(); // 0-based
  const curQ = Math.floor(curM/3);
  const sumIf = (pred) => withDate.filter(pred).reduce((s,i)=>s+i.amount,0);

  const monthTotal = sumIf(i => i.dateObj.getFullYear()===curY && i.dateObj.getMonth()===curM);
  const quarterTotal = sumIf(i => i.dateObj.getFullYear()===curY && Math.floor(i.dateObj.getMonth()/3)===curQ);
  const yearTotal = sumIf(i => i.dateObj.getFullYear()===curY);

  // 去年同期比較，抓淡旺季用
  // 去年同期＝去年「同月同日以前」，跟今年的「至今」對齊，避免拿半個月去比整個月
  const lyCutoff = new Date(curY-1, today.getMonth(), today.getDate(), 23,59,59,999);
  const lyMonthTotal = sumIf(i => i.dateObj.getFullYear()===curY-1 && i.dateObj.getMonth()===curM && i.dateObj<=lyCutoff);
  const lyQuarterTotal = sumIf(i => i.dateObj.getFullYear()===curY-1 && Math.floor(i.dateObj.getMonth()/3)===curQ && i.dateObj<=lyCutoff);
  const lyYearTotal = sumIf(i => i.dateObj.getFullYear()===curY-1 && i.dateObj<=lyCutoff);

  // 上個月（跟去年同月比較，抓淡旺季用）
  const pmDate = new Date(curY, curM-1, 1);
  const pmY = pmDate.getFullYear(), pmM = pmDate.getMonth();
  const lastMonthTotal = sumIf(i => i.dateObj.getFullYear()===pmY && i.dateObj.getMonth()===pmM);
  const lyLastMonthTotal = sumIf(i => i.dateObj.getFullYear()===pmY-1 && i.dateObj.getMonth()===pmM);

  const yoyHtml = (curVal, lyVal) => {
    if(lyVal === 0){
      return curVal > 0 ? '<div class="p-yoy flat">去年同期無資料</div>' : '';
    }
    const diff = curVal - lyVal;
    const pct = diff / lyVal * 100;
    const dir = pct > 0 ? 'up' : (pct < 0 ? 'down' : 'flat');
    const arrow = pct > 0 ? '▲' : (pct < 0 ? '▼' : '—');
    return `<div class="p-yoy ${dir}">${arrow} ${Math.abs(pct).toFixed(0)}% 較去年同期</div>`;
  };

  const calendarGrid = document.getElementById('calendarGrid');
  calendarGrid.innerHTML = `
    <div class="period-card"><div class="p-label">上月</div><div class="p-amount mono">${fmtInt(lastMonthTotal)} đ</div><div class="p-sub">${pmY}年${pmM+1}月</div>${yoyHtml(lastMonthTotal, lyLastMonthTotal)}</div>
    <div class="period-card"><div class="p-label">本月</div><div class="p-amount mono">${fmtInt(monthTotal)} đ</div><div class="p-sub">${curY}年${curM+1}月</div>${yoyHtml(monthTotal, lyMonthTotal)}</div>
    <div class="period-card"><div class="p-label">本季</div><div class="p-amount mono">${fmtInt(quarterTotal)} đ</div><div class="p-sub">${curY}年第${curQ+1}季</div>${yoyHtml(quarterTotal, lyQuarterTotal)}</div>
    <div class="period-card"><div class="p-label">本年</div><div class="p-amount mono">${fmtInt(yearTotal)} đ</div><div class="p-sub">${curY}年全年</div>${yoyHtml(yearTotal, lyYearTotal)}</div>
  `;

  // 移動天數制：近30/90/180/365天（以今天為基準往回推）
  const daysAgo = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (n-1)); // 含今天共 n 天
    d.setHours(0,0,0,0);
    return d;
  };
  const rollingWindows = [ [30,'近30天'], [90,'近90天'], [180,'近180天'], [365,'近365天'] ];
  const rollingGrid = document.getElementById('rollingGrid');
  rollingGrid.innerHTML = rollingWindows.map(([n,label]) => {
    const from = daysAgo(n);
    const total = sumIf(i => i.dateObj >= from && i.dateObj <= today);
    return `<div class="period-card"><div class="p-label">${label}</div><div class="p-amount mono">${fmtInt(total)} đ</div><div class="p-sub">${fmtDateShort(from)} 起</div></div>`;
  }).join('');

  // 本月業績卡（沿用月度比較，維持在頂部 hero）
  document.getElementById('monthRevenue').innerHTML = fmtInt(monthTotal) + '<small>đ</small>';
  const prevMonthDate = new Date(curY, curM-1, 1);
  // 上月「同日以前」，跟本月至今對齊
  const prevDim = new Date(curY, curM, 0).getDate();
  const prevCut = new Date(curY, curM-1, Math.min(today.getDate(), prevDim), 23,59,59,999);
  const prevMonthTotal = sumIf(i => i.dateObj.getFullYear()===prevMonthDate.getFullYear() && i.dateObj.getMonth()===prevMonthDate.getMonth() && i.dateObj<=prevCut);
  if(prevMonthTotal > 0 || monthTotal > 0){
    const diff = monthTotal - prevMonthTotal;
    const pct = prevMonthTotal !== 0 ? (diff/prevMonthTotal*100) : 0;
    const dir = diff > 0 ? 'up' : (diff < 0 ? 'down' : 'flat');
    const arrow = diff > 0 ? '▲' : (diff < 0 ? '▼' : '—');
    document.getElementById('momSub').innerHTML =
      prevMonthTotal !== 0
        ? `<span class="mom-chip ${dir}">${arrow} ${Math.abs(pct).toFixed(1)}%</span> 較上月同期`
        : '上月無資料可比較';
  } else {
    document.getElementById('momSub').textContent = '本月尚無訂單資料';
  }

  /* ---- 月度業績走勢（以出貨月份計算）---- */
  const monthMap = {};
  shipments.forEach(i => {
    if(!i.monthKey) return;
    monthMap[i.monthKey] = (monthMap[i.monthKey] || 0) + i.amount;
  });
  const monthKeys = Object.keys(monthMap).sort(); // 由舊到新
  const curKey = `${curY}-${String(curM+1).padStart(2,'0')}`;
  const trendListEl = document.getElementById('trendList');
  document.getElementById('trendMonthCount').textContent = monthKeys.length + ' 個月';

  if(monthKeys.length === 0){
    trendListEl.innerHTML = '<div class="empty">找不到可辨識的訂單日期，暫無法統計月度走勢</div>';
    document.getElementById('trendToggleBtn').style.display = 'none';
    trendExpanded = false;
  } else {
    const maxAmount = Math.max(...monthKeys.map(k => monthMap[k]));

    // 由新到舊全部渲染，超過 6 個月的部分先隱藏，靠「顯示更早的月份」按鈕展開
    const allMonths = monthKeys.slice().reverse();
    trendListEl.innerHTML = allMonths.map((key, idx) => {
      const amt = monthMap[key];
      const barPct = maxAmount > 0 ? Math.max(4, Math.round(amt / maxAmount * 100)) : 0;
      const prevIdx = monthKeys.indexOf(key) - 1;
      let changeHtml = '<span class="t-change flat">—</span>';
      if(prevIdx >= 0){
        const prevAmt = key === curKey ? prevMonthTotal : monthMap[monthKeys[prevIdx]]; // 本月至今對上月同期
        const d = amt - prevAmt;
        const p = prevAmt !== 0 ? (d/prevAmt*100) : 0;
        const dir = d > 0 ? 'up' : (d < 0 ? 'down' : 'flat');
        const arrow = d > 0 ? '▲' : (d < 0 ? '▼' : '—');
        changeHtml = `<span class="t-change ${dir}">${arrow} ${Math.abs(p).toFixed(0)}%</span>`;
      }
      // 去年同月比較（抓淡旺季用）
      const [yy, mm] = key.split('-');
      const yoyKey = `${parseInt(yy,10)-1}-${mm}`;
      let yoyHtmlRow = '';
      if(monthMap[yoyKey] !== undefined){
        const lyAmt = key === curKey ? lyMonthTotal : monthMap[yoyKey]; // 本月至今對去年同期
        const d2 = amt - lyAmt;
        const p2 = lyAmt !== 0 ? (d2/lyAmt*100) : 0;
        const dir2 = d2 > 0 ? 'up' : (d2 < 0 ? 'down' : 'flat');
        const arrow2 = d2 > 0 ? '▲' : (d2 < 0 ? '▼' : '—');
        yoyHtmlRow = `<span class="t-yoy ${dir2}">${key === curKey ? '去年同期' : '去年同月'} ${arrow2}${Math.abs(p2).toFixed(0)}%</span>`;
      }
      return `
        <div class="trend-row ${key===curKey ? 'is-current' : ''} ${idx>=6 ? 'trend-extra' : ''}" ${idx>=6 ? 'style="display:none;"' : ''}>
          <div class="t-month">${monthLabel(key)}</div>
          <div class="t-bar-track"><div class="t-bar-fill" style="width:${barPct}%"></div></div>
          <div class="t-amount">${fmtInt(amt)} đ</div>
          <div>${changeHtml}${yoyHtmlRow}</div>
        </div>
      `;
    }).join('');

    const trendToggleBtn = document.getElementById('trendToggleBtn');
    trendExpanded = false;
    if(allMonths.length > 6){
      trendToggleBtn.style.display = 'block';
      trendToggleBtn.textContent = '顯示更早的月份 ▾';
    } else {
      trendToggleBtn.style.display = 'none';
    }
  }

  /* ---- 產品備貨分析：依產品分類彙整全期月均、近7天、近30天動態（以出貨為準） ---- */
  const productMap = {};
  // 關鍵字強制合併：品名只要含有這些關鍵字，不管代碼、不管關鍵字後面接什麼字，一律視為同一產品
  // （常見情境：同一款產品被不同人用各種簡寫/代號記錄，光靠品名/代碼/單價比對抓不出來，直接用關鍵字兜底）
  // 之後遇到類似狀況，直接在陣列裡加一個字串就好
  const KEYWORD_MERGE_RULES = ['SODIUM HYDROSULPHITE'];
  // 單一客戶品名合併規則：跟上面的 KEYWORD_MERGE_RULES 不同，這個只在「同一個客戶」自己的資料範圍內生效，
  // 不會影響到其他客戶（用 customerLabel 當 key 查表）
  const CUSTOMER_NAME_MERGE_RULES = {};
  CUSTOMERS.forEach(c => { if(c.nameMergeRules) CUSTOMER_NAME_MERGE_RULES[c.label] = c.nameMergeRules; });

  const getPM = (code, name, customerLabel) => {
    const upperName = String(name||'').toUpperCase();
    // 比對關鍵字時先把空格全部拿掉再比，避免同一個化學品因為「HYDRO SULPHITE」vs「HYDROSULPHITE」
    // 這種空格打法差異，或未來類似的空格差異，就漏掉合併
    const normalizedName = upperName.replace(/\s+/g, '');
    const norm = s => String(s).replace(/\s+/g, '');
    const keywordHit = KEYWORD_MERGE_RULES.find(kw => normalizedName.includes(norm(kw)));
    const customerKeywords = CUSTOMER_NAME_MERGE_RULES[customerLabel];
    const customerKeywordHit = !keywordHit && customerKeywords ? customerKeywords.find(kw => normalizedName.includes(norm(kw))) : null;
    const baseKey = keywordHit || customerKeywordHit || code || name;
    if(!baseKey) return null;
    // 代碼是客戶內部編號，不是我們公司統一的代碼，不同客戶完全可能剛好用到同一個代碼代表不同產品，
    // 所以除了「關鍵字強制合併」這種明確指定要跨客戶合併的規則以外，key 一律加上客戶名稱隔開，
    // 避免不同客戶的資料因為代碼巧合而被誤判成同一產品、悄悄加在一起
    // （customerKeywordHit 本來就只限定同一客戶，所以一樣要加客戶名稱；只有全域 keywordHit 才不加）
    const key = keywordHit ? baseKey : `${customerLabel || '__unknown__'}::${baseKey}`;
    if(!productMap[key]) productMap[key] = {
      code, name, totalQty:0, owed:0, months:new Set(), recent7Qty:0, recent30Qty:0,
      monthQty:0, quarterQty:0, yearQty:0, lastMonthQty:0, lyMonthQty:0, lyQuarterQty:0, lyYearQty:0, lyLastMonthQty:0,
      latestPrice:0, latestPriceDate:null, latestNameDate:null, orderCount:0, firstDate:null, lastDate:null,
      priceHistory:[], priceMissingCount:0, priceMissingQty:0,
      // 下單面（跟出貨面分開追蹤，用來判斷「近30天無下單」）
      orderMonths:new Set(), orderDates:new Set(), recentOrder30Qty:0, firstOrderDate:null, lastOrderDate:null,
      customerLabels:new Set()
    };
    const pm = productMap[key];
    if(!pm.code && code) pm.code = code; // 補上第一次沒抓到、但後面出現的代碼
    return pm;
  };
  const sevenDaysAgo = new Date(today); sevenDaysAgo.setDate(sevenDaysAgo.getDate()-6); sevenDaysAgo.setHours(0,0,0,0);
  const thirtyDaysAgo = new Date(today); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate()-29); thirtyDaysAgo.setHours(0,0,0,0);
  // 用量／全期月均／近7天／近30天／目前單價：全部以「實際出貨」計算
  withDate.forEach(i => {
    const pm = getPM(i.code, i.name, i.customerLabel);
    if(!pm) return;
    pm.totalQty += i.qty;
    pm.months.add(i.monthKey);
    if(i.customerLabel) pm.customerLabels.add(i.customerLabel);
    if(!pm.firstDate || i.dateObj < pm.firstDate) pm.firstDate = i.dateObj;
    if(!pm.lastDate || i.dateObj > pm.lastDate) pm.lastDate = i.dateObj;
    if(i.dateObj >= sevenDaysAgo && i.dateObj <= today) pm.recent7Qty += i.qty;
    if(i.dateObj >= thirtyDaysAgo && i.dateObj <= today) pm.recent30Qty += i.qty;
    // 日曆制：本月／本季／本年（跟業績金額那邊用同一套 curY/curM/curQ 基準）
    const iY = i.dateObj.getFullYear(), iM = i.dateObj.getMonth(), iQ = Math.floor(iM/3);
    if(iY===curY && iM===curM) pm.monthQty += i.qty;
    if(iY===curY && iQ===curQ) pm.quarterQty += i.qty;
    if(iY===curY) pm.yearQty += i.qty;
    // 去年同期，用來算日曆制那邊的年增/年減
    if(iY===curY-1 && iM===curM && i.dateObj<=lyCutoff) pm.lyMonthQty += i.qty;
    if(iY===curY-1 && iQ===curQ && i.dateObj<=lyCutoff) pm.lyQuarterQty += i.qty;
    if(iY===curY-1 && i.dateObj<=lyCutoff) pm.lyYearQty += i.qty;
    // 上個月（跟去年同月比較）
    if(iY===pmY && iM===pmM) pm.lastMonthQty += i.qty;
    if(iY===pmY-1 && iM===pmM) pm.lyLastMonthQty += i.qty;
  });
  // 還欠數量／訂單筆數：維持看訂單本身（跟出貨無關，這部分邏輯不變）
  orders.forEach(i => {
    const pm = getPM(i.code, i.name, i.customerLabel);
    if(!pm) return;
    pm.owed += i.owed;
    pm.orderCount += 1;
    if(i.qty > 0 && i.price === 0){
      pm.priceMissingCount += 1;
      pm.priceMissingQty += i.qty;
    }
    if(i.customerLabel) pm.customerLabels.add(i.customerLabel);
    if(i.dateObj){
      pm.orderMonths.add(i.monthKey);
      pm.orderDates.add(i.dateObj.getTime());
      if(!pm.firstOrderDate || i.dateObj < pm.firstOrderDate) pm.firstOrderDate = i.dateObj;
      if(!pm.lastOrderDate || i.dateObj > pm.lastOrderDate) pm.lastOrderDate = i.dateObj;
      if(i.dateObj >= thirtyDaysAgo && i.dateObj <= today) pm.recentOrder30Qty += i.qty;
      // 品名／單價都用「訂單日期最新的那一筆」判斷，而不是出貨日期——
      // 出貨常常會因為物流集中出貨而延後或跟別筆訂單撞同一天，用出貨日期來判斷「目前單價」可能讓舊訂單的價格贏過真正最新下單的價格；
      // 訂單日期才是「這個價格是什麼時候談定的」唯一可靠依據
      if(!pm.latestNameDate || i.dateObj > pm.latestNameDate){
        if(i.name) pm.name = i.name;
        pm.latestNameDate = i.dateObj;
      }
      if(i.price > 0 && (!pm.latestPriceDate || i.dateObj > pm.latestPriceDate)){
        pm.latestPrice = i.price;
        pm.latestPriceDate = i.dateObj;
      }
      if(i.price > 0) pm.priceHistory.push({ price: i.price, time: i.dateObj.getTime() });
    }
  });

  /* ---- 自動合併疑似誤植的代碼：比對「品名／代碼／單價」三項，符合2項以上視為同一產品 ---- */
  // 只保留有實際出貨紀錄的產品才進行用量分析（純訂單、還沒出過貨的產品沒有可分析的用量趨勢，
  // 但還是會透過「待出貨清單」單獨呈現，不會遺漏）
  let rawProducts = Object.values(productMap).filter(p => p.firstDate && p.lastDate);
  const normName = (n) => String(n||'').trim().toUpperCase().replace(/\s+/g,' ').replace(/\s+BS$/,'');
  const parent = rawProducts.map((_,i) => i);
  function find(x){ while(parent[x] !== x){ parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
  function union(a,b){ const ra=find(a), rb=find(b); if(ra!==rb) parent[ra]=rb; }

  for(let i=0;i<rawProducts.length;i++){
    for(let j=i+1;j<rawProducts.length;j++){
      const a = rawProducts[i], b = rawProducts[j];
      // 兩邊是否曾經是同一個客戶：代碼是客戶內部編號，只有「同一客戶」內代碼相符才有意義；
      // 不同客戶剛好用了同一個代碼純屬巧合，不能拿來當作「是同一產品」的證據
      let sameCustomer = false;
      for(const l of a.customerLabels){ if(b.customerLabels.has(l)){ sameCustomer = true; break; } }
      if(sameCustomer && a.code && b.code && a.code === b.code) continue; // 同客戶內代碼都有填且完全相同才跳過；兩邊代碼都空白時不能算「相同」，要繼續往下比對品名
      const nameMatch = normName(a.name) === normName(b.name) && normName(a.name) !== '';
      const codeMatch = sameCustomer && a.code && b.code && a.code.toUpperCase() === b.code.toUpperCase(); // 完全相符（僅忽略大小寫），非相似度比對；且僅同客戶內採信
      const priceMatch = a.latestPrice > 0 && b.latestPrice > 0 && a.latestPrice === b.latestPrice; // 完全相等，不做容許誤差
      const matchCount = [nameMatch, codeMatch, priceMatch].filter(Boolean).length;
      // 只要「至少一邊」沒有代碼可以比對，代碼缺席不代表「不是同一產品」，只是那筆資料沒登記代碼而已；
      // 這時品名完全相符（已忽略常見的bs結尾差異）就是足夠強的訊號，不用硬湊到2項（這條不牽涉代碼比對，跨客戶也適用）
      const missingCodeOnOneSide = !a.code || !b.code;
      // matchCount>=2 這條路徑一定要限制同客戶：nameMatch／priceMatch 本身都沒有限制客戶，
      // 若不加 sameCustomer，兩個不同客戶剛好品名+單價相同（染料業很常見公版價格）就會被誤合併成同一產品
      if((matchCount >= 2 && sameCustomer) || (missingCodeOnOneSide && nameMatch && sameCustomer)) union(i, j); // 品名相同但缺代碼的合併，也限制在同一客戶內，避免通用品名跨客戶誤併
    }
  }

  const mergeGroups = {};
  rawProducts.forEach((p, idx) => {
    const root = find(idx);
    if(!mergeGroups[root]) mergeGroups[root] = [];
    mergeGroups[root].push(p);
  });

  const mergeLog = []; // 記錄自動合併的動作，供透明化顯示
  rawProducts = Object.values(mergeGroups).map(group => {
    if(group.length === 1) return group[0];
    // 挑選正確版本的優先順序：① 有填代碼的優先於沒代碼的（代碼是更明確的識別資訊）
    // ② 品名是「bs」結尾的優先（代表目前仍在使用的正確品名）③ 平手時看訂單筆數多的
    // 例如「9A00-DRL513A KROMALON YELLOW PQS-N bs」這種有代碼又有bs結尾的，就算訂單筆數較少也會優先當正確版本
    const score = (p) => (p.code ? 2 : 0) + (/\sbs$/i.test(String(p.name||'').trim()) ? 1 : 0);
    group.sort((a,b) => score(b) - score(a) || b.orderCount - a.orderCount);
    const canonical = group[0];
    const merged = { ...canonical, months:new Set(canonical.months), orderMonths:new Set(canonical.orderMonths), orderDates:new Set(canonical.orderDates), customerLabels:new Set(canonical.customerLabels), priceHistory:[...canonical.priceHistory] };
    for(let k=1;k<group.length;k++){
      const dup = group[k];
      merged.totalQty += dup.totalQty;
      merged.owed += dup.owed;
      merged.recent7Qty += dup.recent7Qty;
      merged.recent30Qty += dup.recent30Qty;
      merged.monthQty += dup.monthQty;
      merged.quarterQty += dup.quarterQty;
      merged.yearQty += dup.yearQty;
      merged.lastMonthQty += dup.lastMonthQty;
      merged.lyMonthQty += dup.lyMonthQty;
      merged.lyQuarterQty += dup.lyQuarterQty;
      merged.lyYearQty += dup.lyYearQty;
      merged.lyLastMonthQty += dup.lyLastMonthQty;
      merged.recentOrder30Qty += dup.recentOrder30Qty;
      merged.orderCount += dup.orderCount;
      merged.priceMissingCount += dup.priceMissingCount;
      merged.priceMissingQty += dup.priceMissingQty;
      merged.priceHistory.push(...dup.priceHistory);
      dup.months.forEach(m => merged.months.add(m));
      dup.orderMonths.forEach(m => merged.orderMonths.add(m));
      dup.orderDates.forEach(d => merged.orderDates.add(d));
      dup.customerLabels.forEach(l => merged.customerLabels.add(l));
      if(dup.firstDate < merged.firstDate) merged.firstDate = dup.firstDate;
      if(dup.lastDate > merged.lastDate) merged.lastDate = dup.lastDate;
      if(dup.firstOrderDate && (!merged.firstOrderDate || dup.firstOrderDate < merged.firstOrderDate)) merged.firstOrderDate = dup.firstOrderDate;
      if(dup.lastOrderDate && (!merged.lastOrderDate || dup.lastOrderDate > merged.lastOrderDate)) merged.lastOrderDate = dup.lastOrderDate;
      if(dup.latestPriceDate && (!merged.latestPriceDate || dup.latestPriceDate > merged.latestPriceDate)){
        merged.latestPrice = dup.latestPrice;
        merged.latestPriceDate = dup.latestPriceDate;
      }
      if(dup.latestNameDate && (!merged.latestNameDate || dup.latestNameDate > merged.latestNameDate)){
        merged.name = dup.name;
        merged.latestNameDate = dup.latestNameDate;
      }
      mergeLog.push({ from: dup, into: canonical });
    }
    return merged;
  });



  const CATEGORY_ORDER = ['分散','酸性','反應','鹽基','HeiQ','助劑'];
  const DYE_CATEGORIES = ['分散','酸性','反應','鹽基']; // 這幾類要再依染料顏色細分排序
  function categorize(name){
    const upper = String(name||'').toUpperCase();
    if(upper.includes('MEKICRON') || upper.includes('MINCRON')) return '分散';
    if(upper.includes('SUNACID')) return '酸性';
    if(upper.includes('SUNAZOL')) return '反應';
    if(upper.includes('SUNACRYL') || upper.includes('SCATION')) return '鹽基';
    if(upper.includes('HEIQ')) return 'HeiQ';
    return '助劑';
  }

  // 顏色偵測順序（NAVY 要排在 BLUE 前面比對，避免 "NAVY BLUE" 被誤判成藍）；sortIndex 決定顯示順序：黃橘紅藍丈青紫黑
  const COLOR_DEFS = [
    { key:'YELLOW',   sortIndex:0, subIndex:0 },
    { key:'ORANGE',   sortIndex:1, subIndex:0 },
    { key:'RED',      sortIndex:2, subIndex:0 },
    { key:'RUBINE',   sortIndex:2, subIndex:1 },
    { key:'BORDEAUX', sortIndex:2, subIndex:2 },
    { key:'NAVY',     sortIndex:4, subIndex:0 },
    { key:'BLUE',     sortIndex:3, subIndex:0 },
    { key:'PURPLE',   sortIndex:5, subIndex:0 },
    { key:'VIOLET',   sortIndex:5, subIndex:0 },
    { key:'BLACK',    sortIndex:6, subIndex:0 },
  ];
  function colorSortIndex(name){
    const upper = String(name||'').toUpperCase();
    for(const c of COLOR_DEFS){
      if(upper.includes(c.key)) return c.sortIndex * 10 + c.subIndex;
    }
    return 999; // 無法辨識顏色的排最後
  }

  const stockListEl = document.getElementById('stockList');
  const watchlistEl = document.getElementById('watchlistBlock');
  // 套用已確認下架的產品：只要該產品的「所有」相關客戶都已被標記下架，就整個排除，不再進入任何分析清單
  const delistedSet = loadDelistedSet();
  rawProducts = rawProducts.filter(p => {
    const key = p.code || p.name;
    const labels = p.customerLabels && p.customerLabels.size > 0 ? Array.from(p.customerLabels) : ['__unknown__'];
    return !labels.every(label => delistedSet.has(`${label}::${key}`));
  });

  const products = rawProducts;
  document.getElementById('stockListCount').textContent = products.length + ' 項';

  const trendOf = (actual, expected) => {
    const diff = actual - expected;
    const pct = expected !== 0 ? (diff/expected*100) : (actual > 0 ? 100 : 0);
    const dir = pct > 20 ? 'up' : (pct < -20 ? 'down' : 'flat');
    const arrow = dir==='up' ? '▲' : (dir==='down' ? '▼' : '—');
    return { dir, arrow, pct };
  };

  if(products.length === 0){
    stockListEl.innerHTML = '<div class="empty">尚無可辨識日期的訂購資料</div>';
    watchlistEl.innerHTML = '';
  } else {
    products.forEach(p => {
      // 月均＝總量 ÷ 首次到最後一次出貨之間的月數（原本只除以「有出貨的月份數」，不規律的產品月均會偏高）
      p.monthCount = Math.max((p.lastDate.getFullYear()*12 + p.lastDate.getMonth()) - (p.firstDate.getFullYear()*12 + p.firstDate.getMonth()) + 1, 1);
      p.fullAvg = p.totalQty / p.monthCount;
      p.expected7d = p.fullAvg * (7/30);
      p.expected30d = p.fullAvg;
      p.t7 = trendOf(p.recent7Qty, p.expected7d);
      p.t30 = trendOf(p.recent30Qty, p.expected30d);
      // 日曆制（本月／本季／本年）的年增/年減箭頭，跟業績金額那邊的去年同期比較同一個邏輯
      p.tMonth = trendOf(p.monthQty, p.lyMonthQty);
      p.tQuarter = trendOf(p.quarterQty, p.lyQuarterQty);
      p.tYear = trendOf(p.yearQty, p.lyYearQty);
      p.tLastMonth = trendOf(p.lastMonthQty, p.lyLastMonthQty);
      // 單價異常：把這個產品所有訂單的單價按訂單日期排序，找出「跟前一筆、後一筆都不同、且比兩邊都高或都低」的離群單價
      // （A→B 之後維持 B 的一般調價不算；A、B、A 這種來回跳動，中間跳開的那幾筆會被抓出來）
      const priceSeq = p.priceHistory.slice().sort((a,b) => a.time - b.time);
      p.priceSpikes = [];
      for(let k=1; k<priceSeq.length-1; k++){
        const prev = priceSeq[k-1].price, cur = priceSeq[k].price, next = priceSeq[k+1].price;
        if(cur === prev || cur === next) continue;
        const lo = Math.min(prev, next), hi = Math.max(prev, next);
        let dev, dir;
        if(cur < lo){ dev = (lo - cur) / lo * 100; dir = 'down'; }
        else if(cur > hi){ dev = (cur - hi) / hi * 100; dir = 'up'; }
        else continue; // 夾在前後兩筆之間，是一般的漲跌趨勢
        if(dev >= PRICE_SPIKE_THRESHOLD) p.priceSpikes.push({ time: priceSeq[k].time, price: cur, prev, next, dev, dir });
      }
      p.priceSpike = p.priceSpikes.length > 0 ? p.priceSpikes[p.priceSpikes.length-1] : null; // 取最近一次
      // 出貨面規律性：活躍期間（首次~最後一次出貨）內，有出貨的月份佔比多高
      const spanMonths = (p.lastDate.getFullYear()*12 + p.lastDate.getMonth()) - (p.firstDate.getFullYear()*12 + p.firstDate.getMonth()) + 1;
      p.activeSpanMonths = spanMonths;
      p.regularity = p.months.size / spanMonths;
      p.daysSinceLastShip = Math.floor((today - p.lastDate) / 86400000);
      // 下單面規律性：活躍期間（首次~最後一次下單）內，有下單的月份佔比多高（跟出貨面分開算，僅供參考）
      if(p.firstOrderDate && p.lastOrderDate){
        const orderSpanMonths = (p.lastOrderDate.getFullYear()*12 + p.lastOrderDate.getMonth()) - (p.firstOrderDate.getFullYear()*12 + p.firstOrderDate.getMonth()) + 1;
        p.orderActiveSpanMonths = orderSpanMonths;
        p.orderRegularity = p.orderMonths.size / orderSpanMonths;
        p.daysSinceLastOrder = Math.floor((today - p.lastOrderDate) / 86400000);
        // 平均下單間隔（天）：用實際下單日期算間隔，而不是用「月份覆蓋率」這種粗略指標——
        // 覆蓋率 0.5 只代表「平均2個月下單一次」，不代表「多久沒下單才算異常」，
        // 真正該比較的是「這次已經拖了多久」跟「平常間隔多久」的倍數關係
        const uniqueOrderDates = Array.from(p.orderDates).sort((a,b) => a-b);
        if(uniqueOrderDates.length >= 2){
          const totalSpanDays = (uniqueOrderDates[uniqueOrderDates.length-1] - uniqueOrderDates[0]) / 86400000;
          p.avgOrderIntervalDays = totalSpanDays / (uniqueOrderDates.length - 1);
        } else {
          p.avgOrderIntervalDays = null;
        }
      } else {
        p.orderActiveSpanMonths = 0;
        p.orderRegularity = 0;
        p.daysSinceLastOrder = null;
        p.avgOrderIntervalDays = null;
      }
    });

    // ---- 超過一年無下單、也無出貨：視為可能已停用的產品，移出主要清單，改列入「待人工確認是否下架」區塊，讓其他清單/表格保持乾淨 ----
    const DORMANT_DAYS = 365;
    const dormantItems = products.filter(p =>
      p.daysSinceLastOrder !== null && p.daysSinceLastOrder > DORMANT_DAYS && p.daysSinceLastShip > DORMANT_DAYS
    ).sort((a,b) => Math.max(b.daysSinceLastOrder,b.daysSinceLastShip) - Math.max(a.daysSinceLastOrder,a.daysSinceLastShip));
    // 用物件本身的參照來判斷（而不是 code||name 字串），避免不同客戶剛好代碼/品名相同時，
    // 把另一個客戶還在活躍出貨的品項也一併誤判成休眠而消失
    const dormantSet = new Set(dormantItems);
    const activeProducts = products.filter(p => !dormantSet.has(p));

    const REGULARITY_THRESHOLD = 0.6; // 活躍期間內至少6成月份都有紀錄，才算「規律」

    // ---- 近30天無出貨：過去出貨很規律，但近30天完全沒出貨。排除還有欠貨在途的（那是「待出貨清單」在追蹤的範圍，這裡不重複通報）----
    const noShipmentItems = activeProducts
      .filter(p => p.activeSpanMonths >= 3 && p.regularity >= REGULARITY_THRESHOLD && p.recent30Qty === 0 && p.owed === 0)
      .sort((a,b) => b.daysSinceLastShip - a.daysSinceLastShip);

    // ---- 出貨量下降：近30天有出貨，但明顯低於平常步調 ----
    const declineItems = activeProducts
      .filter(p => p.activeSpanMonths >= 3 && p.regularity >= REGULARITY_THRESHOLD && p.recent30Qty > 0 && p.t30.dir === 'down')
      .sort((a,b) => a.t30.pct - b.t30.pct);

    // ---- 近期無下單：拿「這次已經沒下單多少天」跟「這個產品平常的下單間隔」比較，
    // 只要拖的時間超過平常間隔的 ORDER_GAP_MULTIPLIER 倍，就算異常——不再用「月份覆蓋率」這種粗略門檻，
    // 因為覆蓋率0.5只代表「平常大概2個月下單一次」，不代表現在拖139天不算事。
    // 至少要有3個不同月份下過單，才有足夠資料建立「平常間隔」這個基準，避免用一兩筆資料就誤判。
    // 排除還有欠貨在途的（欠單還沒出清，客戶本來就不會急著下新單，屬於正常）
    const ORDER_GAP_MULTIPLIER = 2;
    const noOrderItems = activeProducts
      .filter(p => p.orderMonths.size >= 3 && p.avgOrderIntervalDays && p.owed === 0 &&
        p.daysSinceLastOrder > p.avgOrderIntervalDays * ORDER_GAP_MULTIPLIER)
      .sort((a,b) => (b.daysSinceLastOrder/b.avgOrderIntervalDays) - (a.daysSinceLastOrder/a.avgOrderIntervalDays));

    // ---- 用量異常增加：近30天明顯高於平常步調，可能要提前備貨或留意大單 ----
    const surgeItems = activeProducts
      .filter(p => p.activeSpanMonths >= 3 && p.regularity >= REGULARITY_THRESHOLD && p.t30.dir === 'up')
      .sort((a,b) => b.t30.pct - a.t30.pct);

    // ---- 資料健檢：單價異常（不限活躍/休眠，只要有價格紀錄就檢查）----
    // 只列「單筆離群」或「來回跳動」的單價；一般調價（A變B之後維持）不列出，規則見 PRICE_SPIKE_THRESHOLD
    const priceAnomalyItems = products
      .filter(p => p.priceSpike)
      .sort((a,b) => b.priceSpike.time - a.priceSpike.time);

    // ---- 資料健檢：有訂數量但沒填單價的訂單列，會讓業績/金額類統計悄悄少算 ----
    const priceMissingItems = products
      .filter(p => p.priceMissingCount > 0)
      .sort((a,b) => b.priceMissingQty - a.priceMissingQty);

    let watchHtml = '';
    if(surgeItems.length > 0){
      watchHtml += `
        <div class="watchlist-block" style="border-color:var(--jade); border-left-color:var(--jade);">
          <div class="watchlist-title" style="color:var(--jade);">📈 用量異常增加（${surgeItems.length}）</div>
          ${surgeItems.map(p => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(p.name || p.code)}</div>
                  <div class="w-code">${escapeHtml(p.code)} · 全期月均 ${fmtInt(p.fullAvg)}</div>
                </div>
                <div class="w-tag" style="color:var(--jade);">▲ 較平常增加 ${Math.abs(p.t30.pct).toFixed(0)}%</div>
              </div>
            `).join('')}
        </div>
      `;
    }
    if(declineItems.length > 0){
      watchHtml += `
        <div class="watchlist-block">
          <div class="watchlist-title">⚠ 出貨量下降（${declineItems.length}）</div>
          ${declineItems.map(p => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(p.name || p.code)}</div>
                  <div class="w-code">${escapeHtml(p.code)} · 全期月均 ${fmtInt(p.fullAvg)}</div>
                </div>
                <div class="w-tag">▼ 較平常下降 ${Math.abs(p.t30.pct).toFixed(0)}%</div>
              </div>
            `).join('')}
        </div>
      `;
    }
    if(noShipmentItems.length > 0){
      watchHtml += `
        <div class="watchlist-block">
          <div class="watchlist-title">🚫 近30天無出貨（${noShipmentItems.length}）</div>
          ${noShipmentItems.map(p => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(p.name || p.code)}</div>
                  <div class="w-code">${escapeHtml(p.code)} · 全期月均 ${fmtInt(p.fullAvg)}</div>
                </div>
                <div class="w-tag">已 ${p.daysSinceLastShip} 天沒出貨</div>
              </div>
            `).join('')}
        </div>
      `;
    }
    if(noOrderItems.length > 0){
      watchHtml += `
        <div class="watchlist-block">
          <div class="watchlist-title">📭 下單間隔異常拉長（${noOrderItems.length}）</div>
          ${noOrderItems.map(p => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(p.name || p.code)}</div>
                  <div class="w-code">${escapeHtml(p.code)} · 平常約每 ${fmtInt(p.avgOrderIntervalDays)} 天下單一次</div>
                </div>
                <div class="w-tag">已 ${p.daysSinceLastOrder} 天沒下單</div>
              </div>
            `).join('')}
        </div>
      `;
    }
    if(dormantItems.length > 0){
      currentDormantItems = dormantItems;
      watchHtml += `
        <div class="watchlist-block" style="border-color:var(--ink-dim); border-left-color:var(--ink-dim);">
          <div class="watchlist-title" style="color:var(--ink-dim);">🗄 超過一年無下單無出貨，待人工確認是否下架（${dormantItems.length}）</div>
          ${dormantItems.map((p, idx) => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(p.name || p.code)}</div>
                  <div class="w-code">${escapeHtml(p.code)} · 單價 ${p.latestPrice ? fmtPrice(p.latestPrice) + ' đ' : '—'} · 全期月均 ${fmtInt(p.fullAvg)}</div>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                  <div class="w-tag" style="color:var(--ink-dim);">已 ${p.daysSinceLastOrder} 天沒下單 · ${p.daysSinceLastShip} 天沒出貨</div>
                  <button class="delist-btn" onclick="confirmDelistItem(${idx})">確認下架</button>
                </div>
              </div>
            `).join('')}
        </div>
      `;
    } else {
      currentDormantItems = [];
    }
    // 篩掉使用者已經按過「確認」的合併紀錄，不再重複提醒
    const mergeAckSet = loadMergeAckSet();
    const visibleMergeLog = mergeLog.filter(({from, into}) => {
      const pairKey = `${from.code || from.name}=>${into.code || into.name}`;
      const labels = new Set([...(from.customerLabels || []), ...(into.customerLabels || [])]);
      const labelList = labels.size > 0 ? Array.from(labels) : ['__unknown__'];
      return !labelList.every(label => mergeAckSet.has(`${label}::${pairKey}`));
    });
    if(visibleMergeLog.length > 0){
      currentMergeLog = visibleMergeLog;
      watchHtml += `
        <div class="watchlist-block">
          <div class="watchlist-title">🔧 已自動合併的代碼（品名／代碼／單價，2項以上相符）（${visibleMergeLog.length}組）</div>
          ${visibleMergeLog.map(({from, into}, idx) => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(from.code || from.name)}（${fmtInt(from.totalQty)}） <span style="color:var(--ink-dim);">已併入</span> ${escapeHtml(into.code || into.name)}（${fmtInt(into.totalQty)}）</div>
                  <div class="w-code">${escapeHtml(into.name || into.code)}</div>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                  <div class="w-tag">已合併</div>
                  <button class="delist-btn" onclick="confirmMergeAck(${idx})">確認，不再提醒</button>
                </div>
              </div>
            `).join('')}
        </div>
      `;
    } else {
      currentMergeLog = [];
    }
    // 篩掉使用者已經按過「確認」的單價異常，不再重複提醒（key 含前一筆／這筆／後一筆價格與訂單日期，之後出現新的離群單價會是新的組合，照樣會提醒）
    const priceAckSet = loadPriceAckSet();
    const visiblePriceAnomalyItems = priceAnomalyItems.filter(p => {
      const pairKey = priceAckKey(p);
      const labels = p.customerLabels && p.customerLabels.size > 0 ? Array.from(p.customerLabels) : ['__unknown__'];
      return !labels.every(label => priceAckSet.has(`${label}::${pairKey}`));
    });
    if(visiblePriceAnomalyItems.length > 0){
      currentPriceAnomalyItems = visiblePriceAnomalyItems;
      watchHtml += `
        <div class="watchlist-block" style="border-color:var(--brass); border-left-color:var(--brass);">
          <div class="watchlist-title" style="color:var(--brass);">💰 單價異常（單筆離群／來回跳動）（${visiblePriceAnomalyItems.length}）</div>
          ${visiblePriceAnomalyItems.map((p, idx) => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(p.name || p.code)}</div>
                  <div class="w-code">${escapeHtml(p.code)} · ${fmtDateShort(new Date(p.priceSpike.time))} 這筆 ${fmtPrice(p.priceSpike.price)} đ（前一筆 ${fmtPrice(p.priceSpike.prev)}、後一筆 ${fmtPrice(p.priceSpike.next)}）${p.priceSpikes.length > 1 ? ` · 此產品共 ${p.priceSpikes.length} 筆異常` : ''}</div>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                  <div class="w-tag" style="color:var(--brass);">${p.priceSpike.dir === 'up' ? '▲' : '▼'} ${p.priceSpike.dev.toFixed(0)}%</div>
                  <button class="delist-btn" onclick="confirmPriceAck(${idx})">確認，不再提醒</button>
                </div>
              </div>
            `).join('')}
        </div>
      `;
    } else {
      currentPriceAnomalyItems = [];
    }
    if(priceMissingItems.length > 0){
      watchHtml += `
        <div class="watchlist-block" style="border-color:var(--seal); border-left-color:var(--seal);">
          <div class="watchlist-title" style="color:var(--seal);">🩺 資料健檢：有訂數量但沒單價（${priceMissingItems.length}）</div>
          ${priceMissingItems.map(p => `
              <div class="watch-row">
                <div>
                  <div class="w-name">${escapeHtml(p.name || p.code)}</div>
                  <div class="w-code">${escapeHtml(p.code)} · 共 ${p.priceMissingCount} 筆訂單、數量合計 ${fmtInt(p.priceMissingQty)}</div>
                </div>
                <div class="w-tag" style="color:var(--seal);">缺單價</div>
              </div>
            `).join('')}
        </div>
      `;
    }
    watchlistEl.innerHTML = watchHtml;

    document.getElementById('stockListCount').textContent = activeProducts.length + ' 項';
    const grouped = {};
    activeProducts.forEach(p => {
      const cat = categorize(p.name);
      if(!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(p);
    });

    const renderRow = (p) => `
        <div class="stock-row" data-search="${escapeHtml(String(p.name||'').toLowerCase() + ' ' + String(p.code||'').toLowerCase())}">
          <div>
            <div class="s-name">${escapeHtml(p.name || p.code)}</div>
            <div class="s-code">${escapeHtml(p.code)}</div>
          </div>
          <div class="s-num"><span class="s-num-label">單價</span>${p.latestPrice ? fmtPrice(p.latestPrice) + ' đ' : '—'}</div>
          <div class="s-num qty-calendar"><span class="s-num-label">上月</span>${fmtInt(p.lastMonthQty)}<span class="s-trend-mini ${p.tLastMonth.dir}">${p.tLastMonth.arrow}</span></div>
          <div class="s-num qty-calendar"><span class="s-num-label">本月</span>${fmtInt(p.monthQty)}<span class="s-trend-mini ${p.tMonth.dir}">${p.tMonth.arrow}</span></div>
          <div class="s-num qty-calendar"><span class="s-num-label">本季</span>${fmtInt(p.quarterQty)}<span class="s-trend-mini ${p.tQuarter.dir}">${p.tQuarter.arrow}</span></div>
          <div class="s-num qty-calendar"><span class="s-num-label">本年</span>${fmtInt(p.yearQty)}<span class="s-trend-mini ${p.tYear.dir}">${p.tYear.arrow}</span></div>
          <div class="s-num qty-rolling"><span class="s-num-label">全期月均</span>${fmtInt(p.fullAvg)}</div>
          <div class="s-num qty-rolling"><span class="s-num-label">近7天</span>${fmtInt(p.recent7Qty)}<span class="s-trend-mini ${p.t7.dir}">${p.t7.arrow}</span></div>
          <div class="s-num qty-rolling"><span class="s-num-label">近30天</span>${fmtInt(p.recent30Qty)}<span class="s-trend-mini ${p.t30.dir}">${p.t30.arrow}</span></div>
        </div>
      `;

    let html = '';
    CATEGORY_ORDER.forEach(cat => {
      const list = grouped[cat];
      if(!list || list.length === 0) return;
      let groupHtml = `<div class="category-header">${cat}（${list.length}項）</div>`;
      if(DYE_CATEGORIES.includes(cat)){
        // 染料類：先依顏色排序（黃橘紅藍丈青紫黑），同色再依近7天用量排
        list.sort((a,b) => {
          const ca = colorSortIndex(a.name), cb = colorSortIndex(b.name);
          if(ca !== cb) return ca - cb;
          return b.recent7Qty - a.recent7Qty;
        });
      } else {
        list.sort((a,b) => b.recent7Qty - a.recent7Qty);
      }
      groupHtml += list.map(renderRow).join('');
      html += `<div class="cat-group">${groupHtml}</div>`;
    });
    stockListEl.innerHTML = html;
    filterStockList(document.getElementById('stockSearchInput') ? document.getElementById('stockSearchInput').value : '');
  }

  const pendingListEl = document.getElementById('pendingList');
  document.getElementById('pendingListCount').textContent = pending.length + ' 筆';
  if(pending.length === 0){
    pendingListEl.innerHTML = '<div class="empty">目前沒有待出貨品項</div>';
  } else {
    pendingListEl.innerHTML = pending
      // 停滯天數＝距離「最後一次出貨」幾天；還沒出過任何貨的才從訂單日期算起
      // （部分出貨的單如果一律從訂單日期算，昨天剛出過貨也會顯示停滯好幾週，會誤導）
      .map(i => {
        const base = i.lastShipDateObj || i.dateObj;
        return { i, stalledDays: base ? Math.max(0, Math.floor((today - base) / 86400000)) : null };
      })
      // 越久沒出貨的排越下面；沒有日期可判斷的（stalledDays 為 null）視為最新，排最上面
      .sort((a,b) => (a.stalledDays ?? -1) - (b.stalledDays ?? -1))
      .map(({i, stalledDays}) => `
        <div class="ledger-row">
          <div>
            <div class="r-name">${escapeHtml(i.name || i.code)}</div>
            <div class="r-code">${escapeHtml(i.code)}</div>
          </div>
          <div class="r-qty">還欠 ${fmtInt(i.owed)}</div>
          <div class="chop">${stalledDays !== null ? `停滯 ${stalledDays} 天` : '待出貨'}</div>
          <div class="r-date">${escapeHtml(i.date)}</div>
        </div>
      `).join('');
  }

}

let trendExpanded = false;
function toggleTrendHistory(){
  trendExpanded = !trendExpanded;
  document.querySelectorAll('#trendList .trend-extra').forEach(el => {
    el.style.display = trendExpanded ? '' : 'none';
  });
  const btn = document.getElementById('trendToggleBtn');
  if(btn) btn.textContent = trendExpanded ? '收合 ▴' : '顯示更早的月份 ▾';
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

window.__APP_LOADED = true; // 檔案尾端標記：index.html 用它判斷 app.js 有沒有完整載入（沒看到代表檔案被截斷）
