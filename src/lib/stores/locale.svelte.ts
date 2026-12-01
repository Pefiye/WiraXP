import { STORAGE_KEY } from '$lib/constants/desktop';
import { en } from '$lib/i18n/en';
import { id } from '$lib/i18n/id';
import type { Locale, TranslationSchema } from '$lib/i18n/types';
import { wiraSave } from './wiraSave.svelte';

const DICTIONARIES: Record<Locale, TranslationSchema> = { en, id };
const PREFERENCE_KEY = 'language';

function getInitialLocale(): Locale {
	try {
		if (typeof localStorage !== 'undefined') {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (parsed?.preferences?.language === 'id') {
					return 'id';
				}
			}
		}
	} catch {
		// fallback
	}
	return 'en';
}

class LocaleStore {
	#current = $state<Locale>(getInitialLocale());

	get current(): Locale {
		const pref = wiraSave.getPreference<Locale | undefined>(PREFERENCE_KEY, undefined);
		if (pref === 'id' || pref === 'en') {
			return pref;
		}
		return this.#current;
	}

	set current(value: Locale) {
		if (value !== 'en' && value !== 'id') return;
		this.#current = value;
		wiraSave.setPreference(PREFERENCE_KEY, value);
		wiraSave.flushNow();
	}

	get t(): TranslationSchema {
		return DICTIONARIES[this.current];
	}

	setLocale(value: Locale): void {
		this.current = value;
	}
}

export const localeStore = new LocaleStore();
