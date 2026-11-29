export type Bit = 0 | 1;

export type ComponentType =
	| 'SWITCH'
	| 'CLOCK'
	| 'AND'
	| 'OR'
	| 'NOT'
	| 'XOR'
	| 'NAND'
	| 'NOR'
	| 'XNOR'
	| 'BULB'
	| 'VAULT'
	| 'DISPLAY_4BIT';

export type GateType = Extract<
	ComponentType,
	'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND' | 'NOR' | 'XNOR'
>;

export interface CircuitNode {
	id: string;
	type: ComponentType;
	label: string;
	subLabel?: string;
	x: number;
	y: number;
	inputCount: number;
	outputCount: number;
	state: Bit;
	locked?: boolean;
	role?: 'primary-input' | 'decoy-input' | 'target-bulb' | 'target-vault';
}

export interface WireConnection {
	id: string;
	fromNodeId: string;
	fromPinIndex: number;
	toNodeId: string;
	toPinIndex: number;
}

export interface Display4BitReadout {
	binary: string;
	decimal: number;
	hex: string;
}

export interface CircuitEvaluationResult {
	nodeOutputs: Record<string, Bit>;
	nodeInputs: Record<string, Bit[]>;
	wireSignals: Record<string, Bit>;
	highWireCount: number;
	lowWireCount: number;
	activeNets: number;
	displayValues: Record<string, Display4BitReadout>;
}

export interface TruthTableRow {
	inputs: Record<string, Bit>;
	expectedOutput: Bit;
}

export interface TruthTableRowStatus {
	rowIndex: number;
	inputs: Record<string, Bit>;
	expectedOutput: Bit;
	actualOutput: Bit;
	passed: boolean;
	isCurrentLiveRow: boolean;
}

export interface ExperimentDefinition {
	id: number;
	codeName: string;
	fileName: string;
	title: string;
	subtitle: string;
	difficulty: 'Tutorial' | 'Easy' | 'Medium' | 'Challenge' | 'BOSS';
	stars: number;
	primaryGate: GateType;
	requiredGates: GateType[];
	forbiddenGates?: GateType[];
	objective: string;
	targetSummary: string;
	hint: string;
	basePoints: number;
	parWires: number;
	inputOrder: string[];
	inputLabels: Record<string, string>;
	truthTable: TruthTableRow[];
	initialNodes: CircuitNode[];
	initialWires: WireConnection[];
}

export interface ExperimentValidationResult {
	isSolved: boolean;
	hasRequiredGatesInPath: boolean;
	allTruthTablePassed: boolean;
	isLiveOutputHigh: boolean;
	bulbLit: boolean;
	vaultUnlocked: boolean;
	truthTableStatuses: TruthTableRowStatus[];
	feedbackMessage: string;
}

export interface ArcadeScoreEntry {
	id: string;
	callSign: string;
	experimentId: number;
	score: number;
	elapsedSeconds: number;
	wireCount: number;
	timestamp: number;
}

export interface LogicLabStats {
	callSign: string;
	solvedExperiments: number[];
	bestScores: Record<number, number>;
	arcadeHistory: ArcadeScoreEntry[];
}

export const DEFAULT_LOGIC_LAB_STATS: LogicLabStats = {
	callSign: 'GUEST-1024',
	solvedExperiments: [],
	bestScores: {},
	arcadeHistory: []
};

export const SMART_TIPS: string[] = [
	'Tip 1/9 (AND Gate): Output menyala (1) HANYA jika SEMUA input bernilai 1.',
	'Tip 2/9 (OR Gate): Output menyala (1) jika SALAH SATU atau kedua input bernilai 1.',
	'Tip 3/9 (NOT Gate): Pembalik sinyal! Mengubah 1 menjadi 0, dan 0 menjadi 1.',
	'Tip 4/9 (XOR Gate): Output menyala (1) HANYA jika kedua input BERBEDA (1 dan 0).',
	'Tip 5/9 (Shortcut Duplikat): Klik gerbang di papan lalu tekan Ctrl+D untuk duplikat cepat!',
	'Tip 6/9 (Copy, Cut & Paste): Gunakan Ctrl+C, Ctrl+X, dan Ctrl+V untuk menyalin/memindah gerbang.',
	'Tip 7/9 (Hapus Komponen): Pilih gerbang lalu tekan tombol Delete atau Backspace untuk menghapus.',
	'Tip 8/9 (Zoom & Geser Kanvas): Gunakan Ctrl + Scroll Wheel untuk Zoom, dan tarik area kosong untuk geser papan.',
	'Tip 9/9 (Putus Kabel & Empty Board): Klik kabel mana saja untuk memutusnya. Mulai Level 6, tarik gerbang dari Toolbox kiri!'
];

export const GATE_HANDBOOK: Array<{
	type: ComponentType;
	name: string;
	icCode: string;
	summary: string;
	formula: string;
	rows: Array<{ a: string; b?: string; out: Bit }>;
}> = [
	{
		type: 'AND',
		name: 'AND Gate',
		icCode: '74HC08',
		summary: 'Menghasilkan 1 hanya apabila kedua input bernilai 1.',
		formula: 'OUT = A · B',
		rows: [
			{ a: '0', b: '0', out: 0 },
			{ a: '0', b: '1', out: 0 },
			{ a: '1', b: '0', out: 0 },
			{ a: '1', b: '1', out: 1 }
		]
	},
	{
		type: 'OR',
		name: 'OR Gate',
		icCode: '74HC32',
		summary: 'Menghasilkan 1 apabila minimal salah satu input bernilai 1.',
		formula: 'OUT = A + B',
		rows: [
			{ a: '0', b: '0', out: 0 },
			{ a: '0', b: '1', out: 1 },
			{ a: '1', b: '0', out: 1 },
			{ a: '1', b: '1', out: 1 }
		]
	},
	{
		type: 'NOT',
		name: 'NOT Gate (Inverter)',
		icCode: '74HC04',
		summary: 'Membalik nilai sinyal biner dari 0 ke 1 atau sebaliknya.',
		formula: 'OUT = ¬A',
		rows: [
			{ a: '0', out: 1 },
			{ a: '1', out: 0 }
		]
	},
	{
		type: 'XOR',
		name: 'XOR Gate (Exclusive OR)',
		icCode: '74HC86',
		summary: 'Menghasilkan 1 hanya jika kedua input memiliki nilai yang berbeda.',
		formula: 'OUT = A ⊕ B',
		rows: [
			{ a: '0', b: '0', out: 0 },
			{ a: '0', b: '1', out: 1 },
			{ a: '1', b: '0', out: 1 },
			{ a: '1', b: '1', out: 0 }
		]
	},
	{
		type: 'NAND',
		name: 'NAND Gate',
		icCode: '74HC00',
		summary: 'Kebalikan dari AND: hanya menghasilkan 0 saat kedua input 1.',
		formula: 'OUT = ¬(A · B)',
		rows: [
			{ a: '0', b: '0', out: 1 },
			{ a: '0', b: '1', out: 1 },
			{ a: '1', b: '0', out: 1 },
			{ a: '1', b: '1', out: 0 }
		]
	},
	{
		type: 'NOR',
		name: 'NOR Gate',
		icCode: '74HC02',
		summary: 'Kebalikan dari OR: menghasilkan 1 hanya saat kedua input 0.',
		formula: 'OUT = ¬(A + B)',
		rows: [
			{ a: '0', b: '0', out: 1 },
			{ a: '0', b: '1', out: 0 },
			{ a: '1', b: '0', out: 0 },
			{ a: '1', b: '1', out: 0 }
		]
	},
	{
		type: 'XNOR',
		name: 'XNOR Gate',
		icCode: '74HC266',
		summary: 'Menghasilkan 1 apabila kedua input bernilai SAMA (0-0 atau 1-1).',
		formula: 'OUT = ¬(A ⊕ B)',
		rows: [
			{ a: '0', b: '0', out: 1 },
			{ a: '0', b: '1', out: 0 },
			{ a: '1', b: '0', out: 0 },
			{ a: '1', b: '1', out: 1 }
		]
	}
];

export function computeComponentOutput(
	type: ComponentType,
	inputs: Bit[],
	ownState: Bit = 0
): Bit {
	const a: Bit = inputs[0] ?? 0;
	const b: Bit = inputs[1] ?? 0;

	switch (type) {
		case 'SWITCH':
		case 'CLOCK':
			return ownState;
		case 'AND':
			return a === 1 && b === 1 ? 1 : 0;
		case 'OR':
			return a === 1 || b === 1 ? 1 : 0;
		case 'NOT':
			return a === 1 ? 0 : 1;
		case 'XOR':
			return a !== b ? 1 : 0;
		case 'NAND':
			return a === 1 && b === 1 ? 0 : 1;
		case 'NOR':
			return a === 1 || b === 1 ? 0 : 1;
		case 'XNOR':
			return a === b ? 1 : 0;
		case 'BULB':
		case 'VAULT':
			return a;
		case 'DISPLAY_4BIT':
			return (inputs[0] ?? 0) === 1 ||
				(inputs[1] ?? 0) === 1 ||
				(inputs[2] ?? 0) === 1 ||
				(inputs[3] ?? 0) === 1
				? 1
				: 0;
	}
}

export function createCircuitNode(
	type: ComponentType,
	x: number,
	y: number,
	index = 1,
	customLabel?: string
): CircuitNode {
	const id = `${type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

	const specs: Record<
		ComponentType,
		{ label: string; subLabel?: string; inputCount: number; outputCount: number; state: Bit }
	> = {
		SWITCH: { label: `Switch ${index}`, subLabel: 'INPUT', inputCount: 0, outputCount: 1, state: 0 },
		CLOCK: {
			label: `Clock ${index}`,
			subLabel: '1 Hz PULSE',
			inputCount: 0,
			outputCount: 1,
			state: 1
		},
		AND: { label: 'AND', subLabel: `74HC08 / U${index}`, inputCount: 2, outputCount: 1, state: 0 },
		OR: { label: 'OR', subLabel: `74HC32 / U${index}`, inputCount: 2, outputCount: 1, state: 0 },
		NOT: { label: 'NOT', subLabel: `74HC04 / U${index}`, inputCount: 1, outputCount: 1, state: 0 },
		XOR: { label: 'XOR', subLabel: `74HC86 / U${index}`, inputCount: 2, outputCount: 1, state: 0 },
		NAND: {
			label: 'NAND',
			subLabel: `74HC00 / U${index}`,
			inputCount: 2,
			outputCount: 1,
			state: 0
		},
		NOR: { label: 'NOR', subLabel: `74HC02 / U${index}`, inputCount: 2, outputCount: 1, state: 0 },
		XNOR: {
			label: 'XNOR',
			subLabel: `74HC266 / U${index}`,
			inputCount: 2,
			outputCount: 1,
			state: 0
		},
		BULB: {
			label: `Bulb ${index}`,
			subLabel: 'INDICATOR',
			inputCount: 1,
			outputCount: 0,
			state: 0
		},
		VAULT: {
			label: 'Secret Vault Lock',
			subLabel: 'LED + EGG LOCK',
			inputCount: 1,
			outputCount: 0,
			state: 0
		},
		DISPLAY_4BIT: {
			label: '4-Bit Display',
			subLabel: 'D3..D0 HEX',
			inputCount: 4,
			outputCount: 0,
			state: 0
		}
	};

	const spec = specs[type];
	return {
		id,
		type,
		label: customLabel ?? spec.label,
		subLabel: spec.subLabel,
		x: Math.round(x / 16) * 16,
		y: Math.round(y / 16) * 16,
		inputCount: spec.inputCount,
		outputCount: spec.outputCount,
		state: spec.state
	};
}

export function evaluateCircuit(
	nodes: CircuitNode[],
	connections: WireConnection[]
): CircuitEvaluationResult {
	const nodeMap = new Map<string, CircuitNode>();
	for (const node of nodes) {
		nodeMap.set(node.id, node);
	}

	const nodeOutputs: Record<string, Bit> = {};
	const nodeInputs: Record<string, Bit[]> = {};

	for (const node of nodes) {
		nodeInputs[node.id] = Array.from({ length: node.inputCount }, () => 0 as Bit);
		nodeOutputs[node.id] =
			node.type === 'SWITCH' || node.type === 'CLOCK' ? node.state : (0 as Bit);
	}

	const MAX_PASSES = 16;
	for (let pass = 0; pass < MAX_PASSES; pass++) {
		let changed = false;

		for (const node of nodes) {
			for (let i = 0; i < node.inputCount; i++) {
				nodeInputs[node.id][i] = 0;
			}
		}

		for (const wire of connections) {
			const sourceNode = nodeMap.get(wire.fromNodeId);
			const targetNode = nodeMap.get(wire.toNodeId);
			if (!sourceNode || !targetNode) continue;
			if (wire.toPinIndex < 0 || wire.toPinIndex >= targetNode.inputCount) continue;

			const sig = nodeOutputs[sourceNode.id] ?? 0;
			if (sig === 1) {
				nodeInputs[targetNode.id][wire.toPinIndex] = 1;
			}
		}

		for (const node of nodes) {
			const nextOut = computeComponentOutput(node.type, nodeInputs[node.id], node.state);
			if (nextOut !== nodeOutputs[node.id]) {
				nodeOutputs[node.id] = nextOut;
				changed = true;
			}
		}

		if (!changed) break;
	}

	const wireSignals: Record<string, Bit> = {};
	let highWireCount = 0;
	let lowWireCount = 0;
	const activeSourceNodes = new Set<string>();

	for (const wire of connections) {
		const sig: Bit = nodeOutputs[wire.fromNodeId] ?? 0;
		wireSignals[wire.id] = sig;
		if (sig === 1) {
			highWireCount++;
			activeSourceNodes.add(wire.fromNodeId);
		} else {
			lowWireCount++;
		}
	}

	const displayValues: Record<string, Display4BitReadout> = {};
	for (const node of nodes) {
		if (node.type === 'DISPLAY_4BIT') {
			const pins = nodeInputs[node.id] ?? [0, 0, 0, 0];
			const d3 = pins[0] ?? 0;
			const d2 = pins[1] ?? 0;
			const d1 = pins[2] ?? 0;
			const d0 = pins[3] ?? 0;
			const decimal = d3 * 8 + d2 * 4 + d1 * 2 + d0;
			displayValues[node.id] = {
				binary: `${d3}${d2}${d1}${d0}`,
				decimal,
				hex: decimal.toString(16).toUpperCase()
			};
		}
	}

	return {
		nodeOutputs,
		nodeInputs,
		wireSignals,
		highWireCount,
		lowWireCount,
		activeNets: activeSourceNodes.size,
		displayValues
	};
}

function collectUpstreamGates(
	targetNodeIds: string[],
	nodes: CircuitNode[],
	connections: WireConnection[]
): Set<GateType> {
	const nodeMap = new Map(nodes.map((n) => [n.id, n]));
	const visited = new Set<string>();
	const foundGates = new Set<GateType>();
	const queue = [...targetNodeIds];

	const gateTypes = new Set<ComponentType>(['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR', 'XNOR']);

	while (queue.length > 0) {
		const currentId = queue.shift()!;
		if (visited.has(currentId)) continue;
		visited.add(currentId);

		const node = nodeMap.get(currentId);
		if (node && gateTypes.has(node.type)) {
			foundGates.add(node.type as GateType);
		}

		for (const wire of connections) {
			if (wire.toNodeId === currentId && !visited.has(wire.fromNodeId)) {
				queue.push(wire.fromNodeId);
			}
		}
	}

	return foundGates;
}

export function validateExperiment(
	nodes: CircuitNode[],
	connections: WireConnection[],
	experiment: ExperimentDefinition
): ExperimentValidationResult {
	const vaultNode =
		nodes.find((n) => n.role === 'target-vault') ?? nodes.find((n) => n.type === 'VAULT');

	const liveEval = evaluateCircuit(nodes, connections);
	const vaultOut: Bit = vaultNode ? (liveEval.nodeOutputs[vaultNode.id] ?? 0) : 0;

	const targetIds = vaultNode ? [vaultNode.id] : [];
	const upstreamGates = collectUpstreamGates(targetIds, nodes, connections);

	const hasForbiddenGate = (experiment.forbiddenGates ?? []).some((fg) => upstreamGates.has(fg));
	const hasRequiredGatesInPath =
		!hasForbiddenGate &&
		experiment.requiredGates.every((reqGate) => upstreamGates.has(reqGate));

	const truthTableStatuses: TruthTableRowStatus[] = experiment.truthTable.map((row, rowIndex) => {
		const simulatedNodes = nodes.map((node) => {
			if (Object.prototype.hasOwnProperty.call(row.inputs, node.id)) {
				return { ...node, state: row.inputs[node.id] };
			}
			return node;
		});

		const simEval = evaluateCircuit(simulatedNodes, connections);
		const actualOutput: Bit = vaultNode ? (simEval.nodeOutputs[vaultNode.id] ?? 0) : 0;

		const isCurrentLiveRow = Object.entries(row.inputs).every(([switchId, bitVal]) => {
			const liveNode = nodes.find((n) => n.id === switchId);
			return liveNode ? liveNode.state === bitVal : false;
		});

		return {
			rowIndex,
			inputs: row.inputs,
			expectedOutput: row.expectedOutput,
			actualOutput,
			passed: actualOutput === row.expectedOutput,
			isCurrentLiveRow
		};
	});

	const allTruthTablePassed = truthTableStatuses.every((r) => r.passed);
	const isLiveOutputHigh = vaultOut === 1;
	const isSolved = hasRequiredGatesInPath && allTruthTablePassed && isLiveOutputHigh;

	let feedbackMessage = 'Tarik gerbang logika dari Toolbox dan hubungkan ke Secret Vault Lock.';
	if (hasForbiddenGate) {
		feedbackMessage = `Aturan misi melarang penggunaan gerbang ${experiment.forbiddenGates?.join(', ')}!`;
	} else if (!hasRequiredGatesInPath) {
		feedbackMessage = `Pastikan gerbang ${experiment.requiredGates.join(' + ')} terhubung ke Secret Vault Lock!`;
	} else if (!allTruthTablePassed) {
		feedbackMessage = 'Logika tabel kebenaran belum sesuai. Periksa kembali susunan gerbang & kabel!';
	} else if (!isLiveOutputHigh) {
		feedbackMessage = 'Rangkaian sudah benar! Atur posisi sakelar agar output bernilai 1 untuk membuka brankas.';
	} else {
		feedbackMessage = 'CIRCUIT VERIFIED! Output HIGH (1) tercapai & Brankas Telur terbuka!';
	}

	return {
		isSolved,
		hasRequiredGatesInPath,
		allTruthTablePassed,
		isLiveOutputHigh,
		bulbLit: vaultOut === 1,
		vaultUnlocked: vaultOut === 1,
		truthTableStatuses,
		feedbackMessage
	};
}

export function calculateArcadeScore(
	basePoints: number,
	elapsedSeconds: number,
	wireCount: number,
	parWires: number
): {
	basePoints: number;
	wireBonus: number;
	timeBonus: number;
	totalScore: number;
} {
	const extraWires = Math.max(0, wireCount - parWires);
	const wireBonus = Math.max(0, 1500 - extraWires * 300);
	const timeBonus = Math.max(100, 1000 - Math.max(0, elapsedSeconds - 15) * 10);
	const totalScore = basePoints + wireBonus + timeBonus;

	return {
		basePoints,
		wireBonus,
		timeBonus,
		totalScore
	};
}

export interface SubmitLogicScorePayload {
	playerName: string;
	appId: 'logic-lab';
	experimentId: number;
	elapsedSeconds: number;
	wireCount: number;
	clientCalculatedScore: number;
}

export async function submitScoreToBackend(payload: SubmitLogicScorePayload): Promise<void> {
	// Contoh integrasi ke Express.js API (Arcade Mode: Insert baris baru, tidak menimpa):
	// await fetch('http://localhost:3000/api/scores/submit', {
	// 	method: 'POST',
	// 	headers: { 'Content-Type': 'application/json' },
	// 	body: JSON.stringify(payload)
	// });
	void payload;
}

/**
 * Helper internal untuk membangkitkan seluruh kombinasi Truth Table N-input secara otomatis dan bebas salah ketik.
 */
function buildTruthTable(
	switchIds: string[],
	predicate: (bits: Record<string, Bit>) => boolean
): TruthTableRow[] {
	const totalRows = 1 << switchIds.length;
	const rows: TruthTableRow[] = [];

	for (let mask = 0; mask < totalRows; mask++) {
		const inputs: Record<string, Bit> = {};
		switchIds.forEach((id, idx) => {
			const shift = switchIds.length - 1 - idx;
			inputs[id] = ((mask >> shift) & 1) as Bit;
		});
		rows.push({
			inputs,
			expectedOutput: predicate(inputs) ? 1 : 0
		});
	}

	return rows;
}

function makeSwitch(id: string, label: string, subLabel: string, y: number, state: Bit = 0): CircuitNode {
	return {
		id,
		type: 'SWITCH',
		label,
		subLabel,
		x: 48,
		y,
		inputCount: 0,
		outputCount: 1,
		state,
		locked: true,
		role: 'primary-input'
	};
}

function makeVault(label = 'Secret Vault Lock', subLabel = 'LED + EGG SECURITY', y = 144, x = 512): CircuitNode {
	return {
		id: 'out-vault',
		type: 'VAULT',
		label,
		subLabel,
		x,
		y,
		inputCount: 1,
		outputCount: 0,
		state: 0,
		locked: true,
		role: 'target-vault'
	};
}

export const EXPERIMENTS: ExperimentDefinition[] = [
	// ================= LEVEL 1 - 5: GUIDED TUTORIALS =================
	{
		id: 1,
		codeName: 'EXPERIMENT 01',
		fileName: 'Exp_01_First_Spark_AND.ckt',
		title: 'First Spark (AND Gate)',
		subtitle: 'AND GATE / TUTORIAL',
		difficulty: 'Tutorial',
		stars: 1,
		primaryGate: 'AND',
		requiredGates: ['AND'],
		objective:
			'Hubungkan Switch A dan Switch B ke gerbang AND, lalu tarik 1 kabel dari output AND ke Secret Vault Lock agar terbuka saat kedua sakelar ON (1).',
		targetSummary: 'A=1 AND B=1 → Vault 1',
		hint: 'Sambungkan Switch A & Switch B ke 2 pin input AND Gate, lalu sambungkan 1 pin output AND Gate langsung ke Secret Vault Lock. Pastikan kedua sakelar bernilai 1.',
		basePoints: 1000,
		parWires: 3,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => b['sw-a'] === 1 && b['sw-b'] === 1),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'POWER LINE A', 80, 1),
			makeSwitch('sw-b', 'Switch B', 'POWER LINE B', 224, 1),
			{
				id: 'gate-u1',
				type: 'AND',
				label: 'AND',
				subLabel: '74HC08 / U1',
				x: 272,
				y: 144,
				inputCount: 2,
				outputCount: 1,
				state: 0
			},
			makeVault()
		],
		initialWires: []
	},
	{
		id: 2,
		codeName: 'EXPERIMENT 02',
		fileName: 'Exp_02_Emergency_Route_OR.ckt',
		title: 'Emergency Route (OR Gate)',
		subtitle: 'OR GATE / TUTORIAL',
		difficulty: 'Easy',
		stars: 1,
		primaryGate: 'OR',
		requiredGates: ['OR'],
		objective:
			'Bangun jalur alarm darurat menggunakan gerbang OR agar Secret Vault terbuka jika SALAH SATU sensor (Switch A atau Switch B) aktif (1).',
		targetSummary: 'A=1 OR B=1 → Vault 1',
		hint: 'Sambungkan Switch A dan Switch B ke input OR Gate, lalu tarik 1 kabel dari output OR Gate ke Secret Vault Lock. Nyalakan minimal satu sakelar.',
		basePoints: 1100,
		parWires: 3,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => b['sw-a'] === 1 || b['sw-b'] === 1),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'NORTH SENSOR', 80, 1),
			makeSwitch('sw-b', 'Switch B', 'SOUTH SENSOR', 224, 0),
			{
				id: 'gate-u1',
				type: 'OR',
				label: 'OR',
				subLabel: '74HC32 / U1',
				x: 272,
				y: 144,
				inputCount: 2,
				outputCount: 1,
				state: 0
			},
			makeVault()
		],
		initialWires: []
	},
	{
		id: 3,
		codeName: 'EXPERIMENT 03',
		fileName: 'Exp_03_Signal_Inverter_NOT.ckt',
		title: 'The Signal Inverter (NOT Gate)',
		subtitle: 'NOT GATE / TUTORIAL',
		difficulty: 'Easy',
		stars: 2,
		primaryGate: 'NOT',
		requiredGates: ['NOT'],
		objective:
			'Balikkan sinyal sensor alarm (Switch B) menggunakan gerbang NOT sehingga brankas terbuka saat sensor trigger bernilai 0.',
		targetSummary: 'Trigger 0 → Vault 1',
		hint: 'Switch A adalah input pengecoh. Hubungkan Switch B ke input NOT Gate, lalu output NOT Gate ke Secret Vault Lock, dan pastikan Switch B bernilai 0.',
		basePoints: 1200,
		parWires: 2,
		inputOrder: ['sw-b'],
		inputLabels: { 'sw-b': 'IN' },
		truthTable: buildTruthTable(['sw-b'], (b) => b['sw-b'] === 0),
		initialNodes: [
			{
				id: 'sw-a',
				type: 'SWITCH',
				label: 'Switch A',
				subLabel: 'UNUSED TEST INPUT',
				x: 48,
				y: 64,
				inputCount: 0,
				outputCount: 1,
				state: 1,
				locked: true,
				role: 'decoy-input'
			},
			makeSwitch('sw-b', 'Switch B', 'ALARM SENSOR', 224, 0),
			{
				id: 'gate-u1',
				type: 'NOT',
				label: 'NOT',
				subLabel: '74HC04 / U1',
				x: 272,
				y: 152,
				inputCount: 1,
				outputCount: 1,
				state: 0
			},
			makeVault()
		],
		initialWires: []
	},
	{
		id: 4,
		codeName: 'EXPERIMENT 04',
		fileName: 'Exp_04_Dual_Security_XOR.ckt',
		title: 'Dual Security Key (XOR Gate)',
		subtitle: 'XOR GATE / TUTORIAL',
		difficulty: 'Easy',
		stars: 2,
		primaryGate: 'XOR',
		requiredGates: ['XOR'],
		objective:
			'Rangkai kunci keamanan eksklusif menggunakan gerbang XOR agar brankas terbuka HANYA jika Switch A dan Switch B memiliki status BERBEDA (1 dan 0).',
		targetSummary: 'A ≠ B → Vault 1',
		hint: 'Gunakan XOR Gate untuk membandingkan Switch A dan Switch B, lalu tarik outputnya ke Secret Vault Lock.',
		basePoints: 1300,
		parWires: 3,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => b['sw-a'] !== b['sw-b']),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'ALPHA KEYCARD', 80, 1),
			makeSwitch('sw-b', 'Switch B', 'BETA KEYCARD', 224, 0),
			{
				id: 'gate-u1',
				type: 'XOR',
				label: 'XOR',
				subLabel: '74HC86 / U1',
				x: 272,
				y: 144,
				inputCount: 2,
				outputCount: 1,
				state: 0
			},
			makeVault()
		],
		initialWires: []
	},
	{
		id: 5,
		codeName: 'EXPERIMENT 05',
		fileName: 'Exp_05_Combo_Lock_Primer.ckt',
		title: 'Combo Lock Primer (XOR + AND)',
		subtitle: 'MULTI-GATE COMBINATION',
		difficulty: 'Medium',
		stars: 2,
		primaryGate: 'AND',
		requiredGates: ['XOR', 'AND'],
		objective:
			'Gabungkan gerbang XOR dan AND: Switch A dan B harus BERBEDA (A ⊕ B), DAN Master Override Switch C harus aktif (1)!',
		targetSummary: '(A ⊕ B) AND C → Vault 1',
		hint: 'Hubungkan Switch A & B ke XOR Gate (U1). Lalu hubungkan output U1 dan Switch C ke AND Gate (U2), kemudian arahkan ke Secret Vault Lock!',
		basePoints: 1500,
		parWires: 5,
		inputOrder: ['sw-a', 'sw-b', 'sw-c'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c'],
			(b) => b['sw-a'] !== b['sw-b'] && b['sw-c'] === 1
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'CIPHER KEY A', 48, 1),
			makeSwitch('sw-b', 'Switch B', 'CIPHER KEY B', 160, 0),
			makeSwitch('sw-c', 'Switch C', 'MASTER OVERRIDE', 272, 1),
			{
				id: 'gate-u1',
				type: 'XOR',
				label: 'XOR',
				subLabel: '74HC86 / U1',
				x: 224,
				y: 96,
				inputCount: 2,
				outputCount: 1,
				state: 0
			},
			{
				id: 'gate-u2',
				type: 'AND',
				label: 'AND',
				subLabel: '74HC08 / U2',
				x: 368,
				y: 176,
				inputCount: 2,
				outputCount: 1,
				state: 0
			},
			makeVault()
		],
		initialWires: []
	},

	// ================= LEVEL 6 - 14: EMPTY CANVAS CHALLENGES =================
	{
		id: 6,
		codeName: 'EXPERIMENT 06',
		fileName: 'Exp_06_Universal_NAND.ckt',
		title: 'The NAND Gate (Empty Board)',
		subtitle: 'NAND GATE / EMPTY CANVAS',
		difficulty: 'Medium',
		stars: 3,
		primaryGate: 'NAND',
		requiredGates: ['NAND'],
		objective:
			'Kanvas kini kosong! Ambil gerbang NAND dari Toolbox di kiri dan rangkai agar brankas terkunci (0) HANYA jika Switch A dan B keduanya bernilai 1.',
		targetSummary: '¬(A AND B) → Vault 1',
		hint: 'Klik atau drag [NAND Gate] dari Component Toolbox di panel kiri, hubungkan Switch A & B ke input NAND, lalu output NAND ke Secret Vault Lock.',
		basePoints: 1600,
		parWires: 3,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => !(b['sw-a'] === 1 && b['sw-b'] === 1)),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'LINE A', 80, 0),
			makeSwitch('sw-b', 'Switch B', 'LINE B', 224, 0),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 7,
		codeName: 'EXPERIMENT 07',
		fileName: 'Exp_07_Silent_NOR.ckt',
		title: 'The NOR Gate (Zero-State Lock)',
		subtitle: 'NOR GATE / EMPTY CANVAS',
		difficulty: 'Medium',
		stars: 3,
		primaryGate: 'NOR',
		requiredGates: ['NOR'],
		objective:
			'Ambil gerbang NOR dari Toolbox dan rangkai agar brankas terbuka (1) HANYA ketika kedua sakelar (Switch A dan Switch B) dalam posisi OFF (0).',
		targetSummary: '¬(A OR B) → Vault 1',
		hint: 'Tarik [NOR Gate] ke papan sirkuit, hubungkan Switch A dan Switch B ke input NOR, dan pastikan kedua sakelar bernilai 0.',
		basePoints: 1650,
		parWires: 3,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => b['sw-a'] === 0 && b['sw-b'] === 0),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'SENSOR 1', 80, 0),
			makeSwitch('sw-b', 'Switch B', 'SENSOR 2', 224, 0),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 8,
		codeName: 'EXPERIMENT 08',
		fileName: 'Exp_08_Three_Way_Security.ckt',
		title: '3-Way Security Interlock',
		subtitle: 'CASCADED AND GATES',
		difficulty: 'Medium',
		stars: 3,
		primaryGate: 'AND',
		requiredGates: ['AND'],
		objective:
			'Brankas membutuhkan otorisasi 3 kunci sekaligus! Rangkai dua gerbang AND secara berantai agar brankas terbuka hanya jika Switch A, B, dan C semuanya ON (1).',
		targetSummary: 'A AND B AND C → Vault 1',
		hint: 'Ambil 2 buah [AND Gate]. Gabungkan Switch A & B ke AND pertama, lalu gabungkan output AND pertama dengan Switch C ke AND kedua.',
		basePoints: 1750,
		parWires: 5,
		inputOrder: ['sw-a', 'sw-b', 'sw-c'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c'],
			(b) => b['sw-a'] === 1 && b['sw-b'] === 1 && b['sw-c'] === 1
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'KEY ALPHA', 48, 1),
			makeSwitch('sw-b', 'Switch B', 'KEY BETA', 160, 1),
			makeSwitch('sw-c', 'Switch C', 'KEY GAMMA', 272, 1),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 9,
		codeName: 'EXPERIMENT 09',
		fileName: 'Exp_09_Equality_Key_XNOR.ckt',
		title: 'The Equality Key (XNOR Gate)',
		subtitle: 'XNOR GATE / EQUIVALENCE',
		difficulty: 'Medium',
		stars: 3,
		primaryGate: 'XNOR',
		requiredGates: ['XNOR'],
		objective:
			'Gunakan gerbang XNOR untuk mendeteksi kesamaan sinyal: brankas terbuka (1) apabila Switch A dan Switch B memiliki nilai yang SAMA (0-0 atau 1-1).',
		targetSummary: 'A == B → Vault 1',
		hint: 'Ambil [XNOR Gate] dari Toolbox, sambungkan Switch A & B ke inputnya, lalu arahkan output XNOR ke Secret Vault Lock.',
		basePoints: 1800,
		parWires: 3,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => b['sw-a'] === b['sw-b']),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'PIN CODE A', 80, 1),
			makeSwitch('sw-b', 'Switch B', 'PIN CODE B', 224, 1),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 10,
		codeName: 'EXPERIMENT 10',
		fileName: 'Exp_10_Override_Protocol.ckt',
		title: 'Override Protocol',
		subtitle: 'AND + OR COMBINATION',
		difficulty: 'Challenge',
		stars: 3,
		primaryGate: 'AND',
		requiredGates: ['AND', 'OR'],
		objective:
			'Kunci Utama (Switch A) wajib aktif (1), disertai minimal salah satu dari kunci cadangan (Switch B atau Switch C).',
		targetSummary: 'A AND (B OR C) → Vault 1',
		hint: 'Gunakan [OR Gate] untuk menggabungkan Switch B dan C terlebih dahulu, lalu gabungkan output OR tersebut dengan Switch A menggunakan [AND Gate].',
		basePoints: 1900,
		parWires: 5,
		inputOrder: ['sw-a', 'sw-b', 'sw-c'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c'],
			(b) => b['sw-a'] === 1 && (b['sw-b'] === 1 || b['sw-c'] === 1)
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'PRIMARY LOCK', 48, 1),
			makeSwitch('sw-b', 'Switch B', 'BACKUP 1', 160, 1),
			makeSwitch('sw-c', 'Switch C', 'BACKUP 2', 272, 0),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 11,
		codeName: 'EXPERIMENT 11',
		fileName: 'Exp_11_DeMorgans_Secret.ckt',
		title: "De Morgan's Secret (No NAND!)",
		subtitle: 'BOOLEAN EQUIVALENCE / NOT + OR',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'OR',
		requiredGates: ['NOT', 'OR'],
		forbiddenGates: ['NAND'],
		objective:
			'Bangun logika yang identik dengan gerbang NAND (¬(A · B)) TANPA memakai gerbang NAND! Gunakan Hukum De Morgan: balikkan A dan B dengan NOT, lalu gabungkan dengan OR.',
		targetSummary: '(¬A) OR (¬B) → Vault 1',
		hint: 'Ambil 2 buah [NOT Gate] untuk membalikkan Switch A dan Switch B, lalu masukkan kedua hasil balikan tersebut ke 1 buah [OR Gate]!',
		basePoints: 2100,
		parWires: 5,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => b['sw-a'] === 0 || b['sw-b'] === 0),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'SIGNAL A', 80, 0),
			makeSwitch('sw-b', 'Switch B', 'SIGNAL B', 224, 1),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 12,
		codeName: 'EXPERIMENT 12',
		fileName: 'Exp_12_Majority_Vote.ckt',
		title: 'Majority Vote System',
		subtitle: '2-OF-3 VOTING CIRCUIT',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'OR',
		requiredGates: ['AND', 'OR'],
		objective:
			'Brankas dewan keamanan terbuka jika MAYORITAS (minimal 2 dari 3) sakelar A, B, dan C bernilai ON (1).',
		targetSummary: '(A·B) + (B·C) + (A·C) → Vault 1',
		hint: 'Cek tiga pasangan dengan 3 gerbang AND: (A AND B), (B AND C), dan (A AND C). Lalu gabungkan ketiganya menggunakan 2 gerbang OR!',
		basePoints: 2300,
		parWires: 11,
		inputOrder: ['sw-a', 'sw-b', 'sw-c'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c'],
			(b) => b['sw-a'] + b['sw-b'] + b['sw-c'] >= 2
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'COUNCIL 1', 48, 1),
			makeSwitch('sw-b', 'Switch B', 'COUNCIL 2', 160, 1),
			makeSwitch('sw-c', 'Switch C', 'COUNCIL 3', 272, 0),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 13,
		codeName: 'EXPERIMENT 13',
		fileName: 'Exp_13_Odd_Parity_Checker.ckt',
		title: 'Odd Parity Checker',
		subtitle: 'CASCADED XOR GATES',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'XOR',
		requiredGates: ['XOR'],
		objective:
			'Rangkai detektor paritas ganjil: brankas terbuka HANYA jika jumlah sakelar yang menyala (1) berjumlah GANJIL (1 sakelar atau 3 sakelar).',
		targetSummary: '(A ⊕ B) ⊕ C → Vault 1',
		hint: 'Gunakan 2 buah [XOR Gate] secara berantai: hubungkan A & B ke XOR pertama, lalu outputnya dan C ke XOR kedua.',
		basePoints: 2200,
		parWires: 5,
		inputOrder: ['sw-a', 'sw-b', 'sw-c'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c'],
			(b) => (b['sw-a'] + b['sw-b'] + b['sw-c']) % 2 === 1
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'BIT 0', 48, 1),
			makeSwitch('sw-b', 'Switch B', 'BIT 1', 160, 0),
			makeSwitch('sw-c', 'Switch C', 'BIT 2', 272, 0),
			makeVault()
		],
		initialWires: []
	},
	{
		id: 14,
		codeName: 'EXPERIMENT 14',
		fileName: 'Exp_14_Logic_Implication.ckt',
		title: 'The Implication Rule (A → B)',
		subtitle: 'CONDITIONAL LOGIC / NOT + OR',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'OR',
		requiredGates: ['NOT', 'OR'],
		objective:
			'Terapkan aturan logika implikasi "JIKA A aktif (1), MAKA B wajib aktif (1)". Brankas hanya terkunci (0) jika A=1 tetapi B=0.',
		targetSummary: '(¬A) OR B → Vault 1',
		hint: 'Balikkan Switch A menggunakan [NOT Gate], lalu gabungkan hasilnya dengan Switch B menggunakan [OR Gate].',
		basePoints: 2150,
		parWires: 4,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => !(b['sw-a'] === 1 && b['sw-b'] === 0)),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'CONDITION A', 80, 1),
			makeSwitch('sw-b', 'Switch B', 'REQUIREMENT B', 224, 1),
			makeVault()
		],
		initialWires: []
	},

	// ================= LEVEL 15: MID-BOSS STAGE =================
	{
		id: 15,
		codeName: 'EXPERIMENT 15 / MID-BOSS',
		fileName: 'Exp_15_MIDBOSS_Multiplexer.ckt',
		title: 'MID-BOSS: 2-to-1 Data Selector',
		subtitle: 'MULTIPLEXER CIRCUIT (MUX)',
		difficulty: 'BOSS',
		stars: 5,
		primaryGate: 'OR',
		requiredGates: ['NOT', 'AND', 'OR'],
		objective:
			'Bangun sirkuit Multiplexer (MUX)! Switch C bertindak sebagai pemilih jalur: jika C=0 maka Vault mengikuti Switch A; jika C=1 maka Vault mengikuti Switch B.',
		targetSummary: '(A · ¬C) + (B · C) → Vault 1',
		hint: 'Jalur 1: hubungkan Switch A dan hasil [NOT Switch C] ke [AND Gate 1]. Jalur 2: hubungkan Switch B dan Switch C ke [AND Gate 2]. Gabungkan kedua output AND ke [OR Gate]!',
		basePoints: 3000,
		parWires: 8,
		inputOrder: ['sw-a', 'sw-b', 'sw-c'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'SEL' },
		truthTable: buildTruthTable(['sw-a', 'sw-b', 'sw-c'], (b) =>
			b['sw-c'] === 0 ? b['sw-a'] === 1 : b['sw-b'] === 1
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'DATA INPUT 0', 48, 1),
			makeSwitch('sw-b', 'Switch B', 'DATA INPUT 1', 160, 0),
			makeSwitch('sw-c', 'Switch C', 'SELECTOR (0/1)', 272, 0),
			makeVault('Mid-Boss Egg Vault', 'MUX SECURITY CORE', 160, 544)
		],
		initialWires: []
	},

	// ================= LEVEL 16 - 19: ADVANCED 4-INPUT CIRCUITS =================
	{
		id: 16,
		codeName: 'EXPERIMENT 16',
		fileName: 'Exp_16_Four_Way_Sector.ckt',
		title: '4-Way Sector Access',
		subtitle: 'DUAL SECTOR PAIRING',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'OR',
		requiredGates: ['AND', 'OR'],
		objective:
			'Brankas terbuka jika Sektor Utara (Switch A & B) keduanya aktif, ATAU Sektor Selatan (Switch C & D) keduanya aktif.',
		targetSummary: '(A · B) + (C · D) → Vault 1',
		hint: 'Gunakan 2 [AND Gate] untuk pasangan (A,B) dan (C,D), lalu gabungkan kedua outputnya dengan 1 [OR Gate].',
		basePoints: 2400,
		parWires: 7,
		inputOrder: ['sw-a', 'sw-b', 'sw-c', 'sw-d'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C', 'sw-d': 'D' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c', 'sw-d'],
			(b) => (b['sw-a'] === 1 && b['sw-b'] === 1) || (b['sw-c'] === 1 && b['sw-d'] === 1)
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'NORTH 1', 32, 1),
			makeSwitch('sw-b', 'Switch B', 'NORTH 2', 128, 1),
			makeSwitch('sw-c', 'Switch C', 'SOUTH 1', 224, 0),
			makeSwitch('sw-d', 'Switch D', 'SOUTH 2', 320, 0),
			makeVault('Secret Vault Lock', 'LED + EGG SECURITY', 176, 544)
		],
		initialWires: []
	},
	{
		id: 17,
		codeName: 'EXPERIMENT 17',
		fileName: 'Exp_17_The_Traitor_Switch.ckt',
		title: 'The Traitor Switch',
		subtitle: '4-INPUT INHIBITED AND',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'AND',
		requiredGates: ['AND', 'NOT'],
		objective:
			'Ketiga agen (Switch A, B, dan C) harus aktif (1), TETAPI Switch D (sabotase) wajib dalam kondisi mati (0)!',
		targetSummary: 'A · B · C · (¬D) → Vault 1',
		hint: 'Balikkan Switch D dengan [NOT Gate], lalu gabungkan A, B, C, dan hasil NOT D menggunakan 3 gerbang [AND] berantai.',
		basePoints: 2500,
		parWires: 8,
		inputOrder: ['sw-a', 'sw-b', 'sw-c', 'sw-d'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C', 'sw-d': 'D' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c', 'sw-d'],
			(b) => b['sw-a'] === 1 && b['sw-b'] === 1 && b['sw-c'] === 1 && b['sw-d'] === 0
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'AGENT 1', 32, 1),
			makeSwitch('sw-b', 'Switch B', 'AGENT 2', 128, 1),
			makeSwitch('sw-c', 'Switch C', 'AGENT 3', 224, 1),
			makeSwitch('sw-d', 'Switch D', 'SABOTAGE LINE', 320, 0),
			makeVault('Secret Vault Lock', 'LED + EGG SECURITY', 176, 544)
		],
		initialWires: []
	},
	{
		id: 18,
		codeName: 'EXPERIMENT 18',
		fileName: 'Exp_18_Even_Parity_Lock.ckt',
		title: 'Even Parity Lock (4-Bit)',
		subtitle: '4-INPUT PARITY CHECK',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'XNOR',
		requiredGates: ['XNOR'],
		objective:
			'Kunci paritas genap 4-bit: brankas terbuka (1) apabila jumlah sakelar yang menyala (1) dari A, B, C, D berjumlah GENAP (0, 2, atau 4 sakelar).',
		targetSummary: 'EVEN ONES(A,B,C,D) → Vault 1',
		hint: 'Gunakan 3 gerbang [XNOR] secara berantai: XNOR(A, B), lalu XNOR dengan C, lalu XNOR dengan D (atau XOR berantai diakhiri NOT/XNOR).',
		basePoints: 2600,
		parWires: 7,
		inputOrder: ['sw-a', 'sw-b', 'sw-c', 'sw-d'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C', 'sw-d': 'D' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c', 'sw-d'],
			(b) => (b['sw-a'] + b['sw-b'] + b['sw-c'] + b['sw-d']) % 2 === 0
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'BIT 0', 32, 1),
			makeSwitch('sw-b', 'Switch B', 'BIT 1', 128, 1),
			makeSwitch('sw-c', 'Switch C', 'BIT 2', 224, 0),
			makeSwitch('sw-d', 'Switch D', 'BIT 3', 320, 0),
			makeVault('Secret Vault Lock', 'LED + EGG SECURITY', 176, 544)
		],
		initialWires: []
	},
	{
		id: 19,
		codeName: 'EXPERIMENT 19',
		fileName: 'Exp_19_Binary_Comparator.ckt',
		title: 'The Magnitude Comparator (A > B)',
		subtitle: 'ARITHMETIC LOGIC / NOT + AND',
		difficulty: 'Challenge',
		stars: 4,
		primaryGate: 'AND',
		requiredGates: ['NOT', 'AND'],
		objective:
			'Bangun komparator biner 1-bit: brankas terbuka HANYA jika nilai Switch A lebih besar daripada Switch B (A = 1 dan B = 0).',
		targetSummary: 'A AND (¬B) → Vault 1',
		hint: 'Balikkan Switch B menggunakan [NOT Gate], lalu gabungkan Switch A dan hasil balikan B menggunakan [AND Gate].',
		basePoints: 2400,
		parWires: 4,
		inputOrder: ['sw-a', 'sw-b'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B' },
		truthTable: buildTruthTable(['sw-a', 'sw-b'], (b) => b['sw-a'] === 1 && b['sw-b'] === 0),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'VALUE A', 80, 1),
			makeSwitch('sw-b', 'Switch B', 'VALUE B', 224, 0),
			makeVault()
		],
		initialWires: []
	},

	// ================= LEVEL 20: FINAL BOSS STAGE =================
	{
		id: 20,
		codeName: 'EXPERIMENT 20 / FINAL BOSS',
		fileName: 'Exp_20_FINAL_BOSS_Master_Cipher.ckt',
		title: 'FINAL BOSS: Master Egg Cipher',
		subtitle: '5-INPUT ULTIMATE CRYPTO VAULT',
		difficulty: 'BOSS',
		stars: 5,
		primaryGate: 'AND',
		requiredGates: ['XOR', 'AND'],
		objective:
			'Ujian terakhir Chief Architect! Bobol Master Egg Cipher dengan syarat: pasangan (A ≠ B) DAN pasangan (C ≠ D) DAN Master Key E wajib aktif (1)!',
		targetSummary: '(A ⊕ B) · (C ⊕ D) · E → Vault 1',
		hint: '1) Hubungkan A & B ke [XOR 1]. 2) Hubungkan C & D ke [XOR 2]. 3) Gabungkan kedua output XOR dengan [AND 1]. 4) Gabungkan hasilnya dengan Switch E memakai [AND 2] menuju Master Vault!',
		basePoints: 4000,
		parWires: 9,
		inputOrder: ['sw-a', 'sw-b', 'sw-c', 'sw-d', 'sw-e'],
		inputLabels: { 'sw-a': 'A', 'sw-b': 'B', 'sw-c': 'C', 'sw-d': 'D', 'sw-e': 'E' },
		truthTable: buildTruthTable(
			['sw-a', 'sw-b', 'sw-c', 'sw-d', 'sw-e'],
			(b) => b['sw-a'] !== b['sw-b'] && b['sw-c'] !== b['sw-d'] && b['sw-e'] === 1
		),
		initialNodes: [
			makeSwitch('sw-a', 'Switch A', 'CIPHER A', 24, 1),
			makeSwitch('sw-b', 'Switch B', 'CIPHER B', 104, 0),
			makeSwitch('sw-c', 'Switch C', 'CIPHER C', 184, 0),
			makeSwitch('sw-d', 'Switch D', 'CIPHER D', 264, 1),
			makeSwitch('sw-e', 'Switch E', 'MASTER KEY', 344, 1),
			makeVault('FINAL EGG VAULT', 'LEVEL 20 OMEGA CORE', 184, 560)
		],
		initialWires: []
	}
];

export function createSandboxStarterCircuit(): {
	nodes: CircuitNode[];
	wires: WireConnection[];
} {
	const nodes: CircuitNode[] = [
		{
			id: 'sb-sw-a',
			type: 'SWITCH',
			label: 'Switch A',
			subLabel: '1 / ON',
			x: 48,
			y: 48,
			inputCount: 0,
			outputCount: 1,
			state: 1
		},
		{
			id: 'sb-sw-b',
			type: 'SWITCH',
			label: 'Switch B',
			subLabel: '0 / OFF',
			x: 48,
			y: 160,
			inputCount: 0,
			outputCount: 1,
			state: 0
		},
		{
			id: 'sb-clk-1',
			type: 'CLOCK',
			label: 'Clock Pulse',
			subLabel: '1 Hz / 1',
			x: 48,
			y: 272,
			inputCount: 0,
			outputCount: 1,
			state: 1
		},
		{
			id: 'sb-u1-and',
			type: 'AND',
			label: 'AND',
			subLabel: 'U1 / AND',
			x: 240,
			y: 48,
			inputCount: 2,
			outputCount: 1,
			state: 0
		},
		{
			id: 'sb-u2-xor',
			type: 'XOR',
			label: 'XOR',
			subLabel: 'U2 / XOR',
			x: 240,
			y: 160,
			inputCount: 2,
			outputCount: 1,
			state: 0
		},
		{
			id: 'sb-u3-not',
			type: 'NOT',
			label: 'NOT',
			subLabel: 'U3 / NOT',
			x: 240,
			y: 272,
			inputCount: 1,
			outputCount: 1,
			state: 0
		},
		{
			id: 'sb-u4-or',
			type: 'OR',
			label: 'OR',
			subLabel: 'U4 / OR',
			x: 416,
			y: 64,
			inputCount: 2,
			outputCount: 1,
			state: 0
		},
		{
			id: 'sb-bulb-a',
			type: 'BULB',
			label: 'Bulb A',
			subLabel: 'INDICATOR',
			x: 576,
			y: 64,
			inputCount: 1,
			outputCount: 0,
			state: 0
		},
		{
			id: 'sb-disp-1',
			type: 'DISPLAY_4BIT',
			label: '4-Bit Display',
			subLabel: 'HEX READOUT',
			x: 416,
			y: 240,
			inputCount: 4,
			outputCount: 0,
			state: 0
		}
	];

	const wires: WireConnection[] = [
		{ id: 'w-sb-1', fromNodeId: 'sb-sw-a', fromPinIndex: 0, toNodeId: 'sb-u1-and', toPinIndex: 0 },
		{ id: 'w-sb-2', fromNodeId: 'sb-sw-b', fromPinIndex: 0, toNodeId: 'sb-u1-and', toPinIndex: 1 },
		{ id: 'w-sb-3', fromNodeId: 'sb-sw-a', fromPinIndex: 0, toNodeId: 'sb-u2-xor', toPinIndex: 0 },
		{ id: 'w-sb-4', fromNodeId: 'sb-sw-b', fromPinIndex: 0, toNodeId: 'sb-u2-xor', toPinIndex: 1 },
		{ id: 'w-sb-5', fromNodeId: 'sb-clk-1', fromPinIndex: 0, toNodeId: 'sb-u3-not', toPinIndex: 0 },
		{ id: 'w-sb-6', fromNodeId: 'sb-u1-and', fromPinIndex: 0, toNodeId: 'sb-u4-or', toPinIndex: 0 },
		{ id: 'w-sb-7', fromNodeId: 'sb-u2-xor', fromPinIndex: 0, toNodeId: 'sb-u4-or', toPinIndex: 1 },
		{ id: 'w-sb-8', fromNodeId: 'sb-u4-or', fromPinIndex: 0, toNodeId: 'sb-bulb-a', toPinIndex: 0 },
		{ id: 'w-sb-9', fromNodeId: 'sb-sw-a', fromPinIndex: 0, toNodeId: 'sb-disp-1', toPinIndex: 1 },
		{ id: 'w-sb-10', fromNodeId: 'sb-u3-not', fromPinIndex: 0, toNodeId: 'sb-disp-1', toPinIndex: 3 }
	];

	return { nodes, wires };
}