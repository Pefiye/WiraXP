import { describe, expect, it } from 'vitest';
import {
	EXPERIMENTS,
	calculateArcadeScore,
	computeComponentOutput,
	createSandboxStarterCircuit,
	evaluateCircuit,
	validateExperiment,
	type CircuitNode,
	type WireConnection
} from './logicEngine';

describe('LogicLab Engine - Pure Logic Gates', () => {
	it('evaluates basic and universal logic gates accurately', () => {
		expect(computeComponentOutput('AND', [0, 0])).toBe(0);
		expect(computeComponentOutput('AND', [1, 1])).toBe(1);

		expect(computeComponentOutput('OR', [0, 0])).toBe(0);
		expect(computeComponentOutput('OR', [1, 0])).toBe(1);

		expect(computeComponentOutput('NOT', [0])).toBe(1);
		expect(computeComponentOutput('NOT', [1])).toBe(0);

		expect(computeComponentOutput('XOR', [1, 1])).toBe(0);
		expect(computeComponentOutput('XOR', [1, 0])).toBe(1);

		expect(computeComponentOutput('NAND', [1, 1])).toBe(0);
		expect(computeComponentOutput('NAND', [1, 0])).toBe(1);

		expect(computeComponentOutput('NOR', [0, 0])).toBe(1);
		expect(computeComponentOutput('NOR', [0, 1])).toBe(0);

		expect(computeComponentOutput('XNOR', [1, 1])).toBe(1);
		expect(computeComponentOutput('XNOR', [1, 0])).toBe(0);
	});

	it('propagates signals through Sandbox starter circuit and computes 4-bit display', () => {
		const { nodes, wires } = createSandboxStarterCircuit();
		const result = evaluateCircuit(nodes, wires);

		expect(result.nodeOutputs['sb-u1-and']).toBe(0);
		expect(result.nodeOutputs['sb-u2-xor']).toBe(1);
		expect(result.nodeOutputs['sb-u4-or']).toBe(1);
		expect(result.nodeOutputs['sb-bulb-a']).toBe(1);

		expect(result.displayValues['sb-disp-1']).toEqual({
			binary: '0100',
			decimal: 4,
			hex: '4'
		});
	});
});

describe('LogicLab Engine - 5 Puzzle Experiments Validation (Option A)', () => {
	it('solves Experiment 1 (AND Gate) with 3 wires directly to Secret Vault Lock', () => {
		const exp1 = EXPERIMENTS[0];
		const nodes: CircuitNode[] = structuredClone(exp1.initialNodes);
		const wires: WireConnection[] = [
			{ id: 'w1', fromNodeId: 'sw-a', fromPinIndex: 0, toNodeId: 'gate-u1', toPinIndex: 0 },
			{ id: 'w2', fromNodeId: 'sw-b', fromPinIndex: 0, toNodeId: 'gate-u1', toPinIndex: 1 },
			{ id: 'w3', fromNodeId: 'gate-u1', fromPinIndex: 0, toNodeId: 'out-vault', toPinIndex: 0 }
		];

		const valid = validateExperiment(nodes, wires, exp1);
		expect(valid.isSolved).toBe(true);
		expect(valid.vaultUnlocked).toBe(true);
	});

	it('rejects bypass wiring in Experiment 1 when player wires Switch A directly to Vault', () => {
		const exp1 = EXPERIMENTS[0];
		const nodes: CircuitNode[] = structuredClone(exp1.initialNodes);
		const bypassWires: WireConnection[] = [
			{ id: 'w1', fromNodeId: 'sw-a', fromPinIndex: 0, toNodeId: 'out-vault', toPinIndex: 0 }
		];

		const result = validateExperiment(nodes, bypassWires, exp1);
		expect(result.isSolved).toBe(false);
		expect(result.hasRequiredGatesInPath).toBe(false);
	});

	it('solves Experiment 3 (NOT Gate) when Switch B is 0 and inverted', () => {
		const exp3 = EXPERIMENTS[2];
		const nodes: CircuitNode[] = structuredClone(exp3.initialNodes);
		const wires: WireConnection[] = [
			{ id: 'w1', fromNodeId: 'sw-b', fromPinIndex: 0, toNodeId: 'gate-u1', toPinIndex: 0 },
			{ id: 'w2', fromNodeId: 'gate-u1', fromPinIndex: 0, toNodeId: 'out-vault', toPinIndex: 0 }
		];

		const result = validateExperiment(nodes, wires, exp3);
		expect(result.isSolved).toBe(true);
		expect(result.vaultUnlocked).toBe(true);
	});

	it('solves Experiment 5 (BOSS: (A XOR B) AND C) with 5 wires', () => {
		const exp5 = EXPERIMENTS[4];
		const nodes: CircuitNode[] = structuredClone(exp5.initialNodes);
		const wires: WireConnection[] = [
			{ id: 'w1', fromNodeId: 'sw-a', fromPinIndex: 0, toNodeId: 'gate-u1', toPinIndex: 0 },
			{ id: 'w2', fromNodeId: 'sw-b', fromPinIndex: 0, toNodeId: 'gate-u1', toPinIndex: 1 },
			{ id: 'w3', fromNodeId: 'gate-u1', fromPinIndex: 0, toNodeId: 'gate-u2', toPinIndex: 0 },
			{ id: 'w4', fromNodeId: 'sw-c', fromPinIndex: 0, toNodeId: 'gate-u2', toPinIndex: 1 },
			{ id: 'w5', fromNodeId: 'gate-u2', fromPinIndex: 0, toNodeId: 'out-vault', toPinIndex: 0 }
		];

		const result = validateExperiment(nodes, wires, exp5);
		expect(result.isSolved).toBe(true);
		expect(result.hasRequiredGatesInPath).toBe(true);
		expect(result.allTruthTablePassed).toBe(true);
	});

	it('calculates arcade score with wire efficiency and time bonuses', () => {
		const score = calculateArcadeScore(1000, 15, 3, 3);
		expect(score.wireBonus).toBe(1500);
		expect(score.timeBonus).toBe(1000);
		expect(score.totalScore).toBe(3500);
	});
});