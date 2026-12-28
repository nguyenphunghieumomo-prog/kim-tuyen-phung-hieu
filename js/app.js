const $ = s => document.querySelector(s);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// Tên khách: index.html?khach=Anh%20Quân
const guestParam = new URLSearchParams(location.search).get('khach');
const guest = guestParam?.trim().slice(0, 60) || '';
$('.guest').textContent = guest || 'Quý khách';
if (guest) $('#wName').value = guest;
$('#coverPhoto').src = CONFIG.coverPhoto;

// Mở thiệp + nhạc
const music = $('#music'), musicBtn = $('#musicBtn');
const play = () => music.play().catch(() => {});
music.onplay = () => { musicBtn.classList.add('on'); musicBtn.setAttribute('aria-pressed', 'true'); };
music.onpause = () => { musicBtn.classList.remove('on'); musicBtn.setAttribute('aria-pressed', 'false'); };
musicBtn.onclick = () => music.paused ? play() : music.pause();
$('#open').onclick = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('#cover').classList.add('hide');
  } else {
    $('.card').classList.add('opening');
    setTimeout(() => $('#cover').classList.add('hide'), 650);
  }
  document.body.classList.remove('locked');
  musicBtn.disabled = false;
  play();
  startPetals();
  startGlitter();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !music.paused) music.pause();
  if (document.hidden) {
    stopPetals();
    stopGlitter();
  } else {
    startPetals();
    startGlitter();
  }
});

// Hiện nội dung nhẹ nhàng khi cuộn tới; bỏ hiệu ứng nếu khách chọn giảm chuyển động.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {threshold:0.12, rootMargin:'0px 0px -30px 0px'});
  document.querySelectorAll('main section:not(.photo-cover)').forEach(section => {
    section.classList.add('reveal');
    revealObserver.observe(section);
  });
}

// Cánh hoa rơi: giới hạn số lượng và chỉ chạy khi trang đang hiển thị.
const maxPetals = 12;
let petalTimer = null;
function stopPetals() {
  clearInterval(petalTimer);
  petalTimer = null;
  document.querySelectorAll('.petal').forEach(petal => petal.remove());
}
function startPetals() {
  if (reduceMotion.matches || document.hidden || document.body.classList.contains('locked') || petalTimer) return;
  petalTimer = setInterval(() => {
    if (document.hidden || document.querySelectorAll('.petal').length >= maxPetals) return;
    const p = el('i', {className:'petal'});
    p.style.left = Math.random()*100 + 'vw';
    p.style.animationDuration = 6 + Math.random()*5 + 's';
    p.onanimationend = () => p.remove();
    document.body.append(p);
  }, 900);
}
const maxGlitter = 16;
let glitterTimer = null;
function stopGlitter() {
  clearInterval(glitterTimer);
  glitterTimer = null;
  document.querySelectorAll('.glitter').forEach(glitter => glitter.remove());
}
function startGlitter() {
  if (reduceMotion.matches || document.hidden || document.body.classList.contains('locked') || glitterTimer) return;
  glitterTimer = setInterval(() => {
    if (document.hidden || document.querySelectorAll('.glitter').length >= maxGlitter) return;
    const glitter = el('i', {className:'glitter', 'aria-hidden':'true'});
    glitter.style.left = `${Math.random() * 100}vw`;
    glitter.style.setProperty('--drift', `${Math.round(Math.random() * 100 - 50)}px`);
    glitter.style.animationDuration = `${4 + Math.random() * 3}s`;
    glitter.onanimationend = () => glitter.remove();
    document.body.append(glitter);
  }, 260);
}
reduceMotion.addEventListener?.('change', event => {
  if (event.matches) {
    stopPetals();
    stopGlitter();
  } else {
    startPetals();
    startGlitter();
  }
});

// Đếm ngược
function tick() {
  const s = Math.max(0, Math.floor((new Date(CONFIG.date) - Date.now())/1000));
  const parts = [[Math.floor(s/86400),'ngày'],[Math.floor(s/3600)%24,'giờ'],[Math.floor(s/60)%60,'phút'],[s%60,'giây']];
  $('#countdown').innerHTML = parts.map(([v,l]) => `<div><b>${v}</b>${l}</div>`).join('');
}
tick(); setInterval(tick, 1000);

// Lịch tháng 01/2027 (ngày 1 là thứ Sáu)
['T2','T3','T4','T5','T6','T7','CN', ...Array(4).fill(''), ...Array.from({length:31}, (_,i) => i+1)]
  .forEach(d => $('#calendar').append(el('span', {textContent:d, className: d === 16 ? 'day' : ''})));

// Album 3D: bấm nút, bấm ảnh, vuốt, tự chuyển
let cur = 0, timer;
const slides = CONFIG.photos.map((src, i) => {
  const f = el('figure', {textContent:`Thêm ảnh ${src}`});
  const img = el('img', {src, alt:`Ảnh cưới ${i+1}`, loading:'lazy', decoding:'async'});
  img.onerror = () => img.remove();
  f.append(img); $('#album').append(f); return f;
});
const viewer = $('#photoViewer'), viewerImage = $('#viewerImage');
function showPhoto(i) {
  cur = (i + slides.length) % slides.length;
  viewerImage.src = CONFIG.photos[cur];
  viewerImage.alt = `Ảnh cưới ${cur + 1}`;
  $('#viewerCaption').textContent = `Ảnh ${cur + 1} / ${slides.length}`;
}
function openViewer(i) {
  showPhoto(i);
  if (!viewer.open) viewer.showModal();
}
slides.forEach((slide, i) => { slide.onclick = () => openViewer(i); });
function go(i) {
  const n = slides.length; cur = (i+n)%n;
  slides.forEach((f, k) => {
    let d = (k - cur + n) % n; if (d > n/2) d -= n;
    f.style.transform = `translateX(${d*90}px) scale(${1-Math.abs(d)*.14}) rotateY(${-d*22}deg)`;
    f.style.zIndex = 10 - Math.abs(d);
    f.style.opacity = Math.abs(d) > 2 ? 0 : 1 - Math.abs(d)*.25;
  });
  clearInterval(timer); timer = setInterval(() => go(cur+1), 4000);
}
$('#prev').onclick = () => go(cur-1); $('#next').onclick = () => go(cur+1);
$('#photoClose').onclick = () => viewer.close();
$('#photoPrev').onclick = () => showPhoto(cur - 1);
$('#photoNext').onclick = () => showPhoto(cur + 1);
let albumX = null, suppressAlbumClick = false;
$('#album').ontouchstart = e => albumX = e.touches[0].clientX;
$('#album').ontouchend = e => {
  if (albumX === null) return;
  const dx = e.changedTouches[0].clientX - albumX;
  if (Math.abs(dx) > 40) {
    suppressAlbumClick = true;
    go(cur + (dx < 0 ? 1 : -1));
    setTimeout(() => { suppressAlbumClick = false; }, 0);
  }
  albumX = null;
};
slides.forEach((slide, i) => {
  slide.onclick = () => { if (!suppressAlbumClick) openViewer(i); };
});
let viewerX = null;
viewer.ontouchstart = e => viewerX = e.touches[0].clientX;
viewer.ontouchend = e => {
  if (viewerX === null) return;
  const dx = e.changedTouches[0].clientX - viewerX;
  if (Math.abs(dx) > 40) showPhoto(cur + (dx < 0 ? 1 : -1));
  viewerX = null;
};
go(0);

// Địa điểm + bản đồ
CONFIG.places.forEach(p => {
  const q = encodeURIComponent(p.address);
  const directionsUrl = p.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${q}`;
  $('#places').insertAdjacentHTML('beforeend', `<div class="place"><h3>${p.name}</h3><p>${p.address || 'Sẽ cập nhật'}</p>` +
    (p.address ? `<iframe loading="lazy" title="${p.name}" src="https://maps.google.com/maps?q=${q}&output=embed"></iframe><a target="_blank" rel="noopener" href="${directionsUrl}">Chỉ đường</a>` : '') + '</div>');
});

CONFIG.timeline.forEach(([t, n]) => $('#timeline').insertAdjacentHTML('beforeend', `<li><b>${t}</b><span>${n}</span></li>`));

// Lưu bút: đồng bộ qua Firebase Realtime Database; chỉ hiển thị bằng textContent.
function showWish(w) {
  if (!w || typeof w.name !== 'string' || typeof w.text !== 'string') return;
  const li = el('li'); li.append(el('b', {textContent:w.name}), el('p', {textContent:w.text})); $('#wishes').prepend(li);
}
const wishMsg = $('#wishMsg');
const dbBase = CONFIG.dbUrl.replace(/\/$/, '');
async function loadWishes() {
  if (!dbBase) {
    wishMsg.textContent = 'Sổ lưu bút đang chờ cấu hình Firebase.';
    return;
  }
  try {
    const url = `${dbBase}/wishes.json?orderBy=%22$key%22&limitToLast=50`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
    const data = await res.json();
    if (data && typeof data === 'object') Object.values(data).forEach(showWish);
  } catch {
    wishMsg.textContent = 'Chưa tải được sổ lưu bút. Vui lòng thử lại sau.';
  }
}
loadWishes();
$('#wishForm').onsubmit = async e => {
  e.preventDefault();
  const w = {name:$('#wName').value.trim(), text:$('#wText').value.trim()};
  if (!w.name || !w.text) return;
  if (!dbBase) {
    wishMsg.textContent = 'Chưa gửi được: thiệp chưa kết nối Firebase.';
    return;
  }
  const submitButton = $('#wishForm button[type="submit"]') || $('#wishForm button');
  submitButton.disabled = true;
  wishMsg.textContent = 'Đang gửi lời chúc…';
  try {
    const res = await fetch(`${dbBase}/wishes.json`, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...w, time:Date.now()})
    });
    if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
    showWish(w);
    $('#wText').value = '';
    wishMsg.textContent = 'Đã gửi lời chúc. Cảm ơn bạn!';
  } catch {
    wishMsg.textContent = 'Chưa gửi được lời chúc. Vui lòng thử lại sau.';
  } finally {
    submitButton.disabled = false;
  }
};

// Xác nhận tham dự
$('#rsvpBtn').onclick = () => { $('#rName').value ||= guest || ''; $('#rMsg').textContent = ''; $('#rsvp').showModal(); };
$('#rClose').onclick = () => $('#rsvp').close();
$('#rsvpForm').onsubmit = async e => {
  e.preventDefault();
  const msg = $('#rMsg'), name = $('#rName').value.trim();
  if (!name) return;
  if (!CONFIG.dbUrl) { msg.textContent = 'Chưa gửi được: thiệp chưa kết nối nơi nhận phản hồi.'; return; }
  msg.textContent = 'Đang gửi…';
  try {
    const res = await fetch(`${CONFIG.dbUrl.replace(/\/$/, '')}/rsvp.json`, {method:'POST',
      body: JSON.stringify({name, attend: $('#rAttend').value, count: Number($('#rCount').value), time: Date.now()})});
    if (!res.ok) throw new Error(res.status);
    msg.textContent = 'Đã gửi xác nhận. Cảm ơn bạn!';
  } catch { msg.textContent = 'Chưa gửi được, bạn thử lại giúp nhé.'; }
};
