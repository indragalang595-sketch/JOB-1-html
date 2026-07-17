// ================== LIVE CLOCK ==================
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const clockEl = document.getElementById('liveClock');
  if (clockEl) clockEl.textContent = `${h}:${m}:${s}`;
}
updateClock();
setInterval(updateClock, 1000);

// ================== MOBILE SIDEBAR TOGGLE ==================
const sidebar = document.getElementById('sidebar');
const mobileToggle = document.getElementById('mobileToggle');
const sidebarOverlay = document.getElementById('sidebarOverlay');

if (mobileToggle) {
  mobileToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
    sidebarOverlay.classList.toggle('active');
  });
  sidebarOverlay.addEventListener('click', () => {
    sidebar.classList.remove('active');
    sidebarOverlay.classList.remove('active');
  });
}

// ================== SENSOR LIVE SIMULATION ==================
let sensorData = {
  temp: 28.4,
  humid: 62,
  light: 540
};

function randomWalk(value, min, max, step) {
  let newValue = value + (Math.random() - 0.5) * step;
  if (newValue < min) newValue = min;
  if (newValue > max) newValue = max;
  return newValue;
}

function updateSensorDisplay() {
  sensorData.temp = randomWalk(sensorData.temp, 18, 40, 1.2);
  sensorData.humid = randomWalk(sensorData.humid, 30, 90, 2.5);
  sensorData.light = randomWalk(sensorData.light, 100, 950, 30);

  const tempValueEl = document.getElementById('tempValue');
  const humidValueEl = document.getElementById('humidValue');
  const lightValueEl = document.getElementById('lightValue');

  if (tempValueEl) tempValueEl.innerHTML = `${sensorData.temp.toFixed(1)}<span class="unit">°C</span>`;
  if (humidValueEl) humidValueEl.innerHTML = `${Math.round(sensorData.humid)}<span class="unit">%</span>`;
  if (lightValueEl) lightValueEl.innerHTML = `${Math.round(sensorData.light)}<span class="unit">lux</span>`;

  const tempBar = document.getElementById('tempBar');
  const humidBar = document.getElementById('humidBar');
  const lightBar = document.getElementById('lightBar');

  if (tempBar) tempBar.style.width = `${((sensorData.temp - 18) / (40 - 18)) * 100}%`;
  if (humidBar) humidBar.style.width = `${sensorData.humid}%`;
  if (lightBar) lightBar.style.width = `${(sensorData.light / 1000) * 100}%`;

  updateChart();
}

setInterval(updateSensorDisplay, 2500);

// ================== CHART (CANVAS, NO LIBRARY) ==================
const chartCanvas = document.getElementById('sensorChart');
let chartHistory = {
  temp: [],
  humid: [],
  light: []
};

function initChartHistory() {
  for (let i = 0; i < 20; i++) {
    chartHistory.temp.push(28 + Math.random() * 4);
    chartHistory.humid.push(55 + Math.random() * 15);
    chartHistory.light.push(450 + Math.random() * 200);
  }
}
initChartHistory();

function resizeChartCanvas() {
  if (!chartCanvas) return;
  const rect = chartCanvas.parentElement.getBoundingClientRect();
  chartCanvas.width = rect.width;
  chartCanvas.height = rect.height;
  drawChart();
}

function normalize(arr, min, max) {
  return arr.map((v) => 1 - (v - min) / (max - min));
}

function drawLine(ctx, data, color, height, width, min, max) {
  const norm = normalize(data, min, max);
  const stepX = width / (norm.length - 1);

  ctx.beginPath();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';

  norm.forEach((v, i) => {
    const x = i * stepX;
    const y = v * (height - 20) + 10;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // gradient fill below line
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, color.replace(')', ', 0.18)').replace('rgb', 'rgba'));
  gradient.addColorStop(1, color.replace(')', ', 0)').replace('rgb', 'rgba'));

  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
}

function drawChart() {
  if (!chartCanvas) return;
  const ctx = chartCanvas.getContext('2d');
  const width = chartCanvas.width;
  const height = chartCanvas.height;

  ctx.clearRect(0, 0, width, height);

  // grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = (height / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  drawLine(ctx, chartHistory.temp, 'rgb(249,115,22)', height, width, 18, 40);
  drawLine(ctx, chartHistory.humid, 'rgb(6,182,212)', height, width, 30, 90);
  drawLine(ctx, chartHistory.light.map(v => 18 + (v / 1000) * 22), 'rgb(250,204,21)', height, width, 18, 40);
}

function updateChart() {
  chartHistory.temp.push(sensorData.temp);
  chartHistory.humid.push(sensorData.humid);
  chartHistory.light.push(sensorData.light);

  if (chartHistory.temp.length > 20) chartHistory.temp.shift();
  if (chartHistory.humid.length > 20) chartHistory.humid.shift();
  if (chartHistory.light.length > 20) chartHistory.light.shift();

  drawChart();
}

window.addEventListener('resize', resizeChartCanvas);
window.addEventListener('load', resizeChartCanvas);
setTimeout(resizeChartCanvas, 100);

// ================== ACTUATOR TOGGLE + LOG ==================
const logList = document.getElementById('logList');

function addLogEntry(title, desc, type = 'info') {
  const item = document.createElement('div');
  item.className = 'log-item';
  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  item.innerHTML = `
    <div class="log-dot-wrap">
      <div class="log-dot ${type}"></div>
      <div class="log-line"></div>
    </div>
    <div class="log-content">
      <h5>${title}</h5>
      <p>${desc} • ${timeStr}</p>
    </div>
  `;
  logList.prepend(item);

  // limit to 30 entries
  while (logList.children.length > 30) {
    logList.removeChild(logList.lastChild);
  }
}

document.querySelectorAll('.toggle-switch input[type="checkbox"]').forEach((toggle) => {
  toggle.addEventListener('change', (e) => {
    const targetId = e.target.getAttribute('data-target');
    const name = e.target.getAttribute('data-name');
    const actuatorItem = document.getElementById(targetId);
    const statusText = actuatorItem.querySelector('.actuator-info p');

    if (e.target.checked) {
      actuatorItem.classList.add('on');
      statusText.textContent = 'Status: Menyala';
      addLogEntry(`${name} Diaktifkan`, 'Perangkat berhasil dinyalakan', 'success');
    } else {
      actuatorItem.classList.remove('on');
      statusText.textContent = 'Status: Mati';
      addLogEntry(`${name} Dimatikan`, 'Perangkat berhasil dimatikan', 'warning');
    }
  });
});

// ================== CLEAR LOG ==================
const clearLogBtn = document.getElementById('clearLogBtn');
if (clearLogBtn) {
  clearLogBtn.addEventListener('click', () => {
    logList.innerHTML = '';
    addLogEntry('Log Dibersihkan', 'Seluruh riwayat log telah dihapus', 'info');
  });
}

// ================== INITIAL LOG ENTRIES ==================
const initialLogs = [
  { title: 'Sistem Dimulai', desc: 'Dashboard monitoring berhasil terhubung ke server', type: 'success' },
  { title: 'Kipas Pendingin Diaktifkan', desc: 'Suhu ruangan melebihi ambang batas', type: 'success' },
  { title: 'Lampu Otomatis Diaktifkan', desc: 'Intensitas cahaya rendah terdeteksi', type: 'success' },
  { title: 'Peringatan Kelembaban', desc: 'Kelembaban mendekati batas maksimum', type: 'warning' },
  { title: 'Pompa Air Dimatikan', desc: 'Kondisi tanah sudah optimal', type: 'info' },
];

initialLogs.forEach((log, i) => {
  setTimeout(() => {
    addLogEntry(log.title, log.desc, log.type);
  }, i * 80);
});

// ================== RANDOM LIVE NOTIFICATIONS (DEMO) ==================
const randomEvents = [
  { title: 'Pembacaan Sensor Diperbarui', desc: 'Data sensor berhasil disinkronkan', type: 'info' },
  { title: 'Status Sistem Normal', desc: 'Seluruh parameter dalam rentang aman', type: 'success' },
];

setInterval(() => {
  const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
  addLogEntry(event.title, event.desc, event.type);
}, 15000);
