/* move-out.js — 📦 이사하기: 이 브라우저의 09시 데이터를 '준비하시고, 스매시!' 탁구 계정으로
   (ready-smash 저장소 docs/dev/commute.md 6장 2-5 · 받는 쪽 서버 supabase/55_commute_move.sql)
   · 차·반려동물(이름·함께 달린 시간)·코스별 최고 기록·무한 기록·클리어·입양 조건 기록·판 수·크레딧 + 기기 ID를 담은 링크로 탁구 광장을 엶
     (기기 ID로 옛 랭킹·명예의 전당 줄을 그 계정 줄로 이음) · 크레딧은 탁구 쪽에서 옛 서버 기록과 맞춰 반값 코인으로(계정당 1000까지)
   · 기기 ID는 그 사람 기록을 가져갈 수 있는 열쇠 → 탁구 주소로만 보냄 (아래 SMASH_OK)
   · 확인용: 주소 뒤에 ?smash=https://ready-smash-xxxx.vercel.app 를 붙이면 그 탁구 미리보기 주소로 보냄 */
const SMASH_HOME = 'https://ready-smash.vercel.app';
const SMASH_OK = /^(https:\/\/ready-smash(-[a-z0-9-]+)?\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
(function () {
    try {
        const t = new URLSearchParams(location.search).get('smash');
        if (t && SMASH_OK.test(t.replace(/\/+$/, ''))) sessionStorage.setItem('smashTarget', t.replace(/\/+$/, ''));
    } catch (e) {}
})();
function smashTarget() {
    try { const t = sessionStorage.getItem('smashTarget'); if (t && SMASH_OK.test(t)) return t; } catch (e) {}
    return SMASH_HOME;
}
function moveOutData() {
    const C = ['morning', 'evening', 'night'], st = userData.stats || {};
    const best = {}, eb = {}, clears = [];
    C.forEach(k => {
        const b = Number((userData.best || {})[k]) || 0, e = Number((userData.endlessBest || {})[k]) || 0;
        if (b > 0) best[k] = Math.floor(b * 10) / 10;
        if (e > 0) eb[k] = Math.floor(e * 10) / 10;
        if (b >= 60 || e >= 60 || (userData.fameDone || {})[k]) clears.push(k);
    });
    return {
        v: 1, d: userData.deviceId, n: userData.nickname || '', t: userData.tag || '',   // 09시 닉네임·태그: 탁구 광장 이사 창에 보여 주기만
        cr: Math.max(0, Math.floor(Number(userData.credits) || 0)),   // 크레딧: 탁구 쪽이 옛 서버 기록과 맞춰 반값으로
        cars: (userData.ownedCars || []).slice(), pets: (userData.pets || []).slice(), pet: userData.pet || null,
        names: Object.assign({}, userData.petNames || {}), time: Object.assign({}, userData.petTime || {}),
        best, eb, clears,
        st: { runs: st.runs || 0, jumps: st.jumps || 0, quotes: (st.quotes || []).length, slows: st.slows || 0, ee: st.eveningEndless || 0 }
    };
}
function moveOutLink() {
    const bytes = new TextEncoder().encode(JSON.stringify(moveOutData()));
    let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
    const code = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return smashTarget() + '/?cm_move=' + code;
}
function openMoveOut() {
    const d = moveOutData();
    const carN = d.cars.filter(c => c !== 'roadster').length, petN = d.pets.filter(p => p !== 'corgi').length;
    const names = { morning: '출근길', evening: '퇴근길', night: '소풍길' };
    const parts = [`🚗 차 ${d.cars.length}대`, `🐾 반려동물 ${d.pets.length}마리`];
    if (d.cr > 0) parts.push(`💰 크레딧 ${d.cr.toLocaleString()} → 탁구 코인 약 ${Math.min(Math.floor(d.cr / 2), 1000).toLocaleString()}`);
    if (d.clears.length) parts.push('🏁 클리어 ' + d.clears.map(k => names[k]).join('·'));
    document.getElementById('moveOutList').innerHTML = '옮길 것: ' + parts.join(' · ')
        + (carN || petN || d.clears.length ? '' : '<br><span class="text-xs text-gray-400">(아직 모은 게 적어도 랭킹·명예의 전당 기록은 이어져요)</span>');
    document.getElementById('moveOutModal').classList.remove('hidden');
}
function closeMoveOut() { document.getElementById('moveOutModal').classList.add('hidden'); }
function goMoveOut() {
    if (!userData.deviceId) { showToast('저장 데이터가 없어요'); return; }
    location.href = moveOutLink();
}
