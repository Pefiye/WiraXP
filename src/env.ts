import { defineEnvVars } from '@sveltejs/kit/env';

// SvelteKit v3: semua environment variable harus dideklarasikan di sini.
// Validator mengembalikan value apa adanya (boleh undefined) agar server tetap jalan
// dan API /api/scores jatuh ke mode "offline" bila belum diset.
const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
	SUPABASE_URL: { schema: optional, description: 'Supabase Project URL' },
	SUPABASE_SERVICE_ROLE_KEY: {
		schema: optional,
		description: 'Supabase secret / service role key (server-only)'
	},
	ALLOWED_ORIGIN: { schema: optional, description: 'Origin yang diizinkan untuk CORS' }
});
