import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import puppeteer from 'puppeteer';
import http from 'http';
import app from './server/index.js';

const FFMPEG_PATH = 'C:\\Users\\padma\\AppData\\Local\\Programs\\Python\\Python312\\Lib\\site-packages\\imageio_ffmpeg\\binaries\\ffmpeg-win-x86_64-v7.1.exe';
const OUTPUT_FILE = path.resolve('janvoice_demo_3min.mp4');

const FPS = 10;
const TOTAL_DURATION_SEC = 180; // 3 minutes
const TOTAL_FRAMES = FPS * TOTAL_DURATION_SEC; // 1800 frames

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function record() {
  console.log(`Starting JanVoice 3-Minute Video Generator...`);
  console.log(`Total duration: ${TOTAL_DURATION_SEC}s (${TOTAL_FRAMES} frames at ${FPS} fps)`);

  // Start express server
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5005, resolve));
  console.log('Test server ready on http://localhost:5005');

  // Launch browser
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,720']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5005/#/dashboard', { waitUntil: 'networkidle0' });

  // Inject virtual cursor and presentation overlay
  await page.evaluate(() => {
    // Virtual cursor
    const cursor = document.createElement('div');
    cursor.id = 'virtual-cursor';
    cursor.style.cssText = `
      position: fixed;
      width: 18px;
      height: 18px;
      background: rgba(30, 58, 138, 0.95);
      border: 2px solid #ffffff;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      transition: all 0.25s cubic-bezier(0.2, 0, 0.2, 1);
      transform: translate(-50%, -50%);
      top: 200px;
      left: 300px;
    `;
    document.body.appendChild(cursor);

    // Presentation lower-third info banner
    const banner = document.createElement('div');
    banner.id = 'demo-banner';
    banner.style.cssText = `
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.95);
      color: white;
      padding: 10px 24px;
      border-radius: 9999px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      gap: 16px;
      z-index: 9999998;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13px;
      font-weight: 500;
      backdrop-filter: blur(8px);
      transition: all 0.3s ease;
      white-space: nowrap;
    `;
    banner.innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;">
        <span style="width:8px;height:8px;border-radius:50%;background:#10b981;display:inline-block;animation:pulse 1.5s infinite;"></span>
        <span id="demo-time" style="font-family:monospace;font-size:12px;color:#94a3b8;font-weight:bold;">0:00 / 3:00</span>
      </div>
      <div style="height:14px;width:1px;background:#334155;"></div>
      <span id="demo-title" style="color:#f8fafc;font-weight:600;">JanVoice Overview</span>
      <div style="height:14px;width:1px;background:#334155;"></div>
      <span id="demo-subtitle" style="color:#38bdf8;font-size:12px;">Citizen Voice Feedback for Public Infrastructure</span>
    `;
    document.body.appendChild(banner);

    window.__setBanner = (title, subtitle, timeStr) => {
      const t = document.getElementById('demo-title');
      const s = document.getElementById('demo-subtitle');
      const tm = document.getElementById('demo-time');
      if (t) t.textContent = title;
      if (s) s.textContent = subtitle;
      if (tm && timeStr) tm.textContent = timeStr;
    };

    window.__moveCursor = (x, y, click = false) => {
      const c = document.getElementById('virtual-cursor');
      if (!c) return;
      c.style.left = `${x}px`;
      c.style.top = `${y}px`;
      if (click) {
        c.style.transform = 'translate(-50%, -50%) scale(0.7)';
        c.style.backgroundColor = '#ef4444';
        setTimeout(() => {
          c.style.transform = 'translate(-50%, -50%) scale(1)';
          c.style.backgroundColor = 'rgba(30, 58, 138, 0.95)';
        }, 200);
      }
    };
  });

  // Start FFmpeg process
  const ffmpeg = spawn(FFMPEG_PATH, [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', String(FPS),
    '-i', '-',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'fast',
    '-crf', '22',
    '-r', '30',
    OUTPUT_FILE
  ]);

  ffmpeg.stderr.on('data', (d) => {
    // Debug info if needed
  });

  let frameCount = 0;

  async function captureFrames(count, title, subtitle) {
    for (let i = 0; i < count; i++) {
      frameCount++;
      const currentSeconds = Math.floor(frameCount / FPS);
      const m = Math.floor(currentSeconds / 60);
      const s = currentSeconds % 60;
      const timeStr = `${m}:${s.toString().padStart(2, '0')} / 3:00`;

      await page.evaluate((t, sub, tm) => {
        window.__setBanner(t, sub, tm);
      }, title, subtitle, timeStr);

      const buffer = await page.screenshot({ type: 'jpeg', quality: 85 });
      ffmpeg.stdin.write(buffer);

      if (frameCount % 100 === 0 || frameCount === TOTAL_FRAMES) {
        process.stdout.write(`Captured ${frameCount}/${TOTAL_FRAMES} frames (${Math.round((frameCount / TOTAL_FRAMES) * 100)}%)\r`);
      }
    }
  }

  console.log('Recording scenes...');

  // ==========================================
  // SCENE 1 [0:00 - 0:15] (15s = 150 frames): Intro & Dashboard Headline Stats
  // ==========================================
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__moveCursor(200, 45, false);
  });
  await captureFrames(70, 'JanVoice: Citizen Voice Feedback', 'Government of India • Ministry of Public Works');

  // Hover over headline cards
  await page.evaluate(() => window.__moveCursor(200, 220, false));
  await captureFrames(40, 'Dashboard Headline Metrics', '32 Citizens Contacted • 93.1% Completion Rate');

  await page.evaluate(() => window.__moveCursor(800, 220, false));
  await captureFrames(40, 'Live Satisfaction Score', '3.27 / 5.0 Average • 8 Active Citizen Complaints');

  // ==========================================
  // SCENE 2 [0:15 - 0:42] (27s = 270 frames): Needs Attention Alert & Comparison Chart
  // ==========================================
  // Scroll down to Needs Attention box
  for (let s = 0; s < 5; s++) {
    await page.evaluate((step) => window.scrollBy(0, 40), s);
    await captureFrames(10, 'Needs Immediate Attention (< 3.0)', 'Automated Flagging for Projects Scoring Below 3.0 Benchmark');
  }

  await page.evaluate(() => window.__moveCursor(250, 400, true));
  await captureFrames(100, 'Flagged Project: Patna Storm Drain (2.1/5)', 'Top grievances: Severe waterlogging and foul smell');

  await page.evaluate(() => window.__moveCursor(650, 400, false));
  await captureFrames(60, 'Flagged Project: Gorakhpur Rural Road (2.4/5)', 'Top grievances: Potholes and poor quality asphalt');

  // Scroll down to Comparison Chart
  await page.evaluate(() => window.scrollBy(0, 180));
  await captureFrames(60, 'Project Satisfaction Comparison Chart', 'Color-coded benchmarks: Green (>=4.0), Blue (3-3.9), Red (<3.0)');

  // ==========================================
  // SCENE 3 [0:42 - 1:05] (23s = 230 frames): Projects Catalog & Filtering
  // ==========================================
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__moveCursor(220, 85, true);
  });
  await page.goto('http://localhost:5005/#/projects', { waitUntil: 'networkidle0' });
  await captureFrames(50, 'Infrastructure Projects Catalog', '8 Completed Works Monitored Across Telangana, UP, Bihar');

  // Click Category: Drainage
  await page.evaluate(() => {
    window.__moveCursor(255, 175, true);
    const buttons = Array.from(document.querySelectorAll('button'));
    const drainBtn = buttons.find(b => b.textContent.includes('drainage'));
    if (drainBtn) drainBtn.click();
  });
  await captureFrames(60, 'Filter by Category: Drainage & Sewerage', 'Filtering projects in real-time');

  // Click Category: Water
  await page.evaluate(() => {
    window.__moveCursor(205, 175, true);
    const buttons = Array.from(document.querySelectorAll('button'));
    const waterBtn = buttons.find(b => b.textContent.includes('water'));
    if (waterBtn) waterBtn.click();
  });
  await captureFrames(60, 'Filter by Category: Drinking Water Supply', 'Mission Bhagiratha (Telangana) & Har Ghar Jal (Varanasi)');

  // Reset to All
  await page.evaluate(() => {
    window.__moveCursor(120, 175, true);
    const buttons = Array.from(document.querySelectorAll('button'));
    const allBtn = buttons.find(b => b.textContent.includes('all'));
    if (allBtn) allBtn.click();
  });
  await captureFrames(60, 'All Monitored Projects', 'Real-time satisfaction score and complaint counts per project');

  // ==========================================
  // SCENE 4 [1:05 - 1:30] (25s = 250 frames): Project Deep-Dive (Patna Storm Drain)
  // ==========================================
  await page.evaluate(() => {
    window.__moveCursor(250, 350, true);
  });
  await page.goto('http://localhost:5005/#/projects/2', { waitUntil: 'networkidle0' });
  await captureFrames(60, 'Project Deep-Dive: Storm Drain Phase 2, Patna', 'Score: 2.1 / 5.0 • Municipal Corporation & BUIDCO');

  // Inspect Top Complaints section
  await page.evaluate(() => {
    window.scrollBy(0, 150);
    window.__moveCursor(300, 320, false);
  });
  await captureFrames(70, 'Top Grievances Breakdown', 'Waterlogging: 3 reports • Substandard quality • Unresponsive officials');

  // Scroll to What Residents Said
  await page.evaluate(() => {
    window.scrollBy(0, 200);
    window.__moveCursor(350, 480, false);
  });
  await captureFrames(120, 'Resident Voice Transcripts (Hindi & English)', '"नाला अभी भी चोक है और बारिश में जलभराव हो जाता है।"');

  // ==========================================
  // SCENE 5 [1:30 - 2:20] (50s = 500 frames): Call Simulator in Action (Hindi Voice Survey)
  // ==========================================
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__moveCursor(310, 85, true);
  });
  await page.goto('http://localhost:5005/#/survey', { waitUntil: 'networkidle0' });
  await captureFrames(40, 'Call Simulator Setup', 'Simulates automated resident feedback phone calls in browser');

  // Switch Language to Hindi
  await page.evaluate(() => {
    window.__moveCursor(830, 85, true);
    const selects = Array.from(document.querySelectorAll('select'));
    if (selects[1]) {
      selects[1].value = 'hi';
      selects[1].dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await captureFrames(40, 'Language Selected: हिंदी (Hindi)', 'Also supports English and తెలుగు (Telugu)');

  // Click Initiate Call
  await page.evaluate(() => {
    window.__moveCursor(640, 420, true);
    const startBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Initiate'));
    if (startBtn) startBtn.click();
  });
  await captureFrames(30, 'Simulating Incoming Phone Call', 'Citizen receives incoming automated call on mobile');

  // Incoming Call Screen - Highlight Security Notice
  await page.evaluate(() => window.__moveCursor(640, 440, false));
  await captureFrames(60, 'Official Verification & Security Notice', 'Government disclaimer: Never asks for OTP, PIN, bank details, or money');

  // Accept Call
  await page.evaluate(() => {
    window.__moveCursor(720, 520, true);
    const acceptBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Accept') || b.textContent.includes('स्वीकार'));
    if (acceptBtn) acceptBtn.click();
  });
  await captureFrames(50, 'Call Connected: AI Officer Introduces Itself', 'AI introduces project & department, asks permission to speak');

  // Citizen confirms readiness
  await page.evaluate(() => {
    window.__moveCursor(680, 580, true);
    const yesBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Yes') || b.textContent.includes('हाँ') || b.textContent.includes('ready'));
    if (yesBtn) yesBtn.click();
  });
  await captureFrames(50, 'Citizen Agrees: AI Asks Question 1', '"क्या आपके पास बनी यह सुविधा अब ठीक से चल रही है?"');

  // Citizen reports negative answer (Potholes / Road damage)
  await page.evaluate(() => {
    window.__moveCursor(800, 580, true);
    const noBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('No') || b.textContent.includes('नहीं'));
    if (noBtn) noBtn.click();
  });
  await captureFrames(60, 'Real-time AI Sentiment & Issue Detection', 'Sentiment: Negative (1/5) • Issue Tagged: Potholes / Damage');

  // Follow-Up Question Triggered!
  await captureFrames(60, 'Adaptive AI Follow-Up Question Triggered', '"Can you tell me what exactly the problem is?"');

  // Citizen gives detail
  await page.evaluate(() => {
    window.__moveCursor(680, 580, true);
    const detailBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Substandard') || b.textContent.includes('cracks') || b.textContent.includes('delayed') || b.textContent.includes('Overflow'));
    if (detailBtn) detailBtn.click();
  });
  await captureFrames(50, 'Citizen Details Substandard Material', 'AI saves clarification transcript directly to database');

  // Rate Quality (Q3)
  await page.evaluate(() => {
    const rateBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('1 -') || b.textContent.includes('1'));
    if (rateBtn) rateBtn.click();
  });
  await captureFrames(60, 'AI Feedback Summary Generated', 'Anonymous Resident #ID • Average Score • Department notified');

  // ==========================================
  // SCENE 6 [2:20 - 2:45] (25s = 250 frames): Grievance Redressal & Instant Resolution
  // ==========================================
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__moveCursor(410, 85, true);
  });
  await page.goto('http://localhost:5005/#/feedback', { waitUntil: 'networkidle0' });
  await captureFrames(50, 'Citizen Grievance Redressal Portal', 'Complete log of citizen feedback transcripts and open grievances');

  // Filter to Open Complaints Only
  await page.evaluate(() => {
    window.__moveCursor(450, 165, true);
    const selects = Array.from(document.querySelectorAll('select'));
    if (selects[1]) {
      selects[1].value = 'open';
      selects[1].dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await captureFrames(60, 'Filtered: Active Open Grievances', 'Red badges indicate pending field investigations');

  // Click "Mark as Resolved" on first complaint
  await page.evaluate(() => {
    window.__moveCursor(1050, 260, true);
    const resolveBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Mark as Resolved'));
    if (resolveBtns[0]) resolveBtns[0].click();
  });
  await captureFrames(80, 'Instant Resolution: Status Updated', 'Grievance marked resolved with real-time database timestamp');

  // Filter by Potholes category
  await page.evaluate(() => {
    const selects = Array.from(document.querySelectorAll('select'));
    if (selects[2]) {
      selects[2].value = 'potholes';
      selects[2].dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await captureFrames(60, 'Category Filter: Potholes & Road Cracks', 'Focusing engineering teams on specific defect categories');

  // ==========================================
  // SCENE 7 [2:45 - 3:00] (15s = 150 frames): Data Science Impact & Analytics
  // ==========================================
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__moveCursor(510, 85, true);
  });
  await page.goto('http://localhost:5005/#/impact', { waitUntil: 'networkidle0' });
  await captureFrames(40, 'Data Science Impact & Analytics', 'Server-computed performance metrics across 10 distinct indicators');

  // Scroll to Funnel Chart & Donut Chart
  await page.evaluate(() => window.scrollBy(0, 180));
  await captureFrames(40, 'Funnel Drop-off & Sentiment Split', 'Drop-off analysis from Call Answered -> Q1 -> Q2 -> Q3 -> Q4 -> Q5');

  // Scroll to Before vs After Paired Bar Chart
  await page.evaluate(() => window.scrollBy(0, 420));
  await captureFrames(40, 'Before vs After Resolution Impact', 'Empirical satisfaction surge on fixed projects (1.8 -> 4.9)');

  // Reset Demo Data
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__moveCursor(1180, 45, true);
  });
  await captureFrames(30, 'JanVoice: Trustworthy Citizen Monitoring', 'Empowering Indian infrastructure with automated citizen voice AI');

  // End FFmpeg stream
  ffmpeg.stdin.end();

  console.log('\nFinalizing MP4 video rendering with FFmpeg...');
  await new Promise((resolve) => ffmpeg.on('close', resolve));

  await browser.close();
  server.close();

  const stats = fs.statSync(OUTPUT_FILE);
  console.log(`Video created successfully: ${OUTPUT_FILE}`);
  console.log(`File size: ${(stats.size / (1024 * 1024)).toFixed(2)} MB`);
}

record().catch((err) => {
  console.error('Recording error:', err);
  process.exit(1);
});
