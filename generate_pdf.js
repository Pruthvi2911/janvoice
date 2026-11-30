import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';

const OUTPUT_PDF = path.resolve('janvoice_strategy_and_launch_plan.pdf');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>JanVoice — Strategic Proposal & Launch Plan</title>
<style>
  @page {
    size: A4 portrait;
    margin: 20mm 15mm 20mm 15mm;
    @bottom-right {
      content: counter(page);
    }
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #0f172a;
    line-height: 1.55;
    font-size: 10.5pt;
    margin: 0;
    padding: 0;
    background: #ffffff;
  }

  .cover {
    page-break-after: always;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 90vh;
    padding: 20px 0;
  }

  .tricolor-bar {
    height: 6px;
    background: linear-gradient(90deg, #ea580c 0%, #ea580c 33.3%, #ffffff 33.3%, #ffffff 66.6%, #059669 66.6%, #059669 100%);
    border-radius: 3px;
    margin-bottom: 25px;
    border: 1px solid #e2e8f0;
  }

  .badge {
    display: inline-block;
    padding: 4px 10px;
    font-size: 8.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-radius: 4px;
    background: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #bfdbfe;
    margin-bottom: 12px;
  }

  .badge-green {
    background: #ecfdf5;
    color: #047857;
    border-color: #a7f3d0;
  }

  .badge-red {
    background: #fef2f2;
    color: #b91c1c;
    border-color: #fecaca;
  }

  h1.doc-title {
    font-size: 26pt;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.15;
    margin: 0 0 8px 0;
  }

  .doc-subtitle {
    font-size: 13pt;
    color: #475569;
    font-weight: 400;
    margin-bottom: 25px;
    line-height: 1.4;
  }

  .meta-box {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 18px;
    margin-bottom: 25px;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    font-size: 9.5pt;
  }

  .meta-item strong {
    color: #334155;
    display: block;
    font-size: 8pt;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 2px;
  }

  .page {
    page-break-after: always;
    padding-top: 5px;
  }

  .page:last-child {
    page-break-after: avoid;
  }

  h2.section-title {
    font-size: 15pt;
    font-weight: 700;
    color: #1e3a8a;
    border-bottom: 2px solid #e2e8f0;
    padding-bottom: 6px;
    margin-top: 20px;
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  h3.subsection-title {
    font-size: 12pt;
    font-weight: 600;
    color: #1e293b;
    margin-top: 14px;
    margin-bottom: 6px;
  }

  p {
    margin: 0 0 10px 0;
    text-align: justify;
  }

  ul, ol {
    margin: 0 0 12px 0;
    padding-left: 20px;
  }

  li {
    margin-bottom: 5px;
  }

  .callout {
    background: #f0fdf4;
    border-left: 4px solid #16a34a;
    padding: 12px 14px;
    margin: 12px 0;
    border-radius: 0 6px 6px 0;
    font-size: 9.5pt;
  }

  .callout-warn {
    background: #fffbeb;
    border-left-color: #d97706;
  }

  .callout-red {
    background: #fef2f2;
    border-left-color: #dc2626;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0;
    font-size: 9pt;
  }

  table th {
    background: #1e3a8a;
    color: #ffffff;
    font-weight: 600;
    text-align: left;
    padding: 8px 10px;
    border: 1px solid #1e3a8a;
  }

  table td {
    padding: 7px 10px;
    border: 1px solid #e2e8f0;
    vertical-align: top;
  }

  table tr:nth-child(even) td {
    background: #f8fafc;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin: 12px 0;
  }

  .card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 14px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }

  .card-header {
    font-weight: 700;
    font-size: 10.5pt;
    color: #1e3a8a;
    margin-bottom: 6px;
  }

  .header-footer {
    font-size: 8pt;
    color: #64748b;
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #e2e8f0;
    padding-top: 6px;
    margin-top: 20px;
  }
</style>
</head>
<body>

<!-- ================= COVER / EXEC SUMMARY ================= -->
<div class="cover">
  <div>
    <div class="tricolor-bar"></div>
    <span class="badge">National Digital Governance Initiative</span>
    <h1 class="doc-title">JanVoice: Strategic Architecture & Launch Plan</h1>
    <div class="doc-subtitle">
      Automated Voice Feedback, Real-Time Sentiment Intelligence & Grievance Redressal for Public Infrastructure in India
    </div>

    <div class="meta-box">
      <div class="meta-item">
        <strong>Initiative Name</strong>
        JanVoice (जनवॉइस / జన్‌వాయిస్)
      </div>
      <div class="meta-item">
        <strong>Domain & Sectors</strong>
        Roads, Drinking Water Supply, Drainage, Sanitation
      </div>
      <div class="meta-item">
        <strong>Languages Supported</strong>
        Hindi, English, Telugu (Extensible to 10 Indic Dialects)
      </div>
      <div class="meta-item">
        <strong>Target Stakeholders</strong>
        District Collectors, PWD, RWSS, BUIDCO, Citizens
      </div>
    </div>

    <h3 class="subsection-title" style="color:#0f172a; margin-top: 25px;">Executive Summary</h3>
    <p>
      Public infrastructure spending in India exceeds ₹11 lakh crore ($130B) annually across national highways, rural connectivity (PMGSY), urban drainage (AMRUT), and tap water connections (Jal Jeevan Mission). However, project monitoring currently relies on <em>self-certified completion certificates</em> issued by contractors and local engineers. Officials lack ground truth on actual functional delivery.
    </p>
    <p>
      <strong>JanVoice</strong> bridges this critical last-mile void. Upon civil completion, an automated AI agent calls residents living within the project vicinity in their mother tongue (Hindi, Telugu, or English). Through a structured 2-minute conversation, the system collects ground feedback, classifies sentiment, assigns 1–5 quality scores, detects defect categories (potholes, dry taps, pipe leaks, drainage overflow), and presents transparent, data-driven analytics to monitoring officers. Projects scoring below <strong>3.0 / 5.0</strong> are immediately flagged for field audit.
    </p>
  </div>

  <div style="background:#f1f5f9; padding: 12px 16px; border-radius: 6px; font-size: 8.5pt; color: #475569;">
    <strong>Document Classification:</strong> Strategic Roadmap & Technical Specification • <strong>Repository:</strong> https://github.com/Pruthvi2911/janvoice • <strong>Version:</strong> 1.0 (Production Ready)
  </div>
</div>

<!-- ================= SECTION 1: THE PROBLEM ================= -->
<div class="page">
  <h2 class="section-title">1. The Problem: The Last-Mile Feedback Void in Public Works</h2>
  
  <p>
    Across urban municipalities and rural panchayats in India, infrastructure delivery suffers from a systemic disconnect between <em>administrative completion on paper</em> and <em>operational functionality on the ground</em>:
  </p>

  <div class="grid-2">
    <div class="card" style="border-top: 3px solid #dc2626;">
      <div class="card-header" style="color:#dc2626;">Paper Sign-Off vs Ground Reality</div>
      <p style="font-size:9pt; margin:0;">
        Contractors receive final payments once local inspections declare a road paved or a pipeline laid. Yet, within 60 days, bituminous road surfaces cave into potholes, newly laid water pipelines develop joint leaks with zero tap pressure, and storm drains remain unlinked or choked with silt.
      </p>
    </div>

    <div class="card" style="border-top: 3px solid #ea580c;">
      <div class="card-header" style="color:#ea580c;">Reactive, High-Friction Grievance Portals</div>
      <p style="font-size:9pt; margin:0;">
        Existing portals (CPGRAMS, state web grievance portals) are passive and heavily text-based. They demand digital literacy, smartphone access, English/Hindi typing, and tedious OTP logins. Grassroots residents, rural farmers, and daily wage workers rarely register complaints through these portals.
      </p>
    </div>
  </div>

  <div class="grid-2">
    <div class="card" style="border-top: 3px solid #d97706;">
      <div class="card-header" style="color:#d97706;">The Proactive Outreach Deficit</div>
      <p style="font-size:9pt; margin:0;">
        Government departments rarely initiate calls to ask citizens whether a newly completed project actually works. Feedback is gathered only after public outrage, road blockades, viral social media posts, or formal audits — by which time defect liability periods have lapsed.
      </p>
    </div>

    <div class="card" style="border-top: 3px solid #4f46e5;">
      <div class="card-header" style="color:#4f46e5;">Absence of Comparative Contractor Scoring</div>
      <p style="font-size:9pt; margin:0;">
        Superintending Engineers lack standardized empirical benchmarks to evaluate which contractors consistently deliver quality infrastructure versus those who cut corners using substandard aggregate or improper pipe bedding.
      </p>
    </div>
  </div>

  <div class="callout-red callout">
    <strong>Core Problem Statement:</strong> <em>How can district administrations proactively, affordably, and automatically verify functional delivery of every completed infrastructure project through direct citizen voice in regional languages — without requiring citizens to install apps, fill forms, or visit government offices?</em>
  </div>

  <h3 class="subsection-title">Typical Infrastructure Failure Modes Addressed</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 20%;">Domain</th>
        <th style="width: 40%;">Reported Ground Defect</th>
        <th style="width: 40%;">Administrative Impact Without JanVoice</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Roads & Bridges</strong></td>
        <td>Surface raveling, potholes within 1-2 monsoons, incomplete culvert edges, lack of shoulder compaction.</td>
        <td>Delayed patch-ups cost 3x more; high accident rates; contractor escapes defect liability.</td>
      </tr>
      <tr>
        <td><strong>Water Pipelines</strong></td>
        <td>Mainline joint leakage, zero tail-end pressure, erratic supply timing, contamination from open cuts.</td>
        <td>Citizens forced to rely on private water tankers despite crores spent on piped water schemes.</td>
      </tr>
      <tr>
        <td><strong>Drainage & Sewer</strong></td>
        <td>Bottlenecks causing waterlogging, open manhole hazards, backward sewage flow, foul stench.</td>
        <td>Monsoon urban flooding in low-lying residential wards; vector-borne disease outbreaks.</td>
      </tr>
      <tr>
        <td><strong>Sanitation Plants</strong></td>
        <td>Irregular waste vehicle pickups, non-functional biocompost filters, open dump overflow.</td>
        <td>Severe public health hazards and environmental tribunal penalties.</td>
      </tr>
    </tbody>
  </table>
</div>

<!-- ================= SECTION 2: THE USER ================= -->
<div class="page">
  <h2 class="section-title">2. The Users: Grassroots Citizens & Public Administrators</h2>

  <p>
    JanVoice is architected around two interdependent user ecosystems: the <strong>Citizen Respondent</strong> who provides unfiltered voice observations, and the <strong>Government Decision-Maker</strong> who acts upon aggregated evidence.
  </p>

  <h3 class="subsection-title">User Persona 1: The Citizen Beneficiary</h3>
  <div class="card" style="background:#f8fafc; margin-bottom: 12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 6px;">
      <span style="font-size:11pt; font-weight:700; color:#0f172a;">Ramesh Kumar (Semi-Urban Shopkeeper, Adilabad, Telangana)</span>
      <span class="badge badge-green">Respondent</span>
    </div>
    <ul style="font-size:9pt; margin:0 0 6px 0;">
      <li><strong>Context:</strong> Owns a small grocery store on the newly paved NH-44 service road. Daily user of the drainage and road facility.</li>
      <li><strong>Technical Comfort:</strong> Uses a basic smartphone for phone calls and WhatsApp; does not use web grievance portals or write formal emails.</li>
      <li><strong>Pain Point:</strong> Construction blocked his shop drainage, causing rainwater to back up into his storefront during heavy showers.</li>
      <li><strong>JanVoice Experience:</strong> Receives an automated call in Telugu. AI greets him politely in Telugu, mentions the specific road by name, asks 5 questions. Ramesh speaks naturally: <em>"డ్రైనేజీ సరిగ్గా చేయలేదు, నీరు దుకాణం ముందుకు వస్తోంది."</em> JanVoice detects negative sentiment, logs a waterlogging grievance, asks an adaptive clarification, and thanks him in 90 seconds.</li>
    </ul>
  </div>

  <h3 class="subsection-title">User Persona 2: The Monitoring Public Official</h3>
  <div class="card" style="background:#f8fafc; margin-bottom: 12px;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 6px;">
      <span style="font-size:11pt; font-weight:700; color:#0f172a;">Smt. Ananya Verma, IAS (District Collector & Magistrate)</span>
      <span class="badge">Official Decision Maker</span>
    </div>
    <ul style="font-size:9pt; margin:0 0 6px 0;">
      <li><strong>Context:</strong> Responsible for monitoring 140+ active and completed public works across 12 tehsils.</li>
      <li><strong>Pain Point:</strong> Overloaded with paper reports; cannot personally inspect every rural culvert or drain. Learns of failures only when local delegations arrive with petitions.</li>
      <li><strong>JanVoice Experience:</strong> Opens the JanVoice National Dashboard. Instantly sees projects highlighted in red under <em>"Needs Immediate Attention (&lt; 3.0)"</em>. Sees Patna Storm Drain scoring 2.1 and Gorakhpur Road scoring 2.4. Clicks directly into the project to read citizen transcripts, spots contractor substandard material use, and issues a formal rectification order before releasing the contractor's security deposit.</li>
    </ul>
  </div>

  <h3 class="subsection-title">User Persona 3: Executive Field Engineer (PWD / RWSS)</h3>
  <div class="card" style="background:#f8fafc;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 6px;">
      <span style="font-size:11pt; font-weight:700; color:#0f172a;">Executive Engineer, Public Works Department</span>
      <span class="badge" style="background:#fef3c7; color:#92400e; border-color:#fde68a;">Field Execution</span>
    </div>
    <ul style="font-size:9pt; margin:0;">
      <li><strong>Operational Workflow:</strong> Reviews the Citizen Feedback screen filtered by issue type (e.g. "Pipeline Leakage"). Inspects the exact citizen audio transcript. Sends a maintenance team to fix the specific joint. Clicks <strong>"Mark as Resolved"</strong> to record resolution timestamps in the database, directly improving the project's before-and-after satisfaction curve.</li>
    </ul>
  </div>
</div>

<!-- ================= SECTION 3: WHAT IT DEPENDS ON ================= -->
<div class="page">
  <h2 class="section-title">3. What It Depends On: Technical, Operational & Policy Enablers</h2>

  <p>
    JanVoice operates at the confluence of cloud telephony, multilingual speech AI, relational data infrastructure, and administrative accountability frameworks.
  </p>

  <div class="grid-2">
    <div class="card">
      <div class="card-header">A. Telephony & Voice Delivery Layer</div>
      <p style="font-size:8.5pt;">
        <strong>Simulation Mode:</strong> In-browser Web Speech API (<code>SpeechRecognition</code> and <code>SpeechSynthesis</code>) with zero external cost.<br>
        <strong>Production Telephony:</strong> Outbound SIP trunks & Programmable Voice Gateways (Exotel, Airtel IQ, Jio CX, Tata Tele Business).<br>
        <strong>Caller Trust:</strong> Official Department 1800 Toll-Free numbers, TRAI DND whitelist exemption for government civic monitoring.
      </p>
    </div>

    <div class="card">
      <div class="card-header">B. Multilingual Indic AI Engine</div>
      <p style="font-size:8.5pt;">
        <strong>Dual-Engine Architecture:</strong><br>
        1. <em>LLM Context Engine:</em> Gemini 2.5 Flash for deep contextual nuance and issue categorization when API connectivity is present.<br>
        2. <em>Offline Phonetic Keyword Engine:</em> Resilient fallback with comprehensive vocabulary in English, Devanagari Hindi, Hinglish, Telugu script, and Romanized Telugu (e.g. <em>kharab, toota, gunthalu, baaledu</em>).
      </p>
    </div>
  </div>

  <div class="grid-2">
    <div class="card">
      <div class="card-header">C. Data Privacy & Ethical Governance</div>
      <p style="font-size:8.5pt;">
        <strong>DPDP Act 2023 Compliance:</strong> Strict privacy by design.<br>
        <strong>Zero PII Storage:</strong> No citizen phone numbers or personal names are saved. Anonymous identifiers (e.g., <code>Resident #1042</code>) are utilized.<br>
        <strong>No Audio Archiving:</strong> Voice is converted to text at the gateway; raw voice audio is never retained on disk.<br>
        <strong>Consent First:</strong> AI introduces itself and asks permission; saying "Stop" immediately terminates the call.
      </p>
    </div>

    <div class="card">
      <div class="card-header">D. Administrative Integration & SLAs</div>
      <p style="font-size:8.5pt;">
        <strong>Project Master Registry:</strong> Integration with PWD / Smart Cities / Jal Jeevan Mission project registries (project ID, department, contractor, GPS coordinates).<br>
        <strong>Citizen Contact Seeding:</strong> Geo-fenced resident numbers via municipal utility registries (electricity meters, property tax files).<br>
        <strong>Contractor SLAs:</strong> Linking final 10% milestone payments and defect liability releases to a JanVoice benchmark score of &ge; 3.5.
      </p>
    </div>
  </div>

  <h3 class="subsection-title">Architectural Dependency Matrix</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Layer</th>
        <th style="width: 35%;">Component / Technology</th>
        <th style="width: 40%;">Failure Handling & Fallback</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Client Layer</strong></td>
        <td>React 19, Tailwind CSS v4, Recharts, Responsive Mobile UI</td>
        <td>Works on low-bandwidth 3G/4G; offline asset caching via Service Worker.</td>
      </tr>
      <tr>
        <td><strong>Backend Server</strong></td>
        <td>Node.js, Express, RESTful APIs</td>
        <td>Lightweight, asynchronous event loop, stateless microservices architecture.</td>
      </tr>
      <tr>
        <td><strong>Data Storage</strong></td>
        <td>SQLite (WAL mode) / PostgreSQL for production</td>
        <td>Synchronous WAL mode ensures ACID reliability without complex server overhead.</td>
      </tr>
      <tr>
        <td><strong>AI & NLU</strong></td>
        <td>Gemini Flash API + Multilingual Regex Engine</td>
        <td>If AI API is throttled or offline, system switches seamlessly to keyword analyzer with zero downtime.</td>
      </tr>
      <tr>
        <td><strong>Speech Recognition</strong></td>
        <td>Bhashini API / Google Cloud Speech / Web Speech</td>
        <td>If voice audio is unclear or mic unsupported, interface provides 1-tap quick replies.</td>
      </tr>
    </tbody>
  </table>
</div>

<!-- ================= SECTION 4: LAUNCH PLAN ================= -->
<div class="page">
  <h2 class="section-title">4. Comprehensive 12-Month Launch Plan</h2>

  <p>
    A phased deployment strategy designed to de-risk technological adoption, build administrative trust, and establish quantifiable proof of impact before national rollout.
  </p>

  <div class="card" style="margin-bottom: 12px; border-left: 4px solid #3b82f6;">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span style="font-weight:700; color:#1e3a8a;">Phase 1: Pilot & Sandbox Validation (Months 1 – 2)</span>
      <span class="badge">Validation Stage</span>
    </div>
    <ul style="font-size:8.5pt; margin-top: 6px;">
      <li><strong>Target Geographies:</strong> 2 representative districts — <em>Patna (Bihar)</em> for urban drainage/flood works, and <em>Warangal (Telangana)</em> for rural drinking water pipelines.</li>
      <li><strong>Project Sample:</strong> 50 recently completed infrastructure projects (25 per district).</li>
      <li><strong>Call Volume:</strong> 2,500 citizen calls in Hindi and Telugu.</li>
      <li><strong>Key Deliverables:</strong> Validate citizen acceptance (>80% answer rate), calibrate phonetic dialect keyword accuracy (>92%), and establish baseline satisfaction scores.</li>
    </ul>
  </div>

  <div class="card" style="margin-bottom: 12px; border-left: 4px solid #10b981;">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span style="font-weight:700; color:#065f46;">Phase 2: Departmental Expansion & SLA Enforcement (Months 3 – 5)</span>
      <span class="badge badge-green">Operational Scale</span>
    </div>
    <ul style="font-size:8.5pt; margin-top: 6px;">
      <li><strong>Target Geographies:</strong> 12 districts across Telangana, Uttar Pradesh, and Bihar.</li>
      <li><strong>System Integration:</strong> Connect JanVoice directly to State PWD Tender Portals and Jal Jeevan Mission databases. Automated outbound calls triggered 14 days after completion certificate upload.</li>
      <li><strong>Action Loop:</strong> Roll out automated grievance tickets. When a citizen reports potholes or leaks, a work order is auto-assigned to the contractor with a 7-day SLA.</li>
      <li><strong>Impact Measurement:</strong> Track <em>Before vs After</em> satisfaction metrics after defects are marked resolved.</li>
    </ul>
  </div>

  <div class="card" style="margin-bottom: 12px; border-left: 4px solid #f59e0b;">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span style="font-weight:700; color:#92400e;">Phase 3: State-Wide Rollout & Multilingual Expansion (Months 6 – 9)</span>
      <span class="badge" style="background:#fffbeb; color:#92400e; border-color:#fde68a;">Scale Stage</span>
    </div>
    <ul style="font-size:8.5pt; margin-top: 6px;">
      <li><strong>Linguistic Expansion:</strong> Onboard 6 additional Indian languages: Tamil, Kannada, Marathi, Bengali, Odia, and Gujarati.</li>
      <li><strong>Production Telephony:</strong> Integration with national telecom aggregators for high-throughput outbound dialing (50,000+ calls/day).</li>
      <li><strong>Contractor Scoring System:</strong> Public ranking of infrastructure contractors based on verified citizen satisfaction scores, integrated into future tender evaluation criteria.</li>
    </ul>
  </div>

  <div class="card" style="border-left: 4px solid #8b5cf6;">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span style="font-weight:700; color:#5b21b6;">Phase 4: National Integration & Digital Public Good (Months 10 – 12)</span>
      <span class="badge" style="background:#f5f3ff; color:#5b21b6; border-color:#ddd6fe;">National Scale</span>
    </div>
    <ul style="font-size:8.5pt; margin-top: 6px;">
      <li><strong>National Pipeline Integration:</strong> Feed ground truth analytics directly into the PM GatiShakti National Master Plan and Smart Cities Mission Dashboards.</li>
      <li><strong>Open Source & DPG Certification:</strong> Publish the core JanVoice orchestration engine under Digital Public Goods (DPG) standards for adoption by any state or municipal corporation.</li>
    </ul>
  </div>

  <h3 class="subsection-title">Launch Milestones & Key Performance Indicators (KPIs)</h3>
  <table>
    <thead>
      <tr>
        <th>Milestone</th>
        <th>Target Metric</th>
        <th>Verification Method</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Citizen Call Answer Rate</td>
        <td>&ge; 85% of placed calls</td>
        <td>Server telephonic call receipt logs</td>
      </tr>
      <tr>
        <td>Survey Completion Rate</td>
        <td>&ge; 90% of accepted calls</td>
        <td>Database survey status = 'completed'</td>
      </tr>
      <tr>
        <td>Grievance Detection Precision</td>
        <td>&ge; 94% correct categorization</td>
        <td>Blind comparison between AI and field audit</td>
      </tr>
      <tr>
        <td>Average Resolution Time</td>
        <td>&le; 5.0 days across all domains</td>
        <td>Database resolved_at minus created_at delta</td>
      </tr>
      <tr>
        <td>Fixed Project Score Surge</td>
        <td>+1.5 to +2.5 points improvement</td>
        <td>Before vs After paired bar chart analysis</td>
      </tr>
    </tbody>
  </table>

  <div class="header-footer">
    <span>JanVoice Strategic Architecture & Launch Plan</span>
    <span>Page 4 of 4 • Confidential & Official</span>
  </div>
</div>

</body>
</html>
`;

async function generatePDF() {
  console.log('Generating JanVoice Strategy and Launch Plan PDF...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: OUTPUT_PDF,
    format: 'A4',
    printBackground: true,
    margin: {
      top: '15mm',
      right: '15mm',
      bottom: '15mm',
      left: '15mm'
    }
  });

  await browser.close();

  const stats = fs.statSync(OUTPUT_PDF);
  console.log(`PDF generated successfully: ${OUTPUT_PDF}`);
  console.log(`File size: ${(stats.size / 1024).toFixed(1)} KB`);
}

generatePDF().catch(err => {
  console.error('PDF generation error:', err);
  process.exit(1);
});
