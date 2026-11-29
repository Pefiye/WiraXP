export type CaseDifficulty = 'Tutorial' | 'Easy' | 'Medium' | 'Hard' | 'BOSS';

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
  /** Pola regex acuan utama; untuk kasus #05 bisa menerima beberapa pola valid */
  targetRegexPattern: string;
  /** Daftar kecocokan valid yang harus ditemukan (dan tidak boleh ada kecocokan liar/false lead) */
  expectedMatches: string[];
  /** Pola alternatif valid (berguna untuk kasus multi-pola seperti BOSS #05) */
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
  callSign: 'WILDAN',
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
    briefing: 'Temukan seluruh serial code paket telur asli ("EGG-" diikuti tepat 4 digit angka) dan abaikan kode jebakan.',
    clueHintText: 'Dimulai "EGG-" lalu diikuti tepat 4 digit angka.',
    logText: [
      '[2026-11-24 23:14:02] Intercepted shipment log:',
      'Decoy cargo EGG-99 was rejected at gate.',
      'Genuine shell recovered: EGG-9021 at warehouse sector 7.',
      'Fake label EGG-B01 flagged as invalid.',
      'Backup item confirmed: EGG-7741 on dispatch truck.'
    ].join('\n'),
    targetRegexPattern: 'EGG-\\d{4}',
    expectedMatches: ['EGG-9021', 'EGG-7741'],
    hints: [
      'Gunakan \\d untuk mewakili satu digit angka (0-9).',
      'Gunakan {4} setelah \\d agar hanya mengambil 4 digit: EGG-\\d{4}.'
    ],
    basePoints: 1000
  },
  {
    id: 2,
    codeName: 'CASE #02',
    fileName: 'Case_02_Suspect_Email_Intercept.evd',
    title: 'Menyaring Email Pelaku',
    difficulty: 'Easy',
    stars: 2,
    briefing: 'Saring seluruh alamat email internal yang menggunakan domain @horizon.ac.id dari log komunikasi.',
    clueHintText: 'Username karakter kata lalu @horizon.ac.id (ingat escape titik \\.).',
    logText: [
      'Mail relay dump:',
      'From: alex.sender@gmail.com -> ignored',
      'From: suspect_x@horizon.ac.id -> suspicious',
      'From: admin@yahoo.com -> ignored',
      'From: intruder01@horizon.ac.id -> suspicious'
    ].join('\n'),
    targetRegexPattern: '[\\w.]+@horizon\\.ac\\.id',
    expectedMatches: ['suspect_x@horizon.ac.id', 'intruder01@horizon.ac.id'],
    hints: [
      'Tanda titik (.) di regex berarti karakter apa saja; gunakan \\. untuk titik asli.',
      'Gabungkan [\\w.]+ dengan @horizon\\.ac\\.id.'
    ],
    basePoints: 1000
  },
  {
    id: 3,
    codeName: 'CASE #03',
    fileName: 'Case_03_Hacker_IP_Trace.evd',
    title: 'Menemukan IP Address Penyerang',
    difficulty: 'Medium',
    stars: 3,
    briefing: 'Identifikasi seluruh alamat IPv4 (4 kelompok 1-3 digit dipisahkan titik) pada log firewall server.',
    clueHintText: 'Empat blok \\d{1,3} yang dipisahkan oleh \\.',
    logText: [
      'Firewall alert stream:',
      'Blocked probe from 192.168.1.105 on port 445.',
      'Healthcheck ping 10.0.0.8 latency 4ms.',
      'Invalid signature 999.abc.1.2 ignored.'
    ].join('\n'),
    targetRegexPattern: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}',
    expectedMatches: ['192.168.1.105', '10.0.0.8'],
    hints: [
      'Gunakan {1,3} untuk mencocokkan 1 sampai 3 digit angka.',
      'Pola satu oktet diikuti titik adalah \\d{1,3}\\., ulangi 3 kali lalu tutup \\d{1,3}.'
    ],
    basePoints: 1000
  },
  {
    id: 4,
    codeName: 'CASE #04',
    fileName: 'Case_04_Malicious_Token_Payload.evd',
    title: 'Payload Token Berbahaya',
    difficulty: 'Hard',
    stars: 4,
    briefing: 'Temukan token akses valid yang diawali "#TOKEN_", diikuti tepat 8 karakter huruf kapital/angka, dan diakhiri "!".',
    clueHintText: 'Awali #TOKEN_, lalu [A-Z0-9]{8}, lalu akhiri dengan !.',
    logText: [
      'Auth gateway trace:',
      'Rejected #TOKEN_AB12! (too short)',
      'Captured #TOKEN_X9K2M7P4! in session #401.',
      'Captured #TOKEN_Z1Q8W3E5! in session #409.',
      'Noise #TOKEN_invalid123! dropped.'
    ].join('\n'),
    targetRegexPattern: '#TOKEN_[A-Z0-9]{8}!',
    expectedMatches: ['#TOKEN_X9K2M7P4!', '#TOKEN_Z1Q8W3E5!'],
    hints: [
      'Karakter kapital dan angka dapat ditulis sebagai [A-Z0-9].',
      'Gunakan quantifier {8} tepat setelah [A-Z0-9] dan tutup dengan !.'
    ],
    basePoints: 1000
  },
  {
    id: 5,
    codeName: 'CASE #05 [BOSS]',
    fileName: 'Case_05_CRACK_THE_EGG_VAULT.evd',
    title: 'Crack The Master Egg Vault',
    difficulty: 'BOSS',
    stars: 5,
    briefing: 'Buka brankas utama! Tangkap kode kunci rahasia berformat VAULT- diikuti 3 huruf kapital, tanda hubung, dan 4 digit angka.',
    clueHintText: 'Format kunci: VAULT- lalu [A-Z]{3}- lalu \\d{4}.',
    logText: [
      'MASTER VAULT DIAGNOSTIC LOG:',
      'Attempt 01: VAULT-ABC-12 (invalid suffix)',
      'Key Fragment A: VAULT-EGG-2026 [VERIFIED]',
      'Attempt 02: vault-egg-2026 (lowercase rejected)',
      'Key Fragment B: VAULT-CRK-1201 [VERIFIED]'
    ].join('\n'),
    targetRegexPattern: 'VAULT-[A-Z]{3}-\\d{4}',
    acceptedPatterns: ['VAULT-[A-Z]{3}-\\d{4}', 'VAULT-[A-Z]{3}-[0-9]{4}'],
    expectedMatches: ['VAULT-EGG-2026', 'VAULT-CRK-1201'],
    hints: [
      'Pisahkan bagian kunci dengan tanda hubung -: VAULT-[A-Z]{3}-\\d{4}.',
      'Pastikan tidak memakai flag case-insensitive agar huruf kecil tidak ikut terambil.'
    ],
    basePoints: 1500
  }
];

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

export function evaluateRegex(inputPattern: string, caseData: CaseData): RegexEvaluationResult {
  const expectedCount = caseData.expectedMatches.length;

  if (!inputPattern.trim()) {
    return {
      isValidRegex: true,
      errorMessage: null,
      matchedTexts: [],
      matchCount: 0,
      expectedCount,
      hasFalseLeads: false,
      isSolved: false,
      formattedHtml: escapeHtml(caseData.logText)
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
      formattedHtml: escapeHtml(caseData.logText)
    };
  }

  const matchedTexts: string[] = [];
  let formattedHtml = '';
  let lastIndex = 0;

  for (const match of caseData.logText.matchAll(regex)) {
    const matchText = match[0];
    const start = match.index ?? 0;

    // Hindari infinite loop pada pola zero-length seperti .* atau \d*
    if (matchText.length === 0) {
      continue;
    }

    matchedTexts.push(matchText);
    formattedHtml += escapeHtml(caseData.logText.slice(lastIndex, start));
    formattedHtml += `<mark class="bg-yellow-300 text-black font-bold px-0.5 rounded-xs">${escapeHtml(matchText)}</mark>`;
    lastIndex = start + matchText.length;
  }

  formattedHtml += escapeHtml(caseData.logText.slice(lastIndex));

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

export type RegexMenuAction =
  | 'go-archive'
  | 'clear-input'
  | 'reset-case'
  | 'toggle-cheatsheet'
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