import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, query, where, getDocs, setDoc, doc, getDoc, onSnapshot, orderBy, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { createDoubleEliminationBracket, resolveDoubleEliminationBracket, escapeBracketHtml } from "./bracket.js";

const firebaseConfig = {
    apiKey: "AIzaSyDJSbXvoVqSPFbgwhRZzM4utTuJNgYsxb0",
    authDomain: "tibatibaturnament.firebaseapp.com",
    projectId: "tibatibaturnament",
    storageBucket: "tibatibaturnament.firebasestorage.app",
    messagingSenderId: "626781978918",
    appId: "1:626781978918:web:9c4caf6a1d6a2ad03541e7"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => openModal('rulesModal'), 300);
    initFallingSnow();
    checkAuthStatus();
    initRealtimeChats();
    initRealtimeLiveChats();
    initPublicPendaftar();
    initRealtimeWebSettings();
    initRealtimeJadwal();
    startSessionWatcher();
    injectToastContainer();
});

// Efek salju halus untuk semua halaman yang memuat script.js
function initFallingSnow() {
    if (document.getElementById('fallingSnowCanvas') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'fallingSnowCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const context = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let flakes = [];

    function createFlake(initial = false) {
        const radius = Math.random() * 4.5 + 2.5;
        return {
            x: Math.random() * width,
            y: initial ? Math.random() * height : -radius * 4,
            radius,
            speed: Math.random() * 0.9 + 0.35,
            drift: Math.random() * 0.7 - 0.35,
            phase: Math.random() * Math.PI * 2,
            rotation: Math.random() * Math.PI,
            rotationSpeed: (Math.random() - 0.5) * 0.015,
            opacity: Math.random() * 0.45 + 0.45
        };
    }

    function drawSnowflake(flake) {
        flake.rotation += flake.rotationSpeed;

        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(flake.rotation);
        context.beginPath();
        context.strokeStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        context.lineWidth = Math.max(0.8, flake.radius * 0.18);
        context.lineCap = 'round';

        for (let arm = 0; arm < 6; arm++) {
            context.save();
            context.rotate((Math.PI * 2 * arm) / 6);
            context.moveTo(0, 0);
            context.lineTo(flake.radius, 0);

            if (flake.radius > 4) {
                context.moveTo(flake.radius * 0.58, 0);
                context.lineTo(flake.radius * 0.38, -flake.radius * 0.28);
                context.moveTo(flake.radius * 0.58, 0);
                context.lineTo(flake.radius * 0.38, flake.radius * 0.28);
            }
            context.restore();
        }

        context.stroke();
        context.beginPath();
        context.arc(0, 0, Math.max(1, flake.radius * 0.12), 0, Math.PI * 2);
        context.fill();
        context.restore();
    }

    function resizeSnow() {
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        context.setTransform(scale, 0, 0, scale, 0, 0);

        const flakeCount = width < 768 ? 38 : 72;
        flakes = Array.from({ length: flakeCount }, () => createFlake(true));
    }

    function drawSnow() {
        context.clearRect(0, 0, width, height);

        flakes.forEach((flake, index) => {
            flake.y += flake.speed;
            flake.x += flake.drift + Math.sin(flake.phase + flake.y * 0.012) * 0.25;

            if (flake.y - flake.radius > height) {
                flakes[index] = createFlake(false);
            } else if (flake.x > width + flake.radius) {
                flake.x = -flake.radius;
            } else if (flake.x < -flake.radius) {
                flake.x = width + flake.radius;
            }

            drawSnowflake(flake);
        });

        if (!document.hidden) requestAnimationFrame(drawSnow);
    }

    window.addEventListener('resize', resizeSnow);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) requestAnimationFrame(drawSnow);
    });

    resizeSnow();
    requestAnimationFrame(drawSnow);
}

// Sistem Toast Notification Halus untuk Notifikasi
function injectToastContainer() {
    if (!document.getElementById('toastContainer')) {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'fixed top-24 right-5 z-[9999] flex flex-col gap-2 pointer-events-none';
        document.body.appendChild(container);
    }
}

window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-emerald-accent text-black border-emerald-400' : 'bg-crimson text-white border-crimson-dark';
    toast.className = `px-4 py-3 rounded-xl shadow-2xl font-tech text-xs font-bold border flex items-center gap-2 transform translate-x-10 opacity-0 transition-all duration-300 pointer-events-auto ${bgClass}`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'} text-sm"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.remove('translate-x-10', 'opacity-0'); }, 50);
    setTimeout(() => {
        toast.classList.add('translate-x-10', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

window.toggleMobileMenu = function() {
    const menu = document.getElementById('mobileMenu');
    if (menu) menu.classList.toggle('hidden');
}

window.openModal = function(id) {
    const modal = document.getElementById(id);
    if(modal) {
        modal.classList.add('active');
        if(id !== 'chatModal' && id !== 'rulesInfoModal' && id !== 'pendaftarModal' && id !== 'championsModal') {
            document.body.style.overflow = 'hidden';
        }
    }
}

window.closeModal = function(id) {
    const modal = document.getElementById(id);
    if(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

window.openChampionsModal = function() {
    const modal = document.getElementById('championsModal');
    if(modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

window.closeChampionsModal = function() {
    const modal = document.getElementById('championsModal');
    if(modal) { modal.classList.remove('active'); document.body.style.overflow = 'auto'; }
}

window.openChatModal = function() {
    const chatModal = document.getElementById('chatModal');
    if (chatModal) { chatModal.classList.add('active'); updateChatAccessUI(); }
}

window.closeChatModal = function() {
    const chatModal = document.getElementById('chatModal');
    if(chatModal) { chatModal.classList.remove('active'); }
}

window.toggleChatModal = function() {
    const chatModal = document.getElementById('chatModal');
    if (chatModal) {
        if (chatModal.classList.contains('active')) { closeChatModal(); } else { openChatModal(); }
    }
}

window.openRulesInfoModal = function() {
    const modal = document.getElementById('rulesInfoModal');
    if (modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

window.closeRulesInfoModal = function() {
    const modal = document.getElementById('rulesInfoModal');
    if(modal) { modal.classList.remove('active'); document.body.style.overflow = 'auto'; }
}

window.openPendaftarModal = function() {
    const modal = document.getElementById('pendaftarModal');
    if(modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

window.closePendaftarModal = function() {
    const modal = document.getElementById('pendaftarModal');
    if(modal) { modal.classList.remove('active'); document.body.style.overflow = 'auto'; }
}

window.updateChatAccessUI = function() {
    const loggedUser = localStorage.getItem('activeMemberUser');
    const chatForm = document.getElementById('chatForm');
    const chatGuestNotice = document.getElementById('chatGuestNotice');
    const liveChatForm = document.getElementById('liveChatForm');
    const liveChatGuestNotice = document.getElementById('liveChatGuestNotice');
    if (!chatForm) return;
    if (loggedUser) {
        chatForm.classList.remove('hidden');
        if(chatGuestNotice) chatGuestNotice.classList.add('hidden');
        if(liveChatForm) liveChatForm.classList.remove('hidden');
        if(liveChatGuestNotice) liveChatGuestNotice.classList.add('hidden');
    } else {
        chatForm.classList.add('hidden');
        if(chatGuestNotice) chatGuestNotice.classList.remove('hidden');
        if(liveChatForm) liveChatForm.classList.add('hidden');
        if(liveChatGuestNotice) liveChatGuestNotice.classList.remove('hidden');
    }
}

function startSessionWatcher() {
    setInterval(async () => {
        const loggedUser = localStorage.getItem('activeMemberUser');
        const localToken = localStorage.getItem('sessionToken');
        if (!loggedUser || !localToken) return;
        try {
            const userRef = doc(db, "users", loggedUser);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const userData = userSnap.data();
                if (userData.isBanned === true) {
                    localStorage.removeItem('activeMemberUser');
                    localStorage.removeItem('sessionToken');
                    checkAuthStatus();
                    showCustomAlert("AKUN DIBLOKIR", "Sesi diakhiri. Akun Anda telah di-banned oleh panitia.");
                    return;
                }
                const serverToken = userData.sessionToken;
                if (serverToken && serverToken !== localToken) {
                    localStorage.removeItem('activeMemberUser');
                    localStorage.removeItem('sessionToken');
                    checkAuthStatus();
                    showCustomAlert("SESI BERAKHIR", "Akun Anda telah login di perangkat lain.");
                }
            }
        } catch (err) { console.error("Gagal memeriksa sesi:", err); }
    }, 10000);
}

function initRealtimeWebSettings() {
    try {
        const docRef = doc(db, "settings", "website");
        onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                const bannerBadgeEl = document.getElementById('webBannerBadge');
                const bannerDotEl = document.getElementById('webBannerDot');
                const bannerTextEl = document.getElementById('webBannerText');
                const modalStatusEl = document.getElementById('modalRegStatusBadge');
                if (data.regStatus) {
                    const isOpened = data.regStatus === "OPEN";
                    if (isOpened) {
                        if (bannerTextEl) bannerTextEl.innerText = "PENDAFTARAN DIBUKA";
                        if (modalStatusEl) modalStatusEl.innerText = "ARENA REGISTRATION OPEN";
                        if (bannerBadgeEl) bannerBadgeEl.className = "inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-accent/15 border border-emerald-accent/40 text-emerald-accent text-[10px] sm:text-xs font-tech font-semibold tracking-widest uppercase mb-3 shadow-emerald-glow";
                        if (bannerDotEl) bannerDotEl.className = "w-1.5 h-1.5 rounded-full bg-emerald-accent animate-pulse";
                    } else {
                        if (bannerTextEl) bannerTextEl.innerText = "PENDAFTARAN DITUTUP";
                        if (modalStatusEl) modalStatusEl.innerText = "REGISTRATION CLOSED";
                        if (bannerBadgeEl) bannerBadgeEl.className = "inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson/15 border border-crimson/30 text-crimson text-[10px] sm:text-xs font-tech font-semibold tracking-widest uppercase mb-3 shadow-crimson-glow";
                        if (bannerDotEl) bannerDotEl.className = "w-1.5 h-1.5 rounded-full bg-crimson animate-pulse";
                    }
                }
            }
        });
    } catch (e) { console.error(e); }
}

function initRealtimeJadwal() {
    try {
        const docRef = doc(db, "settings", "jadwal_bagan");
        onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const d = docSnap.data();
                renderPublicBracket(d);
            }
        });
    } catch (e) { console.error(e); }
}

function renderPublicBracket(data) {
    const teamCount = Number.parseInt(data.totalTeams || '5', 10);
    const teamNames = Array.isArray(data.teamNames) ? data.teamNames : [];
    if (!Number.isInteger(teamCount) || teamCount < 2 || teamCount > 10) {
        console.error('Konfigurasi bagan tidak valid: jumlah tim harus antara 2 dan 10.');
        ['webUpperBracketContainer', 'webLowerBracketContainer', 'webGrandFinalContainer'].forEach(id => {
            const container = document.getElementById(id);
            if (container) container.innerHTML = '<p class="text-xs text-red-400">Konfigurasi bagan tidak valid.</p>';
        });
        return;
    }
    const bracket = createDoubleEliminationBracket(teamCount);
    const matchData = data.bracketMatches || {};
    const resolved = resolveDoubleEliminationBracket(bracket, teamNames, matchData);
    const summary = document.getElementById('webBracketTeamBadge');
    if (summary) summary.innerText = `${teamCount} TIM | DOUBLE ELIMINATION`;

    const sourceLabel = source => {
        if (source.type === 'bye') return 'BYE';
        if (source.type === 'team') return `Tim ${source.index + 1}`;
        return `${source.result === 'winner' ? 'Pemenang' : 'Kalah'} ${source.id}`;
    };
    const slotValue = (match, side) => {
        const result = resolved.results.get(match.id);
        const team = result && result[side];
        if (team) return escapeBracketHtml(team);
        const source = match[side === 'first' ? 'first' : 'second'];
        const upstream = source.type === 'match' ? resolved.results.get(source.id) : null;
        if (upstream && upstream[`${source.result}Known`]) return '-';
        return escapeBracketHtml(sourceLabel(source));
    };
    const cardWidth = 190;
    const cardHeight = 108;
    const roundGap = 72;
    const rowGap = 124;
    const headerHeight = 34;
    const renderMatch = match => {
        const result = resolved.results.get(match.id);
        const matchInfo = matchData[match.id] || {};
        const isFinal = match.id === 'GF' || match.id === 'GF2';
        let status = matchInfo.status || 'TBA';
        let statusClass = 'bg-slate-800 text-slate-400';
        if (result && result.isBye) {
            status = 'BYE';
            statusClass = 'bg-sky-500/20 text-sky-400';
        } else if (status === 'LIVE') {
            statusClass = 'bg-crimson/20 text-crimson animate-pulse';
        } else if (status === 'SELESAI') {
            statusClass = 'bg-emerald-500/20 text-emerald-accent';
        }
        const winner = result && result.winner ? escapeBracketHtml(result.winner) : (result && result.isBye ? escapeBracketHtml(result.first || result.second || '-') : '-');
        const scoreParts = String(matchInfo.score || '').match(/^\s*(\d+)\s*-\s*(\d+)\s*$/);
        const firstScore = scoreParts ? scoreParts[1] : '-';
        const secondScore = scoreParts ? scoreParts[2] : '-';
        const cardClass = isFinal ? 'bracket-final-match' : match.id.charAt(0) === 'L' ? 'bracket-lower-match' : 'bracket-upper-match';
        return `
            <article class="bracket-match-card ${cardClass}">
                <div class="bracket-match-heading">
                    <span>${escapeBracketHtml(match.id === 'GF' ? 'GRAND FINAL' : match.id === 'GF2' ? 'FINAL RESET' : `MATCH ${match.id}`)}</span>
                    <span class="px-2 py-0.5 ${statusClass} rounded font-bold text-[9px]">${escapeBracketHtml(status)}</span>
                </div>
                <div class="bracket-match-time"><i class="fa-regular fa-clock mr-1"></i>${escapeBracketHtml(matchInfo.datetime || 'Jadwal TBA')}</div>
                <div class="bracket-competitors">
                    <div class="bracket-team-row"><span>${slotValue(match, 'first')}</span><strong>${escapeBracketHtml(firstScore)}</strong></div>
                    <div class="bracket-team-row"><span>${slotValue(match, 'second')}</span><strong>${escapeBracketHtml(secondScore)}</strong></div>
                </div>
                <div class="bracket-match-winner">
                    <span>${result && result.isBye ? 'LOLOS:' : 'WINNER:'}</span>
                    <strong>${winner}</strong>
                </div>
            </article>
        `;
    };
    const renderBracket = (containerId, rounds, bracketName) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        if (!rounds.length) {
            container.innerHTML = '<p class="text-xs text-slate-500">Belum ada pertandingan di bracket ini.</p>';
            return;
        }

        const roundStep = cardWidth + roundGap;
        const positions = new Map();
        rounds.forEach((round, roundIndex) => {
            round.forEach((match, matchIndex) => {
                const parents = [match.first, match.second]
                    .filter(source => source.type === 'match')
                    .map(source => positions.get(source.id))
                    .filter(Boolean);
                const center = roundIndex === 0 || !parents.length
                    ? cardHeight / 2 + matchIndex * rowGap
                    : parents.reduce((sum, parent) => sum + parent.center, 0) / parents.length;
                positions.set(match.id, { roundIndex, center });
            });
        });

        const boardWidth = rounds.length * roundStep - roundGap;
        const lastCenter = Math.max(...Array.from(positions.values(), position => position.center));
        const boardHeight = headerHeight + lastCenter + cardHeight / 2 + 12;
        const paths = [];
        rounds.forEach((round, roundIndex) => {
            if (roundIndex === 0) return;
            round.forEach(match => {
                const target = positions.get(match.id);
                [match.first, match.second].forEach(source => {
                    const parent = source.type === 'match' ? positions.get(source.id) : null;
                    if (!parent) return;
                    const startX = parent.roundIndex * roundStep + cardWidth;
                    const endX = roundIndex * roundStep;
                    const middleX = startX + (endX - startX) / 2;
                    const startY = headerHeight + parent.center;
                    const endY = headerHeight + target.center;
                    paths.push(`<path d="M ${startX} ${startY} H ${middleX} V ${endY} H ${endX}" />`);
                });
            });
        });

        const roundsHtml = rounds.map((round, roundIndex) => `
            <section class="bracket-round" style="left:${roundIndex * roundStep}px">
                <h3 class="bracket-round-heading">${escapeBracketHtml(bracketName)} | RONDE ${roundIndex + 1}</h3>
                ${round.map(match => {
                    const position = positions.get(match.id);
                    return `<div class="bracket-positioned-match" style="top:${headerHeight + position.center - cardHeight / 2}px">${renderMatch(match)}</div>`;
                }).join('')}
            </section>
        `).join('');
        container.innerHTML = `
            <div class="bracket-board" style="width:${boardWidth}px;height:${boardHeight}px">
                <svg class="bracket-connectors" width="${boardWidth}" height="${boardHeight}" viewBox="0 0 ${boardWidth} ${boardHeight}" aria-hidden="true">${paths.join('')}</svg>
                ${roundsHtml}
            </div>
        `;
    };

    renderBracket('webUpperBracketContainer', bracket.upperRounds, 'UPPER');
    renderBracket('webLowerBracketContainer', bracket.lowerRounds, 'LOWER');
    const finalContainer = document.getElementById('webGrandFinalContainer');
    if (finalContainer) {
        const resetFinalHtml = resolved.final.winnerSide === 'second' && matchData.GF && matchData.GF.status === 'SELESAI'
            ? `<h3 class="text-xs font-bold uppercase text-red-400 mb-3">Grand Final Reset</h3>${renderMatch(bracket.finalReset)}`
            : '';
        finalContainer.innerHTML = `${renderMatch(bracket.final)}${resetFinalHtml}`;
    }
}

let globalPublicApplicantsCache = [];
function initPublicPendaftar() {
    try {
        onSnapshot(query(collection(db, "pendaftar"), where("status", "==", "Approved")), (snapshot) => {
            const totalEl = document.getElementById('pubStatTotal');
            const timEl = document.getElementById('pubStatTim');
            if (totalEl) totalEl.innerText = snapshot.size;
            if (timEl) timEl.innerText = Math.floor(snapshot.size / 5) + " Tim";
            
            globalPublicApplicantsCache = [];
            snapshot.forEach((d) => {
                globalPublicApplicantsCache.push(d.data());
            });
            renderPublicPendaftarList(globalPublicApplicantsCache);
        });
    } catch (e) { console.error(e); }
}

window.filterPublicPendaftar = function(keyword) {
    const filtered = globalPublicApplicantsCache.filter(item => 
        (item.nama && item.nama.toLowerCase().includes(keyword.toLowerCase())) ||
        (item.idMl && item.idMl.toLowerCase().includes(keyword.toLowerCase()))
    );
    renderPublicPendaftarList(filtered);
}

function renderPublicPendaftarList(listData) {
    const container = document.getElementById('publicPendaftarList');
    if (!container) return;
    if (listData.length === 0) {
        container.innerHTML = '<div class="text-center text-slate-500 py-8">Tidak ada peserta yang ditemukan.</div>';
        return;
    }
    let html = '';
    listData.forEach((data, idx) => {
        html += `
            <div class="bg-obsidian border border-obsidian-border rounded-xl p-3 flex items-center justify-between">
                <div class="flex items-center gap-3 overflow-hidden mr-2">
                    <span class="text-amber-400 font-bold font-tech shrink-0">#${idx + 1}</span>
                    <h4 class="text-white font-bold text-xs uppercase tracking-wide truncate">${data.nama || '-'}</h4>
                </div>
                <span class="px-2 py-0.5 bg-emerald-500/15 text-emerald-accent border border-emerald-500/30 rounded font-bold text-[9px] shrink-0">CONFIRMED</span>
            </div>
        `;
    });
    container.innerHTML = html;
}

function initRealtimeChats() {
    try {
        onSnapshot(query(collection(db, "chats"), orderBy("time", "asc")), (snapshot) => {
            const chatBox = document.getElementById('chatBox');
            if (!chatBox) return;
            if (snapshot.empty) {
                chatBox.innerHTML = '<div class="text-center text-slate-500 py-6">Belum ada obrolan global.</div>';
                return;
            }
            const loggedUser = localStorage.getItem('activeMemberUser');
            let html = '';
            snapshot.forEach((docSnap) => {
                const c = docSnap.data();
                const isMe = loggedUser && c.username && (c.username.toLowerCase() === loggedUser.toLowerCase());
                let formattedTime = (c.time && c.time.toDate) ? c.time.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
                if (isMe) {
                    html += `<div class="flex flex-col items-end"><span class="text-[9px] text-slate-400 mb-0.5">${c.username || ''} ${formattedTime}</span><div class="bg-sky-500 text-black px-3 py-1.5 rounded-xl rounded-tr-none max-w-[85%] break-words font-semibold shadow-md">${escapeHtml(c.message || '')}</div></div>`;
                } else {
                    html += `<div class="flex flex-col items-start"><span class="text-[9px] text-emerald-accent mb-0.5 font-bold">${c.username || ''} <span class="text-slate-400 font-normal">${formattedTime}</span></span><div class="bg-obsidian-card border border-obsidian-border text-slate-200 px-3 py-1.5 rounded-xl rounded-tl-none max-w-[85%] break-words shadow-md">${escapeHtml(c.message || '')}</div></div>`;
                }
            });
            chatBox.innerHTML = html;
            chatBox.scrollTop = chatBox.scrollHeight;
        });
    } catch(e) { console.error(e); }
}

function initRealtimeLiveChats() {
    try {
        onSnapshot(query(collection(db, "live_chats"), orderBy("time", "asc")), (snapshot) => {
            const liveChatBox = document.getElementById('liveChatBox');
            if (!liveChatBox) return;
            if (snapshot.empty) {
                liveChatBox.innerHTML = '<div class="text-center text-slate-500 py-8">Belum ada komentar live.</div>';
                return;
            }
            const loggedUser = localStorage.getItem('activeMemberUser');
            let html = '';
            snapshot.forEach((docSnap) => {
                const c = docSnap.data();
                const isMe = loggedUser && c.username && (c.username.toLowerCase() === loggedUser.toLowerCase());
                let formattedTime = (c.time && c.time.toDate) ? c.time.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
                if (isMe) {
                    html += `<div class="flex flex-col items-end"><span class="text-[9px] text-slate-400 mb-0.5">${c.username || ''} ${formattedTime}</span><div class="bg-crimson text-white px-3 py-1.5 rounded-xl rounded-tr-none max-w-[85%] break-words font-semibold shadow-md">${escapeHtml(c.message || '')}</div></div>`;
                } else {
                    html += `<div class="flex flex-col items-start"><span class="text-[9px] text-sky-400 mb-0.5 font-bold">${c.username || ''} <span class="text-slate-400 font-normal">${formattedTime}</span></span><div class="bg-obsidian-card border border-obsidian-border text-slate-200 px-3 py-1.5 rounded-xl rounded-tl-none max-w-[85%] break-words shadow-md">${escapeHtml(c.message || '')}</div></div>`;
                }
            });
            liveChatBox.innerHTML = html;
            liveChatBox.scrollTop = liveChatBox.scrollHeight;
        });
    } catch(e) { console.error(e); }
}

window.handleSendChat = async function(e) {
    e.preventDefault();
    const loggedUser = localStorage.getItem('activeMemberUser');
    const input = document.getElementById('chatMessageInput');
    if (!loggedUser || !input || !input.value.trim()) return;
    const msg = input.value.trim();
    input.value = '';
    try { await addDoc(collection(db, "chats"), { username: loggedUser, message: msg, time: serverTimestamp() }); } catch (err) { console.error(err); }
}

window.handleSendLiveChat = async function(e) {
    e.preventDefault();
    const loggedUser = localStorage.getItem('activeMemberUser');
    const input = document.getElementById('liveChatMessageInput');
    if (!loggedUser || !input || !input.value.trim()) return;
    const msg = input.value.trim();
    input.value = '';
    try { await addDoc(collection(db, "live_chats"), { username: loggedUser, message: msg, time: serverTimestamp() }); } catch (err) { console.error(err); }
}

function escapeHtml(text) {
    if (!text) return '';
    return text.toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

window.showCustomAlert = function(title, text) {
    const titleEl = document.getElementById('messageTitle');
    const textEl = document.getElementById('messageText');
    if(titleEl) titleEl.innerText = title;
    if(textEl) textEl.innerText = text;
    openModal('messageModal');
}

let currentIndex = 0;
function getTotalSlides() {
    const slidesContainer = document.getElementById('carouselSlides');
    return slidesContainer ? slidesContainer.children.length : 4;
}

function updateSlidePosition() {
    const slidesContainer = document.getElementById('carouselSlides');
    if (!slidesContainer) return;
    slidesContainer.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
}

window.nextSlide = function() {
    const total = getTotalSlides();
    if (total === 0) return;
    currentIndex = (currentIndex + 1) % total;
    updateSlidePosition();
}

window.prevSlide = function() {
    const total = getTotalSlides();
    if (total === 0) return;
    currentIndex = (currentIndex - 1 + total) % total;
    updateSlidePosition();
}

setInterval(nextSlide, 4500);

window.checkAuthStatus = function() {
    const loggedUser = localStorage.getItem('activeMemberUser');
    const authGuestMenu = document.getElementById('authGuestMenu');
    const authMemberMenu = document.getElementById('authMemberMenu');
    const mobileAuthGuest = document.getElementById('mobileAuthGuest');
    const mobileAuthMember = document.getElementById('mobileAuthMember');
    const loggedInUserBadge = document.getElementById('loggedInUserBadge');
    const mobileUserBadge = document.getElementById('mobileUserBadge');
    const activeAccountDisplay = document.getElementById('activeAccountDisplay');

    if (loggedUser) {
        if (authGuestMenu) authGuestMenu.classList.add('hidden');
        if (authMemberMenu) authMemberMenu.classList.remove('hidden');
        if (mobileAuthGuest) mobileAuthGuest.classList.add('hidden');
        if (mobileAuthMember) mobileAuthMember.classList.remove('hidden');
        if (loggedInUserBadge) loggedInUserBadge.innerText = loggedUser;
        if (mobileUserBadge) mobileUserBadge.innerText = 'Akun: ' + loggedUser;
        if (activeAccountDisplay) activeAccountDisplay.innerText = loggedUser;
    } else {
        if (authGuestMenu) authGuestMenu.classList.remove('hidden');
        if (authMemberMenu) authMemberMenu.classList.add('hidden');
        if (mobileAuthGuest) mobileAuthGuest.classList.remove('hidden');
        if (mobileAuthMember) mobileAuthMember.classList.add('hidden');
    }

    const cardAuthAction = document.getElementById('cardAuthAction');
    const cardIcon = document.getElementById('cardIcon');
    const cardTitle = document.getElementById('cardTitle');
    const cardDesc = document.getElementById('cardDesc');
    const lockStatusText = document.getElementById('lockStatusText');

    if (cardAuthAction) {
        if (loggedUser) {
            if(cardIcon) cardIcon.className = "fa-solid fa-circle-check";
            if(cardTitle) cardTitle.innerText = "STATUS: TERLOGIN";
            if(cardDesc) cardDesc.innerHTML = `Masuk sebagai <strong class="text-emerald-accent">${loggedUser}</strong>.`;
            cardAuthAction.onclick = () => showCustomAlert("INFO AKUN", `Anda sudah login sebagai ${loggedUser}`);
            if(lockStatusText) lockStatusText.innerHTML = '<span class="text-emerald-accent"><i class="fa-solid fa-unlock text-[10px]"></i> (Akses Terbuka)</span>';
        } else {
            if(cardIcon) cardIcon.className = "fa-solid fa-right-to-bracket";
            if(cardTitle) cardTitle.innerText = "1. LOGIN / BUAT AKUN";
            if(cardDesc) cardDesc.innerText = "Masuk ke akun Anda atau daftar baru.";
            cardAuthAction.onclick = () => openModal('loginModal');
            if(lockStatusText) lockStatusText.innerHTML = '<span class="text-amber-400"><i class="fa-solid fa-lock text-[10px]"></i> (Login dulu)</span>';
        }
    }
    updateChatAccessUI();
}

window.handleCardAuthClick = function() {
    if (!localStorage.getItem('activeMemberUser')) openModal('loginModal');
}

window.handleTournamentCardClick = async function() {
    const loggedUser = localStorage.getItem('activeMemberUser');
    if (!loggedUser) {
        showCustomAlert("AKSES DITUTUP", "Silakan Login atau Buat Akun terlebih dahulu!");
        openModal('loginModal');
        return;
    }
    try {
        const q = query(collection(db, "pendaftar"), where("usernameDb", "==", loggedUser));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            showCustomAlert("SUDAH MENDAFTAR", `Akun ${loggedUser} sudah pernah terdaftar di turnamen ini!`);
        } else {
            openModal('registerModal');
        }
    } catch (err) {
        openModal('registerModal');
    }
}

window.handleRegisterAccount = async function(event) {
    event.preventDefault();
    const username = document.getElementById('regUser').value.trim().toLowerCase();
    const password = document.getElementById('regPass').value.trim();
    const btn = document.getElementById('regBtn');
    btn.innerText = "MENDAFTARKAN...";
    btn.disabled = true;
    try {
        const userRef = doc(db, "users", username);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            showCustomAlert("GAGAL", "Username sudah dipakai!");
            return;
        }
        const sessionToken = Math.random().toString(36).substring(2) + Date.now().toString(36);
        await setDoc(userRef, { username, password, sessionToken, isBanned: false, createdAt: serverTimestamp() });
        closeModal('registerAccountModal');
        localStorage.setItem('activeMemberUser', username);
        localStorage.setItem('sessionToken', sessionToken);
        checkAuthStatus();
        showToast("Akun berhasil dibuat dan otomatis login!", "success");
        event.target.reset();
    } catch (error) {
        showCustomAlert("KESALAHAN", "Gagal mendaftar akun.");
    } finally {
        btn.innerText = "DAFTAR";
        btn.disabled = false;
    }
}

window.handleLogin = async function(event) {
    event.preventDefault();
    const username = document.getElementById('loginUser').value.trim().toLowerCase();
    const password = document.getElementById('loginPass').value.trim();
    const btn = document.getElementById('loginBtn');
    btn.innerText = "MENGECEK...";
    btn.disabled = true;
    try {
        const userRef = doc(db, "users", username);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
            showCustomAlert("GAGAL", "Username tidak ditemukan!");
            return;
        }
        const userData = userSnap.data();
        if (userData.isBanned === true) {
            showCustomAlert("DIBLOKIR", "Akun Anda di-banned panitia!");
            return;
        }
        if (userData.password !== password) {
            showCustomAlert("GAGAL", "Password salah!");
            return;
        }
        const sessionToken = Math.random().toString(36).substring(2) + Date.now().toString(36);
        await updateDoc(userRef, { sessionToken });
        localStorage.setItem('activeMemberUser', username);
        localStorage.setItem('sessionToken', sessionToken);
        closeModal('loginModal');
        checkAuthStatus();
        showToast(`Selamat datang kembali, ${username}!`, "success");
        event.target.reset();
    } catch (error) {
        showCustomAlert("KESALAHAN", "Gagal login.");
    } finally {
        btn.innerText = "MASUK AKUN";
        btn.disabled = false;
    }
}

window.handleLogout = function() {
    const modal = document.getElementById('customLogoutModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

window.executeLogout = async function() {
    const modal = document.getElementById('customLogoutModal');
    if (modal) {
        modal.classList.add('hidden');
    }
    const loggedUser = localStorage.getItem('activeMemberUser');
    if (loggedUser) {
        try { 
            await updateDoc(doc(db, "users", loggedUser), { sessionToken: "" }); 
        } catch(e){} 
    }
    localStorage.removeItem('activeMemberUser');
    localStorage.removeItem('sessionToken');
    checkAuthStatus();
    showToast("Anda telah keluar dari akun.", "success");
}

window.handleFormSubmit = async function(event) {
    event.preventDefault();
    const loggedUser = localStorage.getItem('activeMemberUser');
    if (!loggedUser) {
        showCustomAlert("SESI HABIS", "Silakan login kembali.");
        openModal('loginModal');
        return;
    }
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.innerText = "MENGIRIM...";
    submitBtn.disabled = true;
    try {
        await addDoc(collection(db, "pendaftar"), {
            nama: document.getElementById('tNama').value.trim(),
            idMl: document.getElementById('tIdMI').value.trim(),
            role1: document.getElementById('tRole1').value,
            whatsapp: document.getElementById('tWhatsapp').value.trim(),
            role2: document.getElementById('tRole2').value,
            payment: document.getElementById('tPayment').value,
            usernameDb: loggedUser,
            status: "Pending",
            waktuDaftar: serverTimestamp()
        });
        closeModal('registerModal');
        showToast("Pendaftaran berhasil dikirim! Menunggu konfirmasi panitia.", "success");
        event.target.reset();
    } catch (error) {
        showCustomAlert("KESALAHAN", "Gagal menyimpan data.");
    } finally {
        submitBtn.innerText = "SUBMIT";
        submitBtn.disabled = false;
    }
}
