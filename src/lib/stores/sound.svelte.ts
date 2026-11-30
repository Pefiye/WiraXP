import { wiraSave, type WiraSaveStore } from '$lib/stores/wiraSave.svelte';

export const SOUND_EFFECTS_KEY = 'soundEffects';

export class SoundStore {
	private saveStore: WiraSaveStore;

	constructor(saveStore: WiraSaveStore = wiraSave) {
		this.saveStore = saveStore;
	}

	get soundEffectsEnabled(): boolean {
		return this.saveStore.getPreference(SOUND_EFFECTS_KEY, true);
	}

	set soundEffectsEnabled(enabled: boolean) {
		this.saveStore.setPreference(SOUND_EFFECTS_KEY, enabled);
		this.saveStore.flushNow();
	}

	setSoundEffects(enabled: boolean): void {
		this.soundEffectsEnabled = enabled;
	}
}

export function createSoundStore(saveStore: WiraSaveStore = wiraSave): SoundStore {
	return new SoundStore(saveStore);
}

export const soundStore = createSoundStore();
