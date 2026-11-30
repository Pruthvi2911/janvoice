export const KEYWORDS = {
  // Numbers detection (1-5)
  ratings: [
    { pattern: /\b(1|one|एक|okati|worst|very poor|bilkul nahi|ek|okariki)\b/i, score: 1, sentiment: 'negative' },
    { pattern: /\b(2|two|दो|rendu|poor|bad|kharab|baaledu|renditiki)\b/i, score: 2, sentiment: 'negative' },
    { pattern: /\b(3|three|तीन|moodu|okay|average|thik thak|parvaledu|mooditiki|theek thaak)\b/i, score: 3, sentiment: 'neutral' },
    { pattern: /\b(4|four|चार|naalugu|good|badhiya|accha|baagundi|naalugitiki)\b/i, score: 4, sentiment: 'positive' },
    { pattern: /\b(5|five|पाँच|paanch|aidu|excellent|very good|shandaar|chala baagundi|aiditiki)\b/i, score: 5, sentiment: 'positive' },
  ],

  // Sentiment cues
  positive: [
    // English
    'yes', 'yeah', 'yep', 'working fine', 'working properly', 'good', 'great', 'excellent',
    'well', 'properly', 'satisfied', 'satisfied with quality', 'no problem', 'no issue', 'smooth',
    'no complaint', 'clean', 'happy', 'all good', 'beneficial', 'superb',
    // Hindi (Devanagari & Romanized)
    'हाँ', 'हां', 'ठीक', 'बहुत अच्छा', 'बढ़िया', 'सही', 'चल रहा है', 'संतुष्ट', 'शानदार',
    'कोई परेशानी नहीं', 'कोई शिकायत नहीं', 'अच्छा है', 'खुश', 'मस्त',
    'haan', 'ha', 'accha', 'achha', 'badhiya', 'sahi', 'theek', 'theek hai', 'bahut accha',
    'santusht', 'shandar', 'koi samasya nahi', 'koi dikkat nahi', 'koi shikayat nahi',
    // Telugu (Telugu script & Romanized)
    'అవును', 'బాగుంది', 'చాలా బాగుంది', 'సరిగ్గా ఉంది', 'సరిగ్గా పనిచేస్తోంది', 'మంచిగా ఉంది',
    'సంతృప్తి', 'ఎటువంటి సమస్య లేదు', 'ఎటువంటి ఫిర్యాదు లేదు', 'బాగానే ఉంది',
    'avunu', 'baagundi', 'chala baagundi', 'sarigga undi', 'sarigga panichestondi', 'manchiga undi',
    'santrupti', 'samasyalu levu', 'etuvanti samasya ledu', 'bagundi'
  ],

  neutral: [
    // English
    'somewhat', 'partially', 'average', 'okay', 'so so', 'not bad', 'manageable',
    'just okay', 'normal', 'could be better', 'fair',
    // Hindi (Devanagari & Romanized)
    'थोड़ा', 'थोड़ा बहुत', 'काम चलाऊ', 'औसत', 'ठीक-ठाक', 'आधा अधूरा',
    'thoda', 'thoda bahut', 'kam chalau', 'theek thaak', 'thik thak', 'ausat', 'guzara',
    // Telugu (Telugu script & Romanized)
    'పర్వాలేదు', 'కొద్దిగా', 'అంతంత మాత్రమే', 'కొంతవరకు', 'సాధారణంగా ఉంది',
    'parvaledu', 'koddiga', 'anthanta matrame', 'konthavaraku', 'sadharananga undi'
  ],

  negative: [
    // English
    'no', 'nope', 'not working', 'not proper', 'bad', 'terrible', 'worst', 'broken',
    'problem', 'issue', 'trouble', 'suffered', 'pathetic', 'poor', 'useless', 'not satisfied',
    'complaint', 'dirty', 'waste', 'foul', 'leak', 'flooded', 'damage', 'pothole',
    // Hindi (Devanagari & Romanized)
    'नहीं', 'बिल्कुल नहीं', 'खराब', 'बेकार', 'टूटा हुआ', 'गड्ढे', 'समस्या', 'दिक्कत',
    'परेशानी', 'मुसीबत', 'गंदगी', 'बदबू', 'शिकायत', 'असंतोष', 'काम नहीं कर रहा',
    'nahi', 'bilkul nahi', 'kharab', 'bekar', 'bekaar', 'toota', 'toota hua', 'gaddhe',
    'samasya', 'dikkat', 'pareshani', 'musibat', 'gandagi', 'badbu', 'shikayat', 'bura',
    // Telugu (Telugu script & Romanized)
    'లేదు', 'సరిగ్గా లేదు', 'బాగాలేదు', 'పనిచేయడం లేదు', 'దారుణం', 'చెత్తగా ఉంది',
    'ఇబ్బంది', 'సమస్య', 'నష్టపోయాం', 'అసంతృప్తి', 'గుంతలు', 'నీళ్లు రావు', 'ఫిర్యాదు',
    'ledu', 'sarigga ledu', 'baaledu', 'panicheyatledu', 'darunam', 'chettaga undi',
    'ibbandi', 'samasya', 'nashtapoyam', 'asantrupti', 'gunthalu', 'firyaadu'
  ],

  // Specific complaint categories
  complaintKeywords: {
    'potholes': [
      'pothole', 'potholes', 'cracks', 'bumpy', 'broken road', 'caved in', 'stones',
      'गड्ढे', 'गड्ढा', 'टूटी सड़क', 'पत्थर', 'उखड़ गई',
      'gaddhe', 'gaddha', 'tooti sadak', 'patthar', 'sadak toot gayi',
      'గుంతలు', 'గుంత', 'రోడ్డు పాడైంది', 'రాళ్ళు',
      'gunthalu', 'guntha', 'roadu paadaindi', 'guntalu'
    ],
    'leakage': [
      'leak', 'leakage', 'burst', 'pipe broken', 'seepage', 'water leaking',
      'लीकेज', 'रिसाव', 'पाइप टूटा', 'पानी बह रहा', 'फूट गया',
      'leakage', 'risav', 'pipe toota', 'paani beh raha', 'pipe phoot gaya',
      'లీకేజీ', 'పైపు పగిలింది', 'నీరు కారుతోంది', 'కారడం',
      'leakage', 'pipe pagilindi', 'neeru karutondi', 'karadam'
    ],
    'no water supply': [
      'no water', 'dry tap', 'water cut', 'low pressure', 'no supply', 'not coming',
      'पानी नहीं', 'नल सूखा', 'सप्लाई बंद', 'पानी नहीं आ रहा', 'प्रेशर कम',
      'paani nahi', 'nal sookha', 'supply band', 'paani nahi aa raha', 'kam paani',
      'నీళ్లు రావడం లేదు', 'నీరు లేదు', 'కుళాయిలో నీళ్లు రావు', 'సరఫరా లేదు',
      'neellu ravatledu', 'neeru ledu', 'kulayilo neellu raavu', 'neellu levu'
    ],
    'waterlogging': [
      'waterlogging', 'flooding', 'drain blocked', 'stagnant water', 'overflow', 'choked', 'sewage',
      'जलभराव', 'पानी भर गया', 'नाला जाम', 'गंदा पानी', 'उफन रहा', 'कीचड़',
      'jalbharo', 'paani bhar gaya', 'naala jam', 'ganda paani', 'kichad',
      'మురుగు నీరు', 'నీరు నిలిచింది', 'కాలువ జామ్', 'మురికి నీరు', 'వరద',
      'murugu neeru', 'neeru nilichindi', 'kaluva jam', 'muriki neeru', 'varada'
    ],
    'poor quality': [
      'poor quality', 'substandard', 'bad material', 'broke easily', 'shoddy', 'cheap material',
      'खराब क्वालिटी', 'घटिया', 'खराब सामग्री', 'तुरंत टूट गया', 'सस्ता माल',
      'kharab quality', 'ghatiya', 'kharab samagri', 'toot gaya', 'ghatiya kaam',
      'నాణ్యత లేదు', 'నాసిరకం మెటీరియల్', 'నాసిరకం', 'వెంటనే పాడైంది',
      'naanyatha ledu', 'naasirakam', 'ventane paadaindi', 'quality ledu'
    ],
    'delay': [
      'delay', 'slow', 'incomplete', 'took too long', 'months late', 'stalled',
      'देरी', 'विलंब', 'अधूरा', 'बहुत समय लगा', 'महीनों से बंद',
      'deri', 'vilamb', 'adhoora', 'bahut samay laga', 'mahino se atka',
      'జాప్యం', 'ఆలస్యం', 'అసంపూర్ణం', 'ఎక్కువ సమయం పట్టింది', 'నిలిచిపోయింది',
      'japyam', 'alasyam', 'asampoornam', 'ekkuva samayam', 'nilichipoindi'
    ],
    'officials unresponsive': [
      'officials', 'officer', 'no response', 'corrupt', 'ignored', 'nobody came', 'bribe',
      'अधिकारी', 'सुनवाई नहीं', 'लापरवाही', 'कोई नहीं आया', 'शिकायत नहीं सुनी',
      'adhikari', 'sunwai nahi', 'laperwahi', 'koi nahi aaya', 'bhrashtachar',
      'అధికారులు', 'స్పందన లేదు', 'ఎవరూ రాలేదు', 'పట్టించుకోలేదు', 'లంచం',
      'adhikarulu', 'spandana ledu', 'evaroo raledu', 'pattinchukoledu'
    ]
  }
};
