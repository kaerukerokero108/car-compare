// ==========================================
// 1. 料金データ（データベースの代わり）
// ==========================================

const rentacarRates = {
  toyota: { 
    name: "トヨタレンタカー",
    general: { h3: 4312, h6: 6160, h12: 6600, h24: 8580, extraDay: 7260, extraHour: 1320 },
    member: { h3: 3881, h6: 5544, h12: 5940, h24: 7722, extraDay: 6534, extraHour: 1188 } ,
    url: "https://rent.toyota.co.jp/"
  },
  nissan: { 
    name: "日産レンタカー",
    general: { h3: null, h6: 7260, h12: 8030, h24: 9790, extraDay: 7700, extraHour: 1430 },
    member: { h3: null, h6: 6897, h12: 7628, h24: 9300, extraDay: 7315, extraHour: 1358 },
    url: "https://nissan-rentacar.com/"
  },
  nippon: { 
    name: "ニッポンレンタカー",
    general: { h3: null, h6: 6490, h12: 7150, h24: 8910, extraDay: 7150, extraHour: 1210 },
    member: { h3: null, h6: 6490, h12: 7150, h24: 8910, extraDay: 7150, extraHour: 1210 } ,
    url: "https://www.nipponrentacar.co.jp/"
  }
};

const carshareRates = {
  times: { name: "タイムズカー", min15: 220, pack6: 4290, pack12: 5500, pack24: 6600, distRate: 20, url: "https://share.timescar.jp/"},

  toyota: { name: "トヨタシェア", min15: 220, pack6: 5610, pack12: 5940, pack24: 7810, distRate: 16, url: "https://mobility.toyota.jp/r-toyotashare/index.html?padid=menu_logo" }
};

