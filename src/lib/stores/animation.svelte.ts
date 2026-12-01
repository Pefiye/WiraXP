import { wiraSave } from './wiraSave.svelte';

const PREF_KEY = 'windowAnimations';

class AnimationStore {
	get animationsEnabled(): boolean {
		return Boolean(wiraSave.getPreference(PREF_KEY, true));
	}

	set animationsEnabled(value: boolean) {
		wiraSave.setPreference(PREF_KEY, value);
		wiraSave.flushNow();
	}

	get effectiveAnimationsEnabled(): boolean {
		if (typeof window === 'undefined') return false;
		if (!this.animationsEnabled) return false;
		if (typeof window.matchMedia === 'function') {
			return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		}
		return true;
	}
}

export const animationStore = new AnimationStore();
