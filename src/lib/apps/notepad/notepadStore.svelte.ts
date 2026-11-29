export interface NotepadDocumentState {
	text: string;
	wordWrap: boolean;
	line: number;
	col: number;
	textareaEl: HTMLTextAreaElement | null;
}

class NotepadStore {
	private docs = $state<Record<string, NotepadDocumentState>>({});

	ensure(windowId: string): NotepadDocumentState {
		if (!this.docs[windowId]) {
			this.docs[windowId] = {
				text: '',
				wordWrap: true,
				line: 1,
				col: 1,
				textareaEl: null
			};
		}
		return this.docs[windowId];
	}

	get(windowId: string): NotepadDocumentState | undefined {
		return this.docs[windowId];
	}

	remove(windowId: string): void {
		delete this.docs[windowId];
	}

	updateCursor(windowId: string, selectionStart: number): void {
		const doc = this.docs[windowId];
		if (!doc) return;

		const clamped = Math.max(0, Math.min(selectionStart, doc.text.length));
		const before = doc.text.slice(0, clamped);
		const lines = before.split('\n');
		doc.line = lines.length;
		doc.col = (lines[lines.length - 1]?.length ?? 0) + 1;
	}

	clear(windowId: string): void {
		const doc = this.docs[windowId];
		if (!doc) return;
		doc.text = '';
		doc.line = 1;
		doc.col = 1;
		doc.textareaEl?.focus();
	}

	insertAtCursor(windowId: string, snippet: string): void {
		const doc = this.docs[windowId];
		if (!doc) return;

		const el = doc.textareaEl;
		if (!el) {
			doc.text += snippet;
			this.updateCursor(windowId, doc.text.length);
			return;
		}

		const start = el.selectionStart ?? doc.text.length;
		const end = el.selectionEnd ?? start;
		doc.text = doc.text.slice(0, start) + snippet + doc.text.slice(end);
		const nextPos = start + snippet.length;
		this.updateCursor(windowId, nextPos);

		queueMicrotask(() => {
			el.focus();
			el.setSelectionRange(nextPos, nextPos);
		});
	}

	selectAll(windowId: string): void {
		const doc = this.docs[windowId];
		const el = doc?.textareaEl;
		if (!el) return;
		el.focus();
		el.setSelectionRange(0, doc.text.length);
	}

	downloadDocument(windowId: string, filename = 'Untitled.txt'): void {
		const doc = this.docs[windowId];
		if (!doc || typeof document === 'undefined') return;

		const blob = new Blob([doc.text], { type: 'text/plain;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		document.body.appendChild(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);
	}
}

export const notepadStore = new NotepadStore();
