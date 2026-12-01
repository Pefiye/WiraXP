import type { ScoreboardRecord } from '$lib/utils/scoreApi';

export type ScoreboardAppFilter =
	| 'all'
	| 'regex-detective'
	| 'logic-lab'
	| 'roadmap-quest'
	| 'conveyor-ai'
	| 'code-typer';

export interface AppCatalogInfo {
	id: ScoreboardAppFilter;
	label: string;
	exeName: string;
	badgeColor: string;
	cases: Array<{ id: string; label: string }>;
}

export const SCOREBOARD_APPS: AppCatalogInfo[] = [
	{
		id: 'all',
		label: 'Global Hall of Fame',
		exeName: 'All_Apps.sys',
		badgeColor: 'bg-amber-100 text-amber-900 border-amber-400',
		cases: []
	},
	{
		id: 'regex-detective',
		label: 'RegexDetective',
		exeName: 'RegexDetective.exe',
		badgeColor: 'bg-blue-100 text-blue-900 border-blue-400',
		cases: Array.from({ length: 20 }, (_, i) => ({
			id: String(i + 1),
			label: `Case #${String(i + 1).padStart(2, '0')}`
		}))
	},
	{
		id: 'logic-lab',
		label: 'LogicLab',
		exeName: 'LogicLab.exe',
		badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-400',
		cases: Array.from({ length: 20 }, (_, i) => ({
			id: String(i + 1),
			label: `Experiment #${String(i + 1).padStart(2, '0')}`
		}))
	},
	{
		id: 'roadmap-quest',
		label: 'RoadmapQuest',
		exeName: 'RoadmapQuest.exe',
		badgeColor: 'bg-purple-100 text-purple-900 border-purple-400',
		cases: [
			{ id: 'fe-1', label: 'FE-01: HTTP & Internet' },
			{ id: 'fe-2', label: 'FE-02: Git Workflow' },
			{ id: 'fe-3', label: 'FE-03: CSS Flexbox' },
			{ id: 'be-1', label: 'BE-01: REST API & Auth' },
			{ id: 'be-2', label: 'BE-02: Relational SQL' },
			{ id: 'do-1', label: 'DO-01: Dockerfile' }
		]
	},
	{
		id: 'conveyor-ai',
		label: 'ConveyorAI',
		exeName: 'ConveyorAI.exe',
		badgeColor: 'bg-cyan-100 text-cyan-900 border-cyan-400',
		cases: [
			{ id: 'spam-detector', label: 'Mission 1: Spam Detector' },
			{ id: 'cyber-guard', label: 'Mission 2: Cyber Guard' },
			{ id: 'medical-ai', label: 'Mission 3: Medical AI' }
		]
	},
	{
		id: 'code-typer',
		label: 'CodeTyper',
		exeName: 'CodeTyper.exe',
		badgeColor: 'bg-rose-100 text-rose-900 border-rose-400',
		cases: [
			{ id: 'js-sprint', label: 'JavaScript Sprint' },
			{ id: 'ts-strict', label: 'TypeScript Strict' },
			{ id: 'svelte-runes', label: 'Svelte 5 Runes' }
		]
	}
];

export function formatAppLabel(appId: string): string {
	const found = SCOREBOARD_APPS.find((a) => a.id === appId);
	return found ? found.exeName : appId;
}

export function formatCaseLabel(appId: string, caseId: string): string {
	if (caseId === 'TOTAL') return 'All Stages Combined';
	const app = SCOREBOARD_APPS.find((a) => a.id === appId);
	const foundCase = app?.cases.find((c) => c.id === caseId);
	return foundCase ? foundCase.label : `Stage #${caseId}`;
}

export function formatDynamicMetric(row: ScoreboardRecord): string {
	const m = row.metrics ?? {};

	if (row.case_id === 'TOTAL' && typeof m.stagesCleared === 'number') {
		return `${m.stagesCleared} Stage Cleared`;
	}

	if (row.app_id === 'code-typer') {
		const wpm = m.wpm ?? '-';
		const acc = m.accuracy ?? '-';
		return `${wpm} WPM • ${acc}% Acc`;
	}

	if (row.app_id === 'logic-lab') {
		const wires = m.wireCount ?? m.wires ?? '-';
		return `${wires} Wires Used`;
	}

	if (row.app_id === 'regex-detective') {
		const hints = m.hintsUsed ?? 0;
		return `${hints} Hint(s) Used`;
	}

	if (row.app_id === 'roadmap-quest') {
		const stars = m.stars ?? '-';
		const rank = m.rank ?? '-';
		return `${stars} Star(s) • Rank ${rank}`;
	}

	if (row.app_id === 'conveyor-ai') {
		const acc = m.accuracy ?? '-';
		return `Model Acc: ${acc}%`;
	}

	return 'Verified Run';
}