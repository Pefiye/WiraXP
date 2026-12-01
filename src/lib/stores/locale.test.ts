import { beforeEach, describe, expect, it } from 'vitest';
import { en } from '$lib/i18n/en';
import { id } from '$lib/i18n/id';
import { localeStore } from '$lib/stores/locale.svelte';
import { wiraSave } from '$lib/stores/wiraSave.svelte';

function getDeepKeys(obj: Record<string, unknown>, prefix = ''): string[] {
	const keys: string[] = [];
	for (const key of Object.keys(obj)) {
		const fullKey = prefix ? `${prefix}.${key}` : key;
		const val = obj[key];
		if (val && typeof val === 'object' && !Array.isArray(val) && typeof val !== 'function') {
			keys.push(...getDeepKeys(val as Record<string, unknown>, fullKey));
		} else {
			keys.push(fullKey);
		}
	}
	return keys.sort();
}

describe('localeStore', () => {
	beforeEach(() => {
		localeStore.setLocale('en');
	});

	it('defaults localeStore.current to en', () => {
		expect(localeStore.current).toBe('en');
		expect(localeStore.t.os.start).toBe('Start');
	});

	it('updates localeStore.t to Indonesian strings and writes language preference to wiraSave', () => {
		localeStore.setLocale('id');
		expect(localeStore.current).toBe('id');
		expect(localeStore.t.os.start).toBe('Mulai');
		expect(wiraSave.getPreference('language', 'en')).toBe('id');

		localeStore.current = 'en';
		expect(localeStore.current).toBe('en');
		expect(localeStore.t.os.start).toBe('Start');
		expect(wiraSave.getPreference('language', 'id')).toBe('en');
	});

	it('deeply matches en and id dictionary key structures with no missing keys', () => {
		const enKeys = getDeepKeys(en as unknown as Record<string, unknown>);
		const idKeys = getDeepKeys(id as unknown as Record<string, unknown>);

		const missingInId = enKeys.filter((k) => !idKeys.includes(k));
		const extraInId = idKeys.filter((k) => !enKeys.includes(k));

		expect(missingInId).toEqual([]);
		expect(extraInId).toEqual([]);
		expect(enKeys).toEqual(idKeys);
	});
});
