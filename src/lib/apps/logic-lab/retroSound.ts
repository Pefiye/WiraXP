import { soundStore } from '$lib/stores/sound.svelte';

let audioCtx: AudioContext | null = null;

function shouldPlay(): boolean {
	return soundStore.soundEffectsEnabled;
}

function getAudioContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	const Ctx =
		window.AudioContext ||
		(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
	if (!Ctx) return null;
	if (!audioCtx) {
		audioCtx = new Ctx();
	}
	if (audioCtx.state === 'suspended') {
		audioCtx.resume().catch(() => {});
	}
	return audioCtx;
}

function playTone(
	freq: number,
	duration: number,
	type: OscillatorType = 'square',
	gainLevel = 0.06,
	delay = 0
) {
	if (!shouldPlay()) return;

	const ctx = getAudioContext();
	if (!ctx) return;

	const now = ctx.currentTime + delay;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();

	osc.type = type;
	osc.frequency.setValueAtTime(freq, now);

	gain.gain.setValueAtTime(gainLevel, now);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

	osc.connect(gain);
	gain.connect(ctx.destination);

	osc.start(now);
	osc.stop(now + duration);
}

/** Suara klik mekanik saat Toggle Switch diubah (ON / OFF) */
export function playSwitchSound(isOn: boolean) {
	if (isOn) {
		playTone(620, 0.055, 'square', 0.05, 0);
		playTone(880, 0.065, 'triangle', 0.05, 0.03);
	} else {
		playTone(520, 0.05, 'square', 0.045, 0);
		playTone(340, 0.065, 'triangle', 0.045, 0.03);
	}
}

/** Suara "snap" listrik saat kabel berhasil dihubungkan antar pin */
export function playWireSnapSound(isHighSignal: boolean) {
	if (isHighSignal) {
		playTone(740, 0.06, 'sine', 0.07, 0);
		playTone(1110, 0.09, 'triangle', 0.07, 0.045);
	} else {
		playTone(460, 0.06, 'triangle', 0.055, 0);
		playTone(580, 0.07, 'sine', 0.05, 0.04);
	}
}

/** Suara komponen diletakkan ke atas papan breadboard */
export function playComponentDropSound() {
	playTone(320, 0.05, 'triangle', 0.06, 0);
	playTone(480, 0.06, 'square', 0.04, 0.035);
}

/** Suara reset kabel / hapus koneksi */
export function playResetWiresSound() {
	playTone(420, 0.07, 'sawtooth', 0.045, 0);
	playTone(260, 0.11, 'sawtooth', 0.04, 0.055);
}

/** Suara error halus jika pin tidak valid (misal output ke output) */
export function playInvalidPinSound() {
	playTone(180, 0.12, 'sawtooth', 0.05, 0);
}

/** Fanfare kemenangan retro saat brankas telur berhasil dibuka */
export function playVaultCrackedSound() {
	const notes = [523.25, 659.25, 783.99, 1046.5];
	notes.forEach((freq, idx) => {
		playTone(freq, 0.14, 'square', 0.065, idx * 0.085);
	});
}