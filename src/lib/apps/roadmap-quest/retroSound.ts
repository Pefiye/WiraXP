let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const Ctx =
			window.AudioContext ||
			(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (Ctx) {
			audioCtx = new Ctx();
		}
	}
	if (audioCtx && audioCtx.state === 'suspended') {
		void audioCtx.resume();
	}
	return audioCtx;
}

function playTone(
	freq: number,
	duration: number,
	type: OscillatorType = 'square',
	gainVal = 0.05,
	delay = 0
): void {
	const ctx = getAudioContext();
	if (!ctx) return;

	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

	gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
	gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

	osc.connect(gain);
	gain.connect(ctx.destination);

	osc.start(ctx.currentTime + delay);
	osc.stop(ctx.currentTime + delay + duration);
}

export function playCardSnapSound(): void {
	playTone(520, 0.07, 'triangle', 0.06, 0);
	playTone(780, 0.09, 'triangle', 0.05, 0.05);
}

export function playGatePassSound(): void {
	playTone(587.33, 0.09, 'sine', 0.06, 0);
	playTone(880, 0.14, 'sine', 0.06, 0.07);
}

export function playHintSound(): void {
	playTone(660, 0.1, 'sine', 0.05, 0);
	playTone(990, 0.15, 'sine', 0.05, 0.08);
}

export function playErrorSound(): void {
	playTone(210, 0.16, 'sawtooth', 0.05, 0);
	playTone(165, 0.2, 'sawtooth', 0.05, 0.12);
}

export function playLockedClickSound(): void {
	playTone(260, 0.06, 'square', 0.04, 0);
	playTone(220, 0.08, 'square', 0.04, 0.05);
}

export function playStampSlamSound(): void {
	playTone(130, 0.14, 'triangle', 0.09, 0);
	playTone(95, 0.18, 'sawtooth', 0.06, 0.04);
}

export function playStationMasteredSound(isBoss = false): void {
	const notes = isBoss
		? [523.25, 659.25, 783.99, 1046.5, 1318.5]
		: [523.25, 659.25, 783.99, 1046.5];
	notes.forEach((freq, idx) => {
		playTone(freq, 0.18, 'triangle', 0.06, idx * 0.09);
	});
}