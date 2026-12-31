// 網站設定 ─ 只有這裡需要依情況修改
// 規則：這個 repo 是公開的（含所有修改紀錄），不放學生姓名、照片、個資，也不放隊內資料夾的連結。
const SITE = {
  name:      'Zero Crew',               // 社團名稱（英文）
  nameZh:    '中正創客社',               // 過渡期並列中文名；家長、老師都熟悉後可以留空
  place:     '中正 Zero 空間',           // 名稱上方的小字
  school:    '新北市立中正國民中學',
  tagline:   '把平面的夢想，長成立體的作品。',
  taglineEn: 'Sketch in XY. Make it in Z.',
  base:      '',            // 網站網址，例如 https://zhengxuetech.github.io/repo名稱/ ；留空＝自動判斷（在電腦上直接開檔案時才需要填）
  logo:      'logo.png',    // 首頁用：主 Logo 深底用（網站是深色背景）
  logoQR:    'logo-qr.png', // QR Code 中間用：精簡版立體 Z 淺底用（QR 是白底、尺寸小）
  api:       'https://script.google.com/macros/s/AKfycbxpl7ITHOO5RzJQEphRgsEWwMFXRtIwcXt7jSKYFw9kYPGW7b0i8ERZZFYTl0hnTLux/exec',   // Zero Crew GAS（讀中控表），首頁自動顯示最新公告
  contact: { mail: ['vvv9509@ccjhs.ntpc.edu.tw', 'vvv9509@apps.ntpc.edu.tw'],   // 可放一個或多個信箱；只留一個就刪掉另一個
             tel: '(02)2262-8456 分機 862', unit: '新北市立中正國中 自造教育及科技中心' },
  center:  { name: '中正自造教育及科技中心', logo: 'assets/center-logo.png', url: 'https://sites.google.com/ccjhs.ntpc.edu.tw/makerccjhs/' },  // 頁尾「隸屬」用
  teamOpen: true            // 隊內中心已開放；要先關起來就改成 false
};
