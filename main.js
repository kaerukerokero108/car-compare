// ページ読み込み時の処理
window.onload = function() {
    const stationList = document.getElementById('station_list');
    const destList = document.getElementById('dest_list');

    // 駅リスト（stations.js）の読み込み
    if (typeof stationMaster !== 'undefined' && stationList) {
        Object.keys(stationMaster).forEach(name => {
            const opt = document.createElement('option');
            opt.value = name;
            stationList.appendChild(opt);
        });
    }

    // 役所リスト（municipalities.js）の読み込み
    // ※ここが municipalityMaster になっていることを確認！
    if (typeof municipalityMaster !== 'undefined' && destList) {
        Object.keys(municipalityMaster).forEach(name => {
            const opt = document.createElement('option');
            opt.value = name;
            destList.appendChild(opt);
        });
    } else {
        console.error("municipalityMaster が読み込めていません");
    }
};

// UI制御：返却場所の表示切り替え
const diffReturnCheck = document.getElementById('different_return');
const returnContainer = document.getElementById('return_place_container');

diffReturnCheck.addEventListener('change', function() {
    returnContainer.style.display = this.checked ? 'block' : 'none';
    if (!this.checked) document.getElementById('return_place').value = "";
});

// 距離計算（ハバーサイン公式）
function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c * 1.3;
}

// 料金計算：レンタカー
function calcRentacar(companyKey, totalHours, distance, hasInsurance) {
    const rateData = rentacarRates[companyKey];
    const days = Math.floor(totalHours / 24);
    const remain = Math.ceil(totalHours % 24);
    const gasPrice = parseFloat(document.getElementById('gas_price').value) || 170;
    
    const getBase = (type) => {
        let base = days * rateData[type].h24;
        if (remain > 0) {
            if (remain <= 3 && rateData[type].h3) base += rateData[type].h3;
            else if (remain <= 6) base += rateData[type].h6;
            else if (remain <= 12) base += rateData[type].h12;
            else base += rateData[type].h24;
        }
        return base;
    };

    const memberBase = getBase('member');
    const generalBase = getBase('general');
    const gas = Math.floor((distance / 15) * gasPrice); 
    const ins = hasInsurance ? Math.ceil(totalHours / 24) * 1100 : 0;
    
    return { 
        name: rateData.name, type: 'rentacar', base: memberBase, gas: gas, ins: ins, 
        total: memberBase + gas + ins, discount: generalBase - memberBase, url: rateData.url
    };
}
// ==========================================
// 【追加】リアルタイム距離計算の関数
// ==========================================
function updateRealtimeDistance() {
    const originName = document.getElementById('origin').value;
    const waypointName = document.getElementById('waypoint').value;
    
    // チェックボックスの状態を見て返却場所を決定
    const diffReturnCheck = document.getElementById('different_return');
    const returnName = diffReturnCheck.checked ? 
                       document.getElementById('return_place').value : 
                       originName;

    // データの取得
    const startPoint = stationMaster[originName];
    const viaPoint = municipalityMaster[waypointName];
    const goalPoint = stationMaster[returnName];

    // 3つすべてが正しく入力されている場合のみ計算する
    if (startPoint && viaPoint && goalPoint) {
        const dist1 = getDistance(startPoint.lat, startPoint.lng, viaPoint.lat, viaPoint.lng);
        const dist2 = getDistance(viaPoint.lat, viaPoint.lng, goalPoint.lat, goalPoint.lng);
        const totalDist = Math.ceil(dist1 + dist2);
        
        // 画面の距離表示を更新
        document.getElementById('distance_display').value = totalDist + " km";
    } else {
        // 入力が不完全なときは表示をクリア
        document.getElementById('distance_display').value = "";
    }
}

// ==========================================
// 【追加】入力欄にイベントリスナーを設定
// ==========================================
// 各入力欄で何かが起きるたびに updateRealtimeDistance を実行する
document.getElementById('origin').addEventListener('input', updateRealtimeDistance);
document.getElementById('waypoint').addEventListener('input', updateRealtimeDistance);
document.getElementById('return_place').addEventListener('input', updateRealtimeDistance);
document.getElementById('different_return').addEventListener('change', updateRealtimeDistance);

// 既存の window.onload の最後にも念のため入れておく
const oldOnload = window.onload;
window.onload = function() {
    if (oldOnload) oldOnload();
    // ページ読み込み時に初期計算を走らせる（必要なら）
    updateRealtimeDistance();
};


// 料金計算：カーシェア
function calcCarshare(companyKey, totalHours, distance, hasInsurance) {
    const rate = carshareRates[companyKey];
    const days = Math.floor(totalHours / 24);
    const remain = totalHours % 24;
    
    let base = days * rate.pack24;
    if (remain > 0) {
        const short = Math.ceil(remain * 4) * rate.min15;
        if (remain <= 6) base += Math.min(short, rate.pack6);
        else if (remain <= 12) base += rate.pack12;
        else base += rate.pack24;
    }
    
    const distFee = totalHours > 6 ? distance * rate.distRate : 0;
    const ins = hasInsurance ? 330 : 0; 
    
    return { 
        name: rate.name, type: 'carshare', base: base, gas: distFee, ins: ins, 
        total: base + distFee + ins, discount: 0, url: rate.url
    };
}

// 結果表示
function displayResults(results) {
    const resultArea = document.getElementById('result_area');
    let html = '<div class="result-card"><h2>👑 最安値ランキング</h2><table border="1" style="width:100%; border-collapse:collapse; text-align:center;">';
    html += '<thead style="background:#f8f9fa;"><tr><th>順位・会社名</th><th>基本料金</th><th>燃料・距離代</th><th>保険</th><th>合計</th></tr></thead><tbody>';

    results.forEach((res, i) => {
        const rowColor = i === 0 ? '#fffacd' : '#fff';
        const sub = res.type === 'rentacar' ? `<br><small style="color:#888;">(一般: ¥${(res.total+res.discount).toLocaleString()})</small>` : `<br><small style="color:#888;">(要会員)</small>`;
        html += `<tr style="background:${rowColor};">
            <td style="padding:10px;">${i+1}位 <a href="${res.url}" target="_blank">${res.name}</a></td>
            <td>¥${res.base.toLocaleString()}</td><td>¥${Math.floor(res.gas).toLocaleString()}</td>
            <td>¥${res.ins.toLocaleString()}</td>
            <td><strong style="color:#e74c3c;">¥${Math.floor(res.total).toLocaleString()}</strong>${sub}</td>
        </tr>`;
    });
    resultArea.innerHTML = html + '</tbody></table></div>';
}

// メインイベント
document.getElementById('calc_form').addEventListener('submit', function(e) {
    e.preventDefault();

    const origin = stationMaster[document.getElementById('origin').value];
    const via = municipalityMaster[document.getElementById('waypoint').value];
    const goal = stationMaster[diffReturnCheck.checked ? document.getElementById('return_place').value : document.getElementById('origin').value];

    if (!origin || !via || !goal) {
        alert("場所を候補から選んでください"); return;
    }

    const totalDist = getDistance(origin.lat, origin.lng, via.lat, via.lng) + getDistance(via.lat, via.lng, goal.lat, goal.lng);
    document.getElementById('distance_display').value = Math.ceil(totalDist) + " km";

    const hours = (new Date(document.getElementById('end_at').value) - new Date(document.getElementById('start_at').value)) / 3600000;
    if (hours <= 0) { alert("日時に誤りがあります"); return; }

    const hasIns = document.getElementById('insurance').checked;
    const results = [
        ...Object.keys(rentacarRates).map(k => calcRentacar(k, hours, totalDist, hasIns)),
        ...Object.keys(carshareRates).map(k => calcCarshare(k, hours, totalDist, hasIns))
    ].sort((a,b) => a.total - b.total);

    displayResults(results);
});