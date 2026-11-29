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
// 이사 창 (index.html #moveOutModal) — ① 들어올 때마다 '09시가 이사했어요!' → ② 이삿짐 확인(09시 닉네임 → 탁구 닉네임) → 수락하고 이사 가기
//  · 이사하러 간 적 있는 기기(localStorage racingMovedOut)는 ①을 '이미 이사했어요'로
const MOVED_KEY = 'racingMovedOut';
const movedOnce = () => { try { return !!localStorage.getItem(MOVED_KEY); } catch (e) { return false; } };
const escMv = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function moveOutStep(n) {
    document.getElementById('moveOutIntro').classList.toggle('hidden', n !== 1);
    document.getElementById('moveOutInfo').classList.toggle('hidden', n !== 2);
    if (n === 2) fillMoveOutInfo();
}
function fillMoveOutInfo() {
    const d = moveOutData();
    const names = { morning: '출근길', evening: '퇴근길', night: '소풍길' };
    document.getElementById('moveOldNick').innerHTML = d.n ? escMv(d.n) + (d.t ? `<small class="text-gray-400 font-normal">#${escMv(d.t)}</small>` : '') : '<span class="text-gray-400">(닉네임 없음)</span>';
    const rows = [
        d.cr > 0 ? `💰 크레딧 ${d.cr.toLocaleString()} → <b class="text-yellow-300">🪙 탁구 코인 약 ${Math.min(Math.floor(d.cr / 2), 1000).toLocaleString()}</b>` : '',
        `🚗 차 <b>${d.cars.length}대</b> · 🐾 반려동물 <b>${d.pets.length}마리</b>`,
        d.clears.length ? '🏁 클리어 ' + d.clears.map(k => names[k]).join('·') : '',
        '⏱️ 최고 기록·무한 기록·반려동물 이름·입양 조건 기록',
        '🏆 TOP 10·명예의 전당 기록도 탁구 닉네임으로 이어져요'
    ].filter(Boolean);
    document.getElementById('moveOutList').innerHTML = rows.join('<br>');
}
function openMoveOut(details) {
    const moved = movedOnce();
    document.getElementById('moveIntroTitle').textContent = moved ? '이미 이사했어요!' : '09시가 이사했어요!';
    document.getElementById('moveIntroBody').innerHTML = moved
        ? '이제 <b class="text-yellow-300">"준비하시고, 스매시!"</b> 광장의 <b>🚗 주차장</b>에서 달려요.<br>그 뒤에 여기서 더 놀았다면, 같은 탁구 계정으로 <b>새 기록을 다시 합칠</b> 수 있어요.'
        : '이제 <b class="text-yellow-300">"준비하시고, 스매시!"</b> 광장의 <b>🚗 주차장</b>에서 달려요.<br>여기서 모은 <b>크레딧(→ 탁구 코인)·차·반려동물·기록</b>을 그대로 싸들고 이사 가세요!';
    document.getElementById('moveIntroGo').textContent = moved ? '📦 새 기록 다시 합치기' : '📦 코인과 데이터 싸들고 이사하기';
    document.getElementById('moveIntroPlaza').classList.toggle('hidden', !moved);
    document.getElementById('moveIntroPlaza').href = smashTarget() + '/';
    moveOutStep(details ? 2 : 1);
    document.getElementById('moveOutModal').classList.remove('hidden');
}
function closeMoveOut() { document.getElementById('moveOutModal').classList.add('hidden'); }
function goMoveOut() {
    if (!userData.deviceId) { showToast('저장 데이터가 없어요'); return; }
    try { localStorage.setItem(MOVED_KEY, String(Date.now())); } catch (e) {}
    location.href = moveOutLink();
}

// 들어올 때마다 (17-gacha.js 시작 다음 · 옛 패치노트·첫 방문 선물 창 대신)
openMoveOut();
