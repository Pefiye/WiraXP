export type CaseDifficulty = 'Tutorial' | 'Easy' | 'Medium' | 'Hard' | 'BOSS' | 'S-BOSS';

export interface CaseData {
  id: number;
  codeName: string;
  fileName: string;
  title: string;
  difficulty: CaseDifficulty;
  stars: number;
  briefing: string;
  clueHintText: string;
  logText: string;
  targetRegexPattern: string;
  expectedMatches: string[];
  acceptedPatterns?: string[];
  hints: string[];
  basePoints: number;
}

export interface RegexEvaluationResult {
  isValidRegex: boolean;
  errorMessage: string | null;
  matchedTexts: string[];
  matchCount: number;
  expectedCount: number;
  hasFalseLeads: boolean;
  isSolved: boolean;
  formattedHtml: string;
}

export interface RegexDetectiveStats {
  callSign: string;
  totalScore: number;
  solvedCaseIds: number[];
  bestScoresByCase: Record<number, number>;
}

export const DEFAULT_REGEX_STATS: RegexDetectiveStats = {
  callSign: 'WIRA USER',
  totalScore: 0,
  solvedCaseIds: [],
  bestScoresByCase: {}
};

export const REGEX_HELPER_TOKENS: Array<{ token: string; label: string; desc: string }> = [
  { token: '\\d', label: '\\d (Digit)', desc: 'Angka 0-9' },
  { token: '\\w', label: '\\w (Word)', desc: 'Huruf, angka, _' },
  { token: '{4}', label: '{4} (Exact 4)', desc: 'Tepat 4 karakter' },
  { token: '+', label: '+ (1 or more)', desc: '1 kali atau lebih' },
  { token: '[A-Z]', label: '[A-Z] (Upper)', desc: 'Huruf kapital' }
];

export const REGEX_CASES: CaseData[] = [
  {
    id: 1,
    codeName: 'CASE #01',
    fileName: 'Case_01_The_Golden_Shell.evd',
    title: 'Pencurian Telur Emas',
    difficulty: 'Tutorial',
    stars: 1,
    briefing: 'Sindikat penyelundup menyisipkan nomor seri palsu. Isolasi hanya kode telur asli yang diawali "EGG-" diikuti tepat 4 angka.',
    clueHintText: 'Diawali "EGG-" lalu 4 digit angka.',
    logText: 'Decoy cargo EGG-99 rejected.\nGenuine shell recovered: EGG-9021.\nFake label EGG-B01 flagged.\nBackup item: EGG-7741.',
    targetRegexPattern: 'EGG-\\d{4}',
    expectedMatches: ['EGG-9021', 'EGG-7741'],
    hints: ['Gunakan \\d untuk angka.', 'Gunakan {4} untuk panjang tepat 4.'],
    basePoints: 1000
  },
  {
    id: 2,
    codeName: 'CASE #02',
    fileName: 'Case_02_Suspect_Email_Intercept.evd',
    title: 'Menyaring Email Pelaku',
    difficulty: 'Easy',
    stars: 2,
    briefing: 'Saring seluruh email internal berakhiran @horizon.ac.id dari log komunikasi.',
    clueHintText: 'Tangkap nama pengguna di sebelah kiri @, lalu domain @horizon.ac.id.',
    logText: 'From: alex@gmail.com\nFrom: suspect_x@horizon.ac.id\nFrom: intruder01@horizon.ac.id',
    targetRegexPattern: '[\\w.]+@horizon\\.ac\\.id',
    expectedMatches: ['suspect_x@horizon.ac.id', 'intruder01@horizon.ac.id'],
    hints: ['Gunakan [\\w.]+ untuk username.', 'Gunakan \\. untuk titik literal.'],
    basePoints: 1000
  },
  {
    id: 3,
    codeName: 'CASE #03',
    fileName: 'Case_03_Hacker_IP_Trace.evd',
    title: 'Menemukan IP Penyerang',
    difficulty: 'Medium',
    stars: 3,
    briefing: 'Ekstrak seluruh alamat IPv4 valid (empat blok angka 1–3 digit yang dipisahkan titik).',
    clueHintText: 'Format IPv4 terdiri dari 4 blok angka dan 3 titik.',
    logText: 'Blocked probe from 192.168.1.105.\nHealthcheck 10.0.0.8.\nInvalid 999.abc.1.2 ignored.',
    targetRegexPattern: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}',
    expectedMatches: ['192.168.1.105', '10.0.0.8'],
    hints: ['Gunakan {1,3} untuk panjang 1-3 digit.', 'Pisahkan dengan \\.'],
    basePoints: 1000
  },
  {
    id: 4,
    codeName: 'CASE #04',
    fileName: 'Case_04_Malicious_Token.evd',
    title: 'Payload Token Berbahaya',
    difficulty: 'Hard',
    stars: 4,
    briefing: 'Amankan token valid yang diawali "#TOKEN_", diikuti 8 karakter kapital/angka, lalu "!".',
    clueHintText: 'Kunci pola #TOKEN_ lalu 8 huruf kapital/angka, lalu !.',
    logText: 'Captured #TOKEN_X9K2M7P4!\nCaptured #TOKEN_Z1Q8W3E5!\nNoise #TOKEN_invalid123! dropped.',
    targetRegexPattern: '#TOKEN_[A-Z0-9]{8}!',
    expectedMatches: ['#TOKEN_X9K2M7P4!', '#TOKEN_Z1Q8W3E5!'],
    hints: ['Gunakan grup [A-Z0-9].', 'Berikan quantifier {8}.'],
    basePoints: 1000
  },
  {
    id: 5,
    codeName: 'CASE #05',
    fileName: 'Case_05_CRACK_THE_EGG_VAULT.evd',
    title: 'Crack The Master Egg Vault',
    difficulty: 'BOSS',
    stars: 5,
    briefing: 'Tangkap kunci berformat "VAULT-", 3 huruf kapital divisi, tanda hubung, dan 4 digit PIN.',
    clueHintText: 'Pola awalan VAULT-, lalu 3 huruf kapital, dan 4 angka.',
    logText: 'Attempt VAULT-ABC-12 failed.\nKey A: VAULT-EGG-2026.\nKey B: VAULT-CRK-1201.',
    targetRegexPattern: 'VAULT-[A-Z]{3}-\\d{4}',
    expectedMatches: ['VAULT-EGG-2026', 'VAULT-CRK-1201'],
    hints: ['Pisahkan 3 segmen dengan strip.', 'Hati-hati dengan huruf kecil.'],
    basePoints: 1500
  },
  {
    id: 6,
    codeName: 'CASE #06',
    fileName: 'Case_06_Time_Log_Anomaly.evd',
    title: 'Time Log Anomaly',
    difficulty: 'Easy',
    stars: 2,
    briefing: 'Cari format waktu spesifik HH:MM:SS yang tercatat dalam log aktivitas malam hari.',
    clueHintText: 'Tiga pasang angka 2 digit dipisahkan oleh titik dua.',
    logText: 'Login attempt at 09:15.\nCritical error at 14:30:00.\nSystem halt at 23:45:12.\nInvalid time 25:99.',
    targetRegexPattern: '\\d{2}:\\d{2}:\\d{2}',
    expectedMatches: ['14:30:00', '23:45:12'],
    hints: ['Angka 2 digit = \\d{2}', 'Pemisah = :'],
    basePoints: 1000
  },
  {
    id: 7,
    codeName: 'CASE #07',
    fileName: 'Case_07_The_Burner_Phone.evd',
    title: 'The Burner Phone',
    difficulty: 'Easy',
    stars: 2,
    briefing: 'Lacak nomor telepon internasional yang diawali +62 diikuti 9 hingga 13 digit angka.',
    clueHintText: 'Simbol plus harus di-escape, lalu ikuti aturan digit Indonesia.',
    logText: 'Contact 1: 0812345678.\nContact 2: +62812345678.\nContact 3: +6289988776655.\nFake: +62AABBCC.',
    targetRegexPattern: '\\+62\\d{9,13}',
    expectedMatches: ['+62812345678', '+6289988776655'],
    hints: ['Escape tanda tambah dengan \\+', 'Rentang {9,13}'],
    basePoints: 1000
  },
  {
    id: 8,
    codeName: 'CASE #08',
    fileName: 'Case_08_Underground_Hashtags.evd',
    title: 'Underground Hashtags',
    difficulty: 'Easy',
    stars: 2,
    briefing: 'Amankan semua hashtag rahasia yang diawali # diikuti huruf, angka, atau underscore saja.',
    clueHintText: 'Karakter hashtag lalu satu atau lebih karakter kata (word character).',
    logText: 'Trending: #WiraPD_26 and #CrackTheEgg2026.\nIgnore: # invalid tag and #@!%?',
    targetRegexPattern: '#\\w+',
    expectedMatches: ['#WiraPD_26', '#CrackTheEgg2026'],
    hints: ['Word character = \\w', 'Satu atau lebih = +'],
    basePoints: 1000
  },
  {
    id: 9,
    codeName: 'CASE #09',
    fileName: 'Case_09_Fugitive_Plate.evd',
    title: 'Fugitive License Plate',
    difficulty: 'Medium',
    stars: 3,
    briefing: 'Temukan nomor plat mobil area Jakarta (awalan B) yang memuat spasi, 1-4 angka, spasi, dan akhiran 1-3 huruf.',
    clueHintText: 'Huruf B, lalu spasi, angka fleksibel, spasi, akhiran huruf.',
    logText: 'Spotted: B 1945 XYZ crossing toll.\nParked: B 1 A.\nIgnored: D 1234 CD.\nFake: B1945XYZ (no spaces).',
    targetRegexPattern: 'B\\s\\d{1,4}\\s[A-Z]{1,3}',
    expectedMatches: ['B 1945 XYZ', 'B 1 A'],
    hints: ['Spasi = \\s', 'Awalan pasti = B'],
    basePoints: 1000
  },
  {
    id: 10,
    codeName: 'CASE #10',
    fileName: 'Case_10_Hidden_Hex.evd',
    title: 'Hidden Hex Colors',
    difficulty: 'Medium',
    stars: 3,
    briefing: 'Hacker menyisipkan pesan di CSS. Tangkap kode warna heksadesimal (# diikuti tepat 3 atau 6 huruf a-f/A-F atau angka).',
    clueHintText: 'Simbol pagar lalu rentang a-f, A-F, 0-9 sebanyak 3 atau 6.',
    logText: 'Primary: #FF0055.\nSecondary: #a3f.\nInvalid: #G12345 or #12.',
    targetRegexPattern: '#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\\b',
    expectedMatches: ['#FF0055', '#a3f'],
    hints: ['Rentang heksa = [0-9a-fA-F]'],
    basePoints: 1000
  },
  {
    id: 11,
    codeName: 'CASE #11',
    fileName: 'Case_11_Phishing_Links.evd',
    title: 'Phishing Links',
    difficulty: 'Medium',
    stars: 3,
    briefing: 'Saring URL yang mencurigakan (http atau https, domain alfanumerik, dan akhiran minimal 2 huruf).',
    clueHintText: 'http diikuti s opsional, lalu ://, domain, dan TLD.',
    logText: 'Safe: http://google.com.\nPhishing: https://fake.co.id.\nInvalid: httpx://bad.link.',
    targetRegexPattern: 'https?://[a-zA-Z0-9.-]+\\.[a-z]{2,}',
    expectedMatches: ['http://google.com', 'https://fake.co.id'],
    hints: ['s opsional = s?', 'TLD = \\.[a-z]{2,}'],
    basePoints: 1000
  },
  {
    id: 12,
    codeName: 'CASE #12',
    fileName: 'Case_12_Leaked_ID.evd',
    title: 'Leaked ID Cards',
    difficulty: 'Medium',
    stars: 3,
    briefing: 'Cegah kebocoran NIK. Temukan deretan angka yang panjangnya tepat 16 digit yang berdiri sendiri.',
    clueHintText: '16 digit angka yang dibatasi oleh word boundary (bukan bagian dari nomor yang lebih panjang).',
    logText: 'Suspect ID: 3201011234567890.\nVictim ID: 1234567890123456.\nPhone: 08123456789.\nFake: 12345678901234567.',
    targetRegexPattern: '\\b\\d{16}\\b',
    expectedMatches: ['3201011234567890', '1234567890123456'],
    hints: ['Word boundary = \\b'],
    basePoints: 1000
  },
  {
    id: 13,
    codeName: 'CASE #13',
    fileName: 'Case_13_Black_Market.evd',
    title: 'Black Market Prices',
    difficulty: 'Hard',
    stars: 4,
    briefing: 'Identifikasi nominal harga Rupiah yang berformat Rp diikuti angka dengan pemisah titik ribuan yang benar.',
    clueHintText: 'Rp lalu 1-3 angka, lalu grup (titik diikuti 3 angka) yang berulang.',
    logText: 'Weapon sold for Rp1.500.000.\nIntel price: Rp50.000.\nInvalid: Rp1000000 or 50.000.',
    targetRegexPattern: 'Rp\\d{1,3}(?:\\.\\d{3})+',
    expectedMatches: ['Rp1.500.000', 'Rp50.000'],
    hints: ['Grup tanpa capture = (?:...)'],
    basePoints: 1200
  },
  {
    id: 14,
    codeName: 'CASE #14',
    fileName: 'Case_14_Tampered_Dates.evd',
    title: 'Tampered Dates',
    difficulty: 'Hard',
    stars: 4,
    briefing: 'Temukan tanggal valid dengan format YYYY-MM-DD. Pastikan bulan (01-12) dan hari (01-31) masuk akal.',
    clueHintText: '4 digit tahun, strip, validasi bulan 01-12, strip, validasi hari 01-31.',
    logText: 'Operation started: 2026-11-29.\nEnded: 2026-12-05.\nFake: 2026-13-40.',
    targetRegexPattern: '\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])',
    expectedMatches: ['2026-11-29', '2026-12-05'],
    hints: ['Gunakan operator OR | di dalam grup (?:...)'],
    basePoints: 1200
  },
  {
    id: 15,
    codeName: 'CASE #15',
    fileName: 'Case_15_Classified_Docs.evd',
    title: 'Classified Documents',
    difficulty: 'Hard',
    stars: 4,
    briefing: 'Cari nama file yang hanya terdiri dari huruf, angka, atau strip, lalu berakhiran ekstensi pdf, docx, atau xlsx.',
    clueHintText: 'Karakter file, titik literal, lalu grup OR untuk 3 ekstensi tersebut.',
    logText: 'Downloaded top_secret.pdf.\nEdited budget-2026.xlsx.\nIgnored image.jpg.\nFake: report.doc.',
    targetRegexPattern: '[\\w-]+\\.(?:pdf|docx|xlsx)',
    expectedMatches: ['top_secret.pdf', 'budget-2026.xlsx'],
    hints: ['Operator OR = |'],
    basePoints: 1200
  },
  {
    id: 16,
    codeName: 'CASE #16',
    fileName: 'Case_16_Rogue_GPS.evd',
    title: 'Rogue GPS Cords',
    difficulty: 'Hard',
    stars: 4,
    briefing: 'Amankan kordinat lintang dan bujur. Bisa mengandung minus (-), desimal, dan dipisahkan koma + spasi.',
    clueHintText: 'Minus opsional, angka, titik, angka desimal, koma, spasi opsional, bujur.',
    logText: 'Hideout 1: -6.4025, 106.7942.\nHideout 2: 5.5512,10.111.\nInvalid: 100, 200.',
    targetRegexPattern: '-?\\d{1,2}\\.\\d+,\\s?-?\\d{1,3}\\.\\d+',
    expectedMatches: ['-6.4025, 106.7942', '5.5512,10.111'],
    hints: ['Tanda minus opsional = -?'],
    basePoints: 1200
  },
  {
    id: 17,
    codeName: 'CASE #17',
    fileName: 'Case_17_Spoofed_MAC.evd',
    title: 'Spoofed MAC Address',
    difficulty: 'BOSS',
    stars: 5,
    briefing: 'Lacak alamat MAC perangkat pelaku. Formatnya 6 grup yang berisi 2 karakter heksadesimal dipisahkan titik dua atau strip.',
    clueHintText: 'Ulangi grup (2 heksa lalu separator) sebanyak 5 kali, tutup dengan 2 heksa terakhir.',
    logText: 'Spoofer: 00:1B:44:11:3A:B7.\nRouter: AB-CD-EF-12-34-56.\nFake: 12:34:56:78:90.',
    targetRegexPattern: '(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}',
    expectedMatches: ['00:1B:44:11:3A:B7', 'AB-CD-EF-12-34-56'],
    hints: ['Pengulangan 5 kali grup: (?:...){5}'],
    basePoints: 1500
  },
  {
    id: 18,
    codeName: 'CASE #18',
    fileName: 'Case_18_The_Strong_Password.evd',
    title: 'The Strong Password',
    difficulty: 'BOSS',
    stars: 5,
    briefing: 'Cari kata sandi terenkripsi yang memiliki panjang minimal 8 karakter, serta PASTI mengandung huruf besar, angka, dan simbol (!@#$%^&*).',
    clueHintText: 'Gunakan lookahead (?=.*[...]) untuk memastikan syarat terpenuhi, lalu validasi total karakter.',
    logText: 'Password A: WiraXP!2026.\nWeak: password123.\nWeak: WIRAXP_NO_NUM!\nPassword B: SeCret#88.',
    targetRegexPattern: '(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*]).{8,}',
    expectedMatches: ['WiraXP!2026', 'SeCret#88'],
    hints: ['Lookahead tidak mengonsumsi karakter, hanya mengintip.'],
    basePoints: 1500
  },
  {
    id: 19,
    codeName: 'CASE #19',
    fileName: 'Case_19_Web_Scraper.evd',
    title: 'Web Scraper (HTML)',
    difficulty: 'BOSS',
    stars: 5,
    briefing: 'Cabut tautan HTML utuh yang ada di dalam tag <a href="..."> beserta teksnya.',
    clueHintText: 'Tag pembuka a dengan atribut href, ambil isi url-nya dengan negasi [^"], lalu tag penutup.',
    logText: 'Link: <a href="http://evil.com">Click Here</a>.\nSafe: <p>No link</p>.\nLink: <a href="/login">Login</a>.',
    targetRegexPattern: '<a\\s+href="[^"]+">.*?</a>',
    expectedMatches: ['<a href="http://evil.com">Click Here</a>', '<a href="/login">Login</a>'],
    hints: ['Lazy quantifier .*? menghindari penangkapan rakus (greedy).'],
    basePoints: 1500
  },
  {
    id: 20,
    codeName: 'CASE #20',
    fileName: 'Case_20_FINAL_CORE.evd',
    title: 'The EGG\'s Final Core',
    difficulty: 'S-BOSS',
    stars: 5,
    briefing: 'Ujian Akhir! Ekstrak Token Induk Base64 yang terdiri dari 12 hingga 24 karakter alfanumerik campuran dan WAJIB berakhiran "==".',
    clueHintText: 'Rentang 10 hingga 22 alfanumerik, dan paksa berakhiran == (gunakan escape).',
    logText: 'Core Fragment 1: aBcD1234EfGh==\nInvalid: abcdefghij=\nCore Fragment 2: XyZ987AbCdEf0123==',
    targetRegexPattern: '[a-zA-Z0-9]{10,22}==',
    expectedMatches: ['aBcD1234EfGh==', 'XyZ987AbCdEf0123=='],
    hints: ['Ini saatnya memakai semua pengetahuanmu.'],
    basePoints: 2000
  }
];

interface TextSpan {
  start: number;
  end: number;
  text: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function areExactMatches(actual: string[], expected: string[]): boolean {
  if (actual.length !== expected.length) return false;
  const sortedActual = [...actual].sort();
  const sortedExpected = [...expected].sort();
  return sortedActual.every((val, idx) => val === sortedExpected[idx]);
}

function findTargetSpans(logText: string, expectedMatches: string[]): TextSpan[] {
  const spans: TextSpan[] = [];
  const uniqueTargets = Array.from(new Set(expectedMatches));

  for (const target of uniqueTargets) {
    if (!target) continue;
    let searchFrom = 0;
    while (searchFrom < logText.length) {
      const idx = logText.indexOf(target, searchFrom);
      if (idx === -1) break;
      spans.push({ start: idx, end: idx + target.length, text: target });
      searchFrom = idx + target.length;
    }
  }

  return spans.sort((a, b) => a.start - b.start);
}

export interface HighlightTooltips {
  partialMatch: string;
  falseLead: string;
  targetClue: string;
}

const DEFAULT_TOOLTIPS: HighlightTooltips = {
  partialMatch: 'Partial target match — complete the pattern!',
  falseLead: 'False Lead / Trap!',
  targetClue: 'Target clue to capture'
};

function renderHighlightedDocument(
  logText: string,
  targetSpans: TextSpan[],
  userSpans: TextSpan[],
  expectedMatches: string[],
  showTargetHints: boolean,
  tooltips: HighlightTooltips = DEFAULT_TOOLTIPS
): string {
  const boundaries = new Set<number>([0, logText.length]);
  if (showTargetHints) {
    for (const t of targetSpans) {
      boundaries.add(t.start);
      boundaries.add(t.end);
    }
  }
  for (const u of userSpans) {
    boundaries.add(u.start);
    boundaries.add(u.end);
  }

  const points = Array.from(boundaries).sort((a, b) => a - b);
  let html = '';

  for (let i = 0; i < points.length - 1; i++) {
    const segStart = points[i];
    const segEnd = points[i + 1];
    if (segStart >= segEnd) continue;

    const rawSlice = logText.slice(segStart, segEnd);
    const escapedSlice = escapeHtml(rawSlice);

    const coveringUser = userSpans.find((u) => segStart >= u.start && segEnd <= u.end);
    const coveringTarget = targetSpans.find((t) => segStart >= t.start && segEnd <= t.end);

    if (coveringUser) {
      const isExactExpected =
        expectedMatches.includes(coveringUser.text) &&
        Boolean(
          coveringTarget &&
            coveringUser.start === coveringTarget.start &&
            coveringUser.end === coveringTarget.end
        );

      const isPartialOfTarget =
        Boolean(coveringTarget) &&
        coveringUser.start >= coveringTarget!.start &&
        coveringUser.end <= coveringTarget!.end &&
        !isExactExpected;

      if (isExactExpected) {
        html += `<mark class="bg-yellow-300 text-black font-bold px-0.5 rounded-xs shadow-xs">${escapedSlice}</mark>`;
      } else if (isPartialOfTarget) {
        html += `<mark class="bg-amber-200 text-black font-semibold border-b-2 border-amber-600 px-0.5 rounded-xs" title="${escapeHtml(tooltips.partialMatch)}">${escapedSlice}</mark>`;
      } else {
        html += `<mark class="bg-red-500 text-white font-bold px-0.5 rounded-xs animate-pulse" title="${escapeHtml(tooltips.falseLead)}">${escapedSlice}</mark>`;
      }
    } else if (showTargetHints && coveringTarget) {
      html += `<mark class="bg-sky-400/15 text-slate-900 border-b border-dashed border-sky-600/75 px-0.5 rounded-xs" title="${escapeHtml(tooltips.targetClue)}">${escapedSlice}</mark>`;
    } else {
      html += escapedSlice;
    }
  }

  return html;
}

export function evaluateRegex(
  inputPattern: string,
  caseData: CaseData,
  showTargetHints = true,
  tooltips: HighlightTooltips = DEFAULT_TOOLTIPS
): RegexEvaluationResult {
  const expectedCount = caseData.expectedMatches.length;
  const targetSpans = findTargetSpans(caseData.logText, caseData.expectedMatches);

  if (!inputPattern.trim()) {
    return {
      isValidRegex: true,
      errorMessage: null,
      matchedTexts: [],
      matchCount: 0,
      expectedCount,
      hasFalseLeads: false,
      isSolved: false,
      formattedHtml: renderHighlightedDocument(
        caseData.logText,
        targetSpans,
        [],
        caseData.expectedMatches,
        showTargetHints,
        tooltips
      )
    };
  }

  if (inputPattern.length > 160 || /\([^)]*[+*][^)]*\)[+*?]/.test(inputPattern)) {
    return {
      isValidRegex: false,
      errorMessage:
        inputPattern.length > 160
          ? 'Pattern terlalu panjang (maksimal 160 karakter).'
          : 'Nested quantifier terdeteksi (berisiko ReDoS / hang).',
      matchedTexts: [],
      matchCount: 0,
      expectedCount,
      hasFalseLeads: false,
      isSolved: false,
      formattedHtml: renderHighlightedDocument(
        caseData.logText,
        targetSpans,
        [],
        caseData.expectedMatches,
        showTargetHints
      )
    };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(inputPattern, 'g');
  } catch (err) {
    return {
      isValidRegex: false,
      errorMessage: err instanceof Error ? err.message : 'Invalid regular expression syntax',
      matchedTexts: [],
      matchCount: 0,
      expectedCount,
      hasFalseLeads: false,
      isSolved: false,
      formattedHtml: renderHighlightedDocument(
        caseData.logText,
        targetSpans,
        [],
        caseData.expectedMatches,
        showTargetHints,
        tooltips
      )
    };
  }

  const matchedTexts: string[] = [];
  const userSpans: TextSpan[] = [];

  for (const match of caseData.logText.matchAll(regex)) {
    const matchText = match[0];
    const start = match.index ?? 0;

    if (matchText.length === 0) {
      continue;
    }

    matchedTexts.push(matchText);
    userSpans.push({
      start,
      end: start + matchText.length,
      text: matchText
    });

    if (matchedTexts.length >= 500) {
      break;
    }
  }

  const formattedHtml = renderHighlightedDocument(
    caseData.logText,
    targetSpans,
    userSpans,
    caseData.expectedMatches,
    showTargetHints,
    tooltips
  );

  const hasFalseLeads = matchedTexts.some((item) => !caseData.expectedMatches.includes(item));
  const isSolved = !hasFalseLeads && areExactMatches(matchedTexts, caseData.expectedMatches);

  return {
    isValidRegex: true,
    errorMessage: null,
    matchedTexts,
    matchCount: matchedTexts.length,
    expectedCount,
    hasFalseLeads,
    isSolved,
    formattedHtml
  };
}

export function calculateArcadeScore(
  timeInSeconds: number,
  hintsUsed: number,
  basePoints = 1000
): number {
  const safeSeconds = Math.max(0, Math.floor(timeInSeconds));
  const safeHints = Math.max(0, Math.floor(hintsUsed));
  const rawScore = basePoints - safeSeconds * 2 - safeHints * 150;
  return Math.max(100, rawScore);
}

// --------------------------------------------------------------------------------
// [PERSIAPAN BACKEND EXPRESS.JS - JANGAN DIHAPUS, HANYA DI-UNCOMMENT NANTI]
// --------------------------------------------------------------------------------
//
export async function submitScoreToBackend(payload: {
  playerName: string;
  appId: string;
  caseId: number;
  score?: number;
  timeInSeconds: number;
  hintsUsed: number;
}) {
  try {
    const finalScore =
      typeof payload.score === 'number'
        ? payload.score
        : calculateArcadeScore(payload.timeInSeconds, payload.hintsUsed);

    const res = await fetch('/api/scores/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        score: finalScore,
        metrics: {
          hintsUsed: payload.hintsUsed
        }
      })
    });
    if (!res.ok) throw new Error('Gagal mengirim skor');
    const data = await res.json();
    console.log('Score submitted successfully:', data);
  } catch (error) {
    console.error('Score submission error:', error);
  }
}

export type RegexMenuAction =
  | 'go-archive'
  | 'clear-input'
  | 'reset-case'
  | 'toggle-cheatsheet'
  | 'toggle-target-radar'
  | 'open-handbook';

type MenuActionHandler = (action: RegexMenuAction) => void;

const menuHandlers = new Map<string, MenuActionHandler>();

export function registerRegexMenuHandler(windowId: string, handler: MenuActionHandler): () => void {
  menuHandlers.set(windowId, handler);
  return () => {
    menuHandlers.delete(windowId);
  };
}

export function dispatchRegexMenuAction(windowId: string, action: RegexMenuAction): void {
  menuHandlers.get(windowId)?.(action);
}

export function createDefaultCallSign(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const num = (buf[0] % 9000) + 1000; // 1000 - 9999
    return `GUEST-${num}`;
  }
  const fallbackNum = Math.floor(1000 + Math.random() * 9000);
  return `GUEST-${fallbackNum}`;
}

export function createInitialRegexStats(): RegexDetectiveStats {
  return {
    callSign: createDefaultCallSign(),
    totalScore: 0,
    solvedCaseIds: [],
    bestScoresByCase: {}
  };
}