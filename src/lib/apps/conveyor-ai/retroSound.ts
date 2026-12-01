import { soundStore } from '$lib/stores/sound.svelte';

let audioCtx: AudioContext | null = null;

function shouldPlay(): boolean {
	return soundStore.soundEffectsEnabled;
}

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const AudioContextClass =
			window.AudioContext ||
			(window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
		if (AudioContextClass) {
			audioCtx = new AudioContextClass();
		}
	}
	if (audioCtx && audioCtx.state === 'suspended') {
		audioCtx.resume().catch(() => {});
	}
	return audioCtx;
}

/**
 * Chime when good data enters the AI Core or toxic data is safely discarded.
 */
export function playCollectGoodSound(streak: number = 0): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const pitchBoost = Math.min(streak * 18, 220);
	const notes = [587.33 + pitchBoost, 880 + pitchBoost];

	notes.forEach((freq, i) => {
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = 'triangle';
		osc.frequency.setValueAtTime(freq, now + i * 0.045);

		gain.gain.setValueAtTime(0.09, now + i * 0.045);
		gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.11);

		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(now + i * 0.045);
		osc.stop(now + i * 0.045 + 0.12);
	});
}

/**
 * Harsh low buzz when toxic data hits the AI Core or clean data is wrongly discarded.
 */
export function playDamageSound(): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'sawtooth';
	osc.frequency.setValueAtTime(175, now);
	osc.frequency.exponentialRampToValueAtTime(72, now + 0.22);

	gain.gain.setValueAtTime(0.15, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.25);
}

/**
 * Rising blip for each passed stage during the Boss Inference test.
 */
export function playBossStageSound(stageIndex: number, passed: boolean): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();

	if (passed) {
		const baseFreq = 440 + stageIndex * 75;
		osc.type = 'triangle';
		osc.frequency.setValueAtTime(baseFreq, now);
		osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.11);
		gain.gain.setValueAtTime(0.1, now);
		gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
	} else {
		osc.type = 'sawtooth';
		osc.frequency.setValueAtTime(160, now);
		osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
		gain.gain.setValueAtTime(0.12, now);
		gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
	}

	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.18);
}

/**
 * Victory fanfare when clearing a mission (or descending tone on model crash).
 */
export function playMissionClearSound(passed: boolean): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const notes = passed ? [523.25, 659.25, 783.99, 1046.5] : [311.13, 261.63, 196.0];

	notes.forEach((freq, i) => {
		const start = now + i * 0.09;
		const dur = i === notes.length - 1 ? 0.36 : 0.12;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = passed ? 'triangle' : 'sawtooth';
		osc.frequency.setValueAtTime(freq, start);

		gain.gain.setValueAtTime(passed ? 0.13 : 0.1, start);
		gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(start);
		osc.stop(start + dur + 0.02);
	});
}