import db, { initSchema } from './schema.js';

export function seedDemoData() {
  initSchema();

  // Check if projects table already has data
  const existing = db.prepare('SELECT COUNT(*) as count FROM projects').get();
  if (existing.count > 0) {
    return;
  }

  resetDemoData();
}

export function resetDemoData() {
  initSchema();

  // Clear tables
  db.exec(`
    DELETE FROM complaints;
    DELETE FROM answers;
    DELETE FROM surveys;
    DELETE FROM projects;
  `);

  const insertProject = db.prepare(`
    INSERT INTO projects (id, name, category, department, state, district, completed_date, target_calls, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const projects = [
    [1, 'NH-44 Service Road & Drainage, Adilabad', 'roads', 'R&B Department, Govt of Telangana', 'Telangana', 'Adilabad', '2026-08-15', 60, '2026-08-16 10:00:00'],
    [2, 'Storm Drain & Sewerage Phase 2, Patna', 'drainage', 'Patna Municipal Corporation (BUIDCO)', 'Bihar', 'Patna', '2026-09-01', 50, '2026-09-02 09:30:00'],
    [3, 'Mission Bhagiratha Piped Water Grid, Warangal', 'water', 'Rural Water Supply & Sanitation (RWSS)', 'Telangana', 'Warangal', '2026-07-20', 75, '2026-07-21 11:00:00'],
    [4, 'Rural Link Road & Culvert, Gorakhpur', 'roads', 'UP Public Works Department (PWD)', 'Uttar Pradesh', 'Gorakhpur', '2026-10-05', 45, '2026-10-06 08:45:00'],
    [5, 'Underground Drainage & Sewer Network, Karimnagar', 'drainage', 'Municipal Corporation Karimnagar', 'Telangana', 'Karimnagar', '2026-06-10', 50, '2026-06-11 12:00:00'],
    [6, 'Har Ghar Jal Clean Water Pipeline, Varanasi', 'water', 'Jal Nigam, Govt of Uttar Pradesh', 'Uttar Pradesh', 'Varanasi', '2026-09-18', 65, '2026-09-19 10:15:00'],
    [7, 'Solid Waste Processing & Biocompost Plant, Muzaffarpur', 'sanitation', 'Urban Development & Housing Dept', 'Bihar', 'Muzaffarpur', '2026-08-25', 40, '2026-08-26 14:00:00'],
    [8, 'Smart City Ring Road Asphalt Resurfacing, Bhopal', 'roads', 'Madhya Pradesh Urban Development Corp', 'Madhya Pradesh', 'Bhopal', '2026-10-12', 55, '2026-10-13 09:00:00']
  ];

  for (const p of projects) {
    insertProject.run(...p);
  }

  const insertSurvey = db.prepare(`
    INSERT INTO surveys (id, project_id, resident_id, language, status, current_question, started_at, completed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAnswer = db.prepare(`
    INSERT INTO answers (survey_id, question_id, question_text, answer_text, sentiment, score, complaint_type, is_followup, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertComplaint = db.prepare(`
    INSERT INTO complaints (survey_id, project_id, answer_id, resident_id, complaint_type, complaint_text, status, created_at, resolved_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // 36 realistic surveys across en, hi, te
  // Includes completed, opted-out, partial, and fixed complaints with before/after scores
  const surveyData = [
    // Project 1: Adilabad NH-44 (Good: ~4.3)
    {
      id: 1, proj: 1, res: 'Resident #1011', lang: 'te', status: 'completed',
      start: '2026-09-02 10:12:00', end: '2026-09-02 10:15:20',
      answers: [
        { q: 1, text: 'అవును, సర్వీస్ రోడ్డు ఇప్పుడు చాలా బాగుంది.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'పని చాలా చక్కగా పూర్తి చేశారు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'లేదు, ఎటువంటి ఇబ్బంది కాలేదు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'ఏమీ లేదు, ప్రభుత్వం మంచి పని చేసింది.', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },
    {
      id: 2, proj: 1, res: 'Resident #1012', lang: 'en', status: 'completed',
      start: '2026-09-05 14:20:00', end: '2026-09-05 14:23:45',
      answers: [
        { q: 1, text: 'Yes, the drainage and road are functioning smoothly.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 2, text: 'Completed well on time.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '4 out of 5', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 4, text: 'No trouble at all during construction.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'Please add street lights near the crossing.', sent: 'neutral', score: 3, c: 'other', f: 0 }
      ]
    },
    {
      id: 3, proj: 1, res: 'Resident #1013', lang: 'hi', status: 'completed',
      start: '2026-09-08 11:05:00', end: '2026-09-08 11:08:15',
      answers: [
        { q: 1, text: 'हाँ ठीक चल रहा है, पहले से बहुत राहत है।', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 2, text: 'हाँ काम सही हुआ है।', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '4', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 4, text: 'नहीं कोई समस्या नहीं हुई।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'कोई शिकायत नहीं है।', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },
    {
      id: 4, proj: 1, res: 'Resident #1014', lang: 'te', status: 'opted_out',
      start: '2026-09-10 16:30:00', end: '2026-09-10 16:30:25',
      answers: []
    },

    // Project 2: Patna Storm Drain (Bad: ~2.1) -> Needs attention!
    {
      id: 5, proj: 2, res: 'Resident #1021', lang: 'hi', status: 'completed',
      start: '2026-09-12 09:15:00', end: '2026-09-12 09:19:10',
      answers: [
        { q: 1, text: 'नहीं, नाला अभी भी चोक है और बारिश में जलभराव हो जाता है।', sent: 'negative', score: 1, c: 'waterlogging', f: 0 },
        { q: 2, text: 'बिल्कुल ठीक नहीं हुआ, अधूरा छोड़ दिया है।', sent: 'negative', score: 1, c: 'poor quality', f: 0 },
        { q: 3, text: '1', sent: 'negative', score: 1, c: null, f: 0 },
        { q: 4, text: 'हाँ, गंदा पानी घरों के आगे भर गया बहुत बदबू है।', sent: 'negative', score: 1, c: 'waterlogging', f: 0 },
        { q: 5, text: 'अधिकारियों को तुरंत नाले की सफाई करानी चाहिए।', sent: 'negative', score: 2, c: 'waterlogging', f: 0 },
        { q: 6, text: 'नाला कीचड़ से भरा है, ढक्कन भी टूटे हैं।', sent: 'negative', score: 1, c: 'waterlogging', f: 1 }
      ],
      complaints: [
        { type: 'waterlogging', text: 'नाला अभी भी चोक है और बारिश में जलभराव हो जाता है। नाला कीचड़ से भरा है।', status: 'open', created: '2026-09-12 09:19:10' }
      ]
    },
    {
      id: 6, proj: 2, res: 'Resident #1022', lang: 'hi', status: 'completed',
      start: '2026-09-15 15:40:00', end: '2026-09-15 15:43:55',
      answers: [
        { q: 1, text: 'पानी की निकासी सही नहीं है, पूरा कीचड़ रहता है।', sent: 'negative', score: 2, c: 'waterlogging', f: 0 },
        { q: 2, text: 'काम आधा-अधूरा किया गया है।', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'हाँ, रास्ता बंद था और अब भी परेशानी है।', sent: 'negative', score: 2, c: 'delay', f: 0 },
        { q: 5, text: 'ठेकेदार ने घटिया काम किया है।', sent: 'negative', score: 1, c: 'poor quality', f: 0 }
      ],
      complaints: [
        { type: 'poor quality', text: 'ठेकेदार ने घटिया काम किया है, आधा-अधूरा नाला बनाया।', status: 'open', created: '2026-09-15 15:43:55' }
      ]
    },
    {
      id: 7, proj: 2, res: 'Resident #1023', lang: 'en', status: 'completed',
      start: '2026-09-18 11:22:00', end: '2026-09-18 11:25:40',
      answers: [
        { q: 1, text: 'Drain is overflowing after moderate rain, waterlogging everywhere.', sent: 'negative', score: 2, c: 'waterlogging', f: 0 },
        { q: 2, text: 'Work was delayed by 4 months and left poorly finished.', sent: 'negative', score: 2, c: 'delay', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'Yes, foul smell and mosquito breeding has increased.', sent: 'negative', score: 1, c: 'other', f: 0 },
        { q: 5, text: 'Municipal officials are unresponsive to resident calls.', sent: 'negative', score: 1, c: 'officials unresponsive', f: 0 }
      ],
      complaints: [
        { type: 'officials unresponsive', text: 'Municipal officials are unresponsive to repeated resident complaints regarding drain overflow.', status: 'open', created: '2026-09-18 11:25:40' }
      ]
    },
    {
      id: 8, proj: 2, res: 'Resident #1024', lang: 'hi', status: 'partial',
      start: '2026-09-20 17:10:00', end: '2026-09-20 17:11:30',
      answers: [
        { q: 1, text: 'काम बहुत खराब हुआ है।', sent: 'negative', score: 1, c: 'poor quality', f: 0 },
        { q: 2, text: 'नहीं ठीक नहीं हुआ।', sent: 'negative', score: 1, c: 'poor quality', f: 0 }
      ]
    },

    // Project 3: Warangal Water Grid (Before & After Resolution!)
    // Initial complaints logged in Aug, resolved in Sep, subsequent high scores!
    {
      id: 9, proj: 3, res: 'Resident #1031', lang: 'te', status: 'completed',
      start: '2026-08-01 08:30:00', end: '2026-08-01 08:34:00',
      answers: [
        { q: 1, text: 'పైపు లీకేజీ వల్ల మా వీధిలోకి నీరు రావడం లేదు.', sent: 'negative', score: 2, c: 'leakage', f: 0 },
        { q: 2, text: 'జాయింట్లు సరిగ్గా కలపలేదు, లీక్ అవుతోంది.', sent: 'negative', score: 2, c: 'leakage', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'అవును, నీటి సరఫరా లేక చాలా ఇబ్బంది పడ్డాం.', sent: 'negative', score: 2, c: 'no water supply', f: 0 },
        { q: 5, text: 'మెయిన్ పైప్‌లైన్ లీక్ వెంటనే బాగుచేయాలి.', sent: 'negative', score: 2, c: 'leakage', f: 0 }
      ],
      complaints: [
        { type: 'leakage', text: 'మెయిన్ పైప్‌లైన్ జాయింట్ల వద్ద భారీ లీకేజీ, సరఫరా బంద్.', status: 'resolved', created: '2026-08-01 08:34:00', resolved: '2026-08-16 14:00:00' }
      ]
    },
    {
      id: 10, proj: 3, res: 'Resident #1032', lang: 'te', status: 'completed',
      start: '2026-08-05 09:10:00', end: '2026-08-05 09:14:15',
      answers: [
        { q: 1, text: 'కుళాయిల్లో నీళ్లు రావడం లేదు.', sent: 'negative', score: 1, c: 'no water supply', f: 0 },
        { q: 2, text: 'పని అసంపూర్ణంగా ఉంది.', sent: 'negative', score: 2, c: 'delay', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'అవును తాగునీటి కోసం ట్యాంకర్లపై ఆధారపడాల్సి వచ్చింది.', sent: 'negative', score: 1, c: 'no water supply', f: 0 },
        { q: 5, text: 'నీటి ఒత్తిడి పెంచాలి.', sent: 'negative', score: 2, c: 'no water supply', f: 0 }
      ],
      complaints: [
        { type: 'no water supply', text: 'కుళాయిల్లో తక్కువ ప్రెషర్, నీరు అస్సలు రావడం లేదు.', status: 'resolved', created: '2026-08-05 09:14:15', resolved: '2026-08-18 16:30:00' }
      ]
    },
    // After resolution in Warangal:
    {
      id: 11, proj: 3, res: 'Resident #1033', lang: 'te', status: 'completed',
      start: '2026-09-02 08:45:00', end: '2026-09-02 08:48:20',
      answers: [
        { q: 1, text: 'అవును, లీకేజీ బాగుచేశాక ఇప్పుడు రోజూ శుభ్రమైన నీరు వస్తోంది.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'చాలా మంచిగా పూర్తి చేశారు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'ఇప్పుడు ఏ సమస్యా లేదు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'ఫిర్యాదు చేసిన వెంటనే బాగుచేసినందుకు అధికారులకు ధన్యవాదాలు.', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },
    {
      id: 12, proj: 3, res: 'Resident #1034', lang: 'en', status: 'completed',
      start: '2026-09-10 10:20:00', end: '2026-09-10 10:23:10',
      answers: [
        { q: 1, text: 'Water pipeline is working properly now with good pressure.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'Yes, rectification work was done nicely.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'No issues after the joint repair.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'All good now.', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },

    // Project 4: Gorakhpur Rural Road (Bad: ~2.4) -> Needs attention!
    {
      id: 13, proj: 4, res: 'Resident #1041', lang: 'hi', status: 'completed',
      start: '2026-10-15 09:40:00', end: '2026-10-15 09:44:10',
      answers: [
        { q: 1, text: 'सड़क पर दो महीने में ही बड़े गड्ढे हो गए हैं।', sent: 'negative', score: 2, c: 'potholes', f: 0 },
        { q: 2, text: 'नहीं, डामर की परत बहुत पतली डाली गई थी।', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'हाँ, गाड़ियों के पहिये टूट रहे हैं और धूल उड़ती है।', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 5, text: 'पीडब्ल्यूडी को सड़क दोबारा बनानी चाहिए।', sent: 'negative', score: 2, c: 'poor quality', f: 0 }
      ],
      complaints: [
        { type: 'potholes', text: 'सड़क पर दो महीने में ही बड़े-बड़े गड्ढे हो गए, घटिया डामर डाला गया।', status: 'open', created: '2026-10-15 09:44:10' }
      ]
    },
    {
      id: 14, proj: 4, res: 'Resident #1042', lang: 'hi', status: 'completed',
      start: '2026-10-18 14:15:00', end: '2026-10-18 14:19:00',
      answers: [
        { q: 1, text: 'पुलिया का काम अधूरा है और सड़क धंस रही है।', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 2, text: 'काम आधा अधूरा छोड़ दिया।', sent: 'negative', score: 2, c: 'delay', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'हाँ आवागमन में बहुत खतरा रहता है।', sent: 'negative', score: 2, c: 'other', f: 0 },
        { q: 5, text: 'अधिकारी मौके पर झांकने भी नहीं आए।', sent: 'negative', score: 1, c: 'officials unresponsive', f: 0 }
      ],
      complaints: [
        { type: 'delay', text: 'पुलिया का काम 6 महीने से अधूरा है, सड़क धंस रही है।', status: 'open', created: '2026-10-18 14:19:00' }
      ]
    },
    {
      id: 15, proj: 4, res: 'Resident #1043', lang: 'hi', status: 'opted_out',
      start: '2026-10-20 11:00:00', end: '2026-10-20 11:00:18',
      answers: []
    },
    {
      id: 16, proj: 4, res: 'Resident #1044', lang: 'en', status: 'completed',
      start: '2026-10-22 16:30:00', end: '2026-10-22 16:33:40',
      answers: [
        { q: 1, text: 'The culvert sides are cracking and surface is bumpy.', sent: 'negative', score: 2, c: 'potholes', f: 0 },
        { q: 2, text: 'Poor quality asphalt mixture was used by contractor.', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '3', sent: 'neutral', score: 3, c: null, f: 0 },
        { q: 4, text: 'No major accident yet, but severe vibration.', sent: 'neutral', score: 3, c: null, f: 0 },
        { q: 5, text: 'Inspection team should check compaction test.', sent: 'neutral', score: 3, c: 'poor quality', f: 0 }
      ]
    },

    // Project 5: Karimnagar Drainage (Before & After Resolution!)
    {
      id: 17, proj: 5, res: 'Resident #1051', lang: 'te', status: 'completed',
      start: '2026-06-25 10:10:00', end: '2026-06-25 10:14:00',
      answers: [
        { q: 1, text: 'డ్రైనేజీ మ్యాన్‌హోల్ ఓవర్‌ఫ్లో అవుతోంది.', sent: 'negative', score: 2, c: 'waterlogging', f: 0 },
        { q: 2, text: 'సరిగ్గా లెవలింగ్ చేయలేదు.', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'అవును, మురుగు నీరు రోడ్డు మీదకి వచ్చింది.', sent: 'negative', score: 1, c: 'waterlogging', f: 0 },
        { q: 5, text: 'కార్పొరేషన్ వారు మ్యాన్‌హోల్ క్లియర్ చేయాలి.', sent: 'negative', score: 2, c: 'waterlogging', f: 0 }
      ],
      complaints: [
        { type: 'waterlogging', text: 'మ్యాన్‌హోల్ మూతలు లూజ్ అయ్యి మురుగు నీరు పొంగిపొర్లుతోంది.', status: 'resolved', created: '2026-06-25 10:14:00', resolved: '2026-07-08 11:30:00' }
      ]
    },
    // After resolution in Karimnagar:
    {
      id: 18, proj: 5, res: 'Resident #1052', lang: 'te', status: 'completed',
      start: '2026-07-20 11:00:00', end: '2026-07-20 11:03:30',
      answers: [
        { q: 1, text: 'ఇప్పుడు డ్రైనేజీ సమస్య పరిష్కారమైంది, నీరు సజావుగా వెళ్తోంది.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'మ్యాన్‌హోల్ మూతలు బిగించి పని పూర్తి చేశారు.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '4', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 4, text: 'ఇప్పుడు ఎటువంటి ఇబ్బంది లేదు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'ధన్యవాదాలు, మంచి ఫలితం వచ్చింది.', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },
    {
      id: 19, proj: 5, res: 'Resident #1053', lang: 'en', status: 'completed',
      start: '2026-08-01 15:20:00', end: '2026-08-01 15:23:45',
      answers: [
        { q: 1, text: 'The underground sewer is working fine without blocks.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 2, text: 'Properly finished and sealed.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'No trouble at present.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'Very satisfied with the response team.', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },

    // Project 6: Varanasi Clean Water Pipeline (Good: ~4.4)
    {
      id: 20, proj: 6, res: 'Resident #1061', lang: 'hi', status: 'completed',
      start: '2026-09-25 08:30:00', end: '2026-09-25 08:33:15',
      answers: [
        { q: 1, text: 'हाँ नल से शुद्ध मीठा पानी आ रहा है।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'काम बहुत व्यवस्थित तरीके से पूरा हुआ।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'नहीं कोई समस्या नहीं हुई।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'जल निगम की बहुत अच्छी पहल है।', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },
    {
      id: 21, proj: 6, res: 'Resident #1062', lang: 'hi', status: 'completed',
      start: '2026-09-28 12:10:00', end: '2026-09-28 12:13:40',
      answers: [
        { q: 1, text: 'पानी तो ठीक आ रहा है पर सुबह का समय थोड़ा अनियमित है।', sent: 'neutral', score: 3, c: null, f: 0 },
        { q: 2, text: 'पाइपलाइन का काम तो ठीक है।', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '4', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 4, text: 'खोदाई के समय थोड़ी धूल थी पर अब ठीक है।', sent: 'neutral', score: 4, c: null, f: 0 },
        { q: 5, text: 'पानी का समय सुबह 6 बजे निश्चित किया जाए।', sent: 'neutral', score: 3, c: 'other', f: 0 }
      ]
    },
    {
      id: 22, proj: 6, res: 'Resident #1063', lang: 'en', status: 'completed',
      start: '2026-10-02 14:00:00', end: '2026-10-02 14:03:20',
      answers: [
        { q: 1, text: 'Water supply is uninterrupted and clean.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'Neat installation with meter valves.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'No issues encountered.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'Very happy with the Har Ghar Jal initiative.', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },

    // Project 7: Muzaffarpur Sanitation (Bad: ~2.6) -> Needs attention!
    {
      id: 23, proj: 7, res: 'Resident #1071', lang: 'hi', status: 'completed',
      start: '2026-09-10 10:00:00', end: '2026-09-10 10:04:15',
      answers: [
        { q: 1, text: 'कचरा उठाने वाली गाड़ी तीन-तीन दिन नहीं आती।', sent: 'negative', score: 2, c: 'delay', f: 0 },
        { q: 2, text: 'प्लांट से चारों तरफ बदबू फैलती रहती है।', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'हाँ मक्खियाँ और मच्छर बहुत ज्यादा बढ़ गए हैं।', sent: 'negative', score: 1, c: 'other', f: 0 },
        { q: 5, text: 'बायोकम्पोस्ट यूनिट का फिल्टर ठीक कराया जाए।', sent: 'negative', score: 2, c: 'poor quality', f: 0 }
      ],
      complaints: [
        { type: 'poor quality', text: 'कचरा प्लांट से भारी दुर्गंध और नियमित उठाव न होना।', status: 'open', created: '2026-09-10 10:04:15' }
      ]
    },
    {
      id: 24, proj: 7, res: 'Resident #1072', lang: 'hi', status: 'completed',
      start: '2026-09-15 11:30:00', end: '2026-09-15 11:34:00',
      answers: [
        { q: 1, text: 'कूड़े का ढेर लगा रहता है, प्रोसेसिंग ठीक नहीं चल रही।', sent: 'negative', score: 2, c: 'delay', f: 0 },
        { q: 2, text: 'आधा कचरा खुले में ही फेंका जाता है।', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '3', sent: 'neutral', score: 3, c: null, f: 0 },
        { q: 4, text: 'हाँ बदबू से सांस लेना मुश्किल होता है।', sent: 'negative', score: 2, c: 'other', f: 0 },
        { q: 5, text: 'नगर निगम इस पर तुरंत कार्रवाई करे।', sent: 'negative', score: 2, c: 'officials unresponsive', f: 0 }
      ],
      complaints: [
        { type: 'officials unresponsive', text: 'खुले में कचरा डंप करने पर नगर निगम कोई ध्यान नहीं दे रहा।', status: 'open', created: '2026-09-15 11:34:00' }
      ]
    },
    {
      id: 25, proj: 7, res: 'Resident #1073', lang: 'en', status: 'partial',
      start: '2026-09-20 16:45:00', end: '2026-09-20 16:46:10',
      answers: [
        { q: 1, text: 'Waste collection is erratic and irregular.', sent: 'negative', score: 2, c: 'delay', f: 0 },
        { q: 2, text: 'Plant was not installed properly.', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 }
      ]
    },

    // Project 8: Bhopal Ring Road (Good: ~4.1)
    {
      id: 26, proj: 8, res: 'Resident #1081', lang: 'hi', status: 'completed',
      start: '2026-10-20 09:15:00', end: '2026-10-20 09:18:25',
      answers: [
        { q: 1, text: 'हाँ रिंग रोड बहुत चिकनी और बढ़िया बनी है।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'काम समय पर और अच्छी गुणवत्ता के साथ हुआ।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'नहीं कोई समस्या नहीं हुई।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'मार्किंग और साइनबोर्ड बहुत अच्छे लगाए गए हैं।', sent: 'positive', score: 4, c: null, f: 0 }
      ]
    },
    {
      id: 27, proj: 8, res: 'Resident #1082', lang: 'en', status: 'completed',
      start: '2026-10-24 14:10:00', end: '2026-10-24 14:13:30',
      answers: [
        { q: 1, text: 'Road surface is smooth, daily commute time has reduced.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 2, text: 'Done properly, good thickness of asphalt.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '4', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 4, text: 'Minor traffic diversions initially, but worth it.', sent: 'neutral', score: 4, c: null, f: 0 },
        { q: 5, text: 'Maintain the median plants regularly.', sent: 'positive', score: 4, c: null, f: 0 }
      ]
    },
    {
      id: 28, proj: 8, res: 'Resident #1083', lang: 'hi', status: 'opted_out',
      start: '2026-10-26 17:00:00', end: '2026-10-26 17:00:15',
      answers: []
    },

    // Additional cross-language surveys to guarantee representation in all metrics
    {
      id: 29, proj: 1, res: 'Resident #1015', lang: 'te', status: 'completed',
      start: '2026-10-28 10:00:00', end: '2026-10-28 10:03:15',
      answers: [
        { q: 1, text: 'రోడ్డు బాగుంది, వర్షం వచ్చినా నీరు నిలవడం లేదు.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 2, text: 'సరిగ్గా చేశారు.', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '4', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 4, text: 'ఎటువంటి ఇబ్బంది కాలేదు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'మంచి పనితీరు.', sent: 'positive', score: 4, c: null, f: 0 }
      ]
    },
    {
      id: 30, proj: 3, res: 'Resident #1035', lang: 'te', status: 'completed',
      start: '2026-10-30 08:00:00', end: '2026-10-30 08:03:00',
      answers: [
        { q: 1, text: 'నీటి సదుపాయం చాలా బాగుంది.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 2, text: 'పని చక్కగా చేశారు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 3, text: '5', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 4, text: 'ఏమీ లేదు.', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'చాలా సంతృప్తిగా ఉంది.', sent: 'positive', score: 5, c: null, f: 0 }
      ]
    },
    {
      id: 31, proj: 6, res: 'Resident #1064', lang: 'hi', status: 'completed',
      start: '2026-11-02 09:30:00', end: '2026-11-02 09:33:10',
      answers: [
        { q: 1, text: 'हाँ, समय पर पानी मिल रहा है।', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 2, text: 'हाँ पाइपलाइन सही डाली गई है।', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 3, text: '4', sent: 'positive', score: 4, c: null, f: 0 },
        { q: 4, text: 'कोई परेशानी नहीं।', sent: 'positive', score: 5, c: null, f: 0 },
        { q: 5, text: 'सब ठीक है।', sent: 'positive', score: 4, c: null, f: 0 }
      ]
    },
    {
      id: 32, proj: 2, res: 'Resident #1025', lang: 'en', status: 'completed',
      start: '2026-11-05 11:15:00', end: '2026-11-05 11:19:00',
      answers: [
        { q: 1, text: 'No, waterlogging continues during rains.', sent: 'negative', score: 2, c: 'waterlogging', f: 0 },
        { q: 2, text: 'Culverts were not cleared properly.', sent: 'negative', score: 2, c: 'poor quality', f: 0 },
        { q: 3, text: '2', sent: 'negative', score: 2, c: null, f: 0 },
        { q: 4, text: 'Yes, basement was flooded twice.', sent: 'negative', score: 1, c: 'waterlogging', f: 0 },
        { q: 5, text: 'Officials should inspect the bottleneck near petrol pump.', sent: 'negative', score: 2, c: 'waterlogging', f: 0 }
      ],
      complaints: [
        { type: 'waterlogging', text: 'Bottleneck near petrol pump causing basement flooding after rains.', status: 'open', created: '2026-11-05 11:19:00' }
      ]
    }
  ];

  const questionsText = {
    1: 'Is the facility near you working properly now?',
    2: 'Do you feel the work was completed properly?',
    3: 'How satisfied are you with the quality, 1 to 5?',
    4: 'Did the work cause you any trouble during or after?',
    5: 'Any complaint, or anything to tell the officials?',
    6: 'Can you tell me what exactly the problem is?'
  };

  for (const s of surveyData) {
    insertSurvey.run(
      s.id,
      s.proj,
      s.res,
      s.lang,
      s.status,
      s.answers.length > 0 ? s.answers.length : 1,
      s.start,
      s.end || null
    );

    for (let i = 0; i < s.answers.length; i++) {
      const a = s.answers[i];
      const qText = questionsText[a.q] || 'Question';
      const ansInfo = insertAnswer.run(
        s.id,
        a.q,
        qText,
        a.text,
        a.sent,
        a.score,
        a.c,
        a.f,
        s.start
      );

      // If complaints defined on survey
      if (s.complaints && i === s.answers.length - 1) {
        for (const c of s.complaints) {
          insertComplaint.run(
            s.id,
            s.proj,
            ansInfo.lastInsertRowid,
            s.res,
            c.type,
            c.text,
            c.status,
            c.created,
            c.resolved || null
          );
        }
      }
    }
  }
}
