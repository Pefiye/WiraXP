import { soundStore } from '$lib/stores/sound.svelte';

let audioCtx: AudioContext | null = null;

function shouldPlay(): boolean {
	return soundStore.soundEffectsEnabled;
}

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const AudioContextClass =
			window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
 * Tactile mechanical switch click + subtle pitch rise with combo streak.
 */
export function playKeystrokeSound(streak: number = 0, isNewline: boolean = false): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const pitchBoost = Math.min(streak * 4, 240);

	// 1. Short crisp tactile transient
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = isNewline ? 'triangle' : 'sine';

	const baseFreq = isNewline ? 420 : 540 + pitchBoost;
	osc.frequency.setValueAtTime(baseFreq, now);
	osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.032);

	gain.gain.setValueAtTime(isNewline ? 0.11 : 0.075, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.042);

	// 2. Subtle bottom-out thock
	const thock = ctx.createOscillator();
	const thockGain = ctx.createGain();
	thock.type = 'triangle';
	thock.frequency.setValueAtTime(165, now);
	thock.frequency.exponentialRampToValueAtTime(75, now + 0.025);

	thockGain.gain.setValueAtTime(0.06, now);
	thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

	thock.connect(thockGain);
	thockGain.connect(ctx.destination);
	thock.start(now);
	thock.stop(now + 0.03);
}

export function playBackspaceSound(): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(340, now);
	osc.frequency.exponentialRampToValueAtTime(210, now + 0.035);

	gain.gain.setValueAtTime(0.055, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.045);
}

export function playTypoSound(): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'sawtooth';
	osc.frequency.setValueAtTime(155, now);
	osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);

	gain.gain.setValueAtTime(0.13, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.13);
}

export function playStreakMilestoneSound(streak: number): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const notes = streak >= 50 ? [659.25, 880, 1174.66] : [587.33, 880];

	notes.forEach((freq, i) => {
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = 'triangle';
		osc.frequency.setValueAtTime(freq, now + i * 0.055);

		gain.gain.setValueAtTime(0.09, now + i * 0.055);
		gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.14);

		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(now + i * 0.055);
		osc.stop(now + i * 0.055 + 0.15);
	});
}

export function playRunCompleteSound(success: boolean): void {
	if (!shouldPlay()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const notes = success ? [523.25, 659.25, 783.99, 1046.5] : [330, 277.18, 220];

	notes.forEach((freq, i) => {
		const start = now + i * 0.085;
		const dur = i === notes.length - 1 ? 0.35 : 0.12;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = success ? 'triangle' : 'sawtooth';
		osc.frequency.setValueAtTime(freq, start);

		gain.gain.setValueAtTime(success ? 0.13 : 0.09, start);
		gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(start);
		osc.stop(start + dur + 0.02);
	});
}