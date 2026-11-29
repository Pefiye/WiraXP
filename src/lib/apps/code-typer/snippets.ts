import type { CodeTyperSnippet } from './types';

export const CODE_TYPER_SNIPPETS: CodeTyperSnippet[] = [
	// JavaScript - Novice
	{
		id: 'js-novice-sum',
		language: 'JavaScript',
		difficulty: 'Novice',
		code: `function sum(a, b) {\n\treturn a + b;\n}\n\nconsole.log(sum(2, 3));`,
		breakdown:
			'Defines a simple function that adds two numbers and returns the result. console.log prints the returned value (5) to the console.'
	},
	{
		id: 'js-novice-filter',
		language: 'JavaScript',
		difficulty: 'Novice',
		code: `const nums = [1, 2, 3, 4];\nconst even = nums.filter((n) => n % 2 === 0);\nconsole.log(even);`,
		breakdown:
			'Uses Array.prototype.filter to keep only values that pass a test. The callback returns true for even numbers, so the result is [2, 4].'
	},
	// JavaScript - Intermediate
	{
		id: 'js-intermediate-reduce',
		language: 'JavaScript',
		difficulty: 'Intermediate',
		code: `const cart = [\n\t{ item: 'Pen', price: 2 },\n\t{ item: 'Book', price: 12 }\n];\n\nconst total = cart.reduce((sum, entry) => {\n\treturn sum + entry.price;\n}, 0);\n\nconsole.log(total);`,
		breakdown:
			'Array.prototype.reduce walks an array and accumulates a single value. Here it starts at 0 and adds each entry.price, producing the cart total (14).'
	},
	{
		id: 'js-intermediate-async',
		language: 'JavaScript',
		difficulty: 'Intermediate',
		code: `async function loadUser(id) {\n\tconst response = await fetch(\`/api/users/\${id}\`);\n\tif (!response.ok) {\n\t\tthrow new Error('Request failed');\n\t}\n\treturn response.json();\n}`,
		breakdown:
			'async/await makes Promise-based code read sequentially. fetch returns a Promise; await pauses until it resolves. The function throws on non-OK HTTP status and otherwise returns parsed JSON.'
	},
	// JavaScript - Hardcore
	{
		id: 'js-hardcore-debounce',
		language: 'JavaScript',
		difficulty: 'Hardcore',
		code: `export function debounce(fn, delay = 250) {\n\tlet timerId;\n\treturn (...args) => {\n\t\tclearTimeout(timerId);\n\t\ttimerId = setTimeout(() => {\n\t\t\tfn(...args);\n\t\t}, delay);\n\t};\n}`,
		breakdown:
			'debounce returns a wrapper that delays invoking fn until calls stop for delay ms. clearTimeout cancels the previous pending timer, so only the last call in a burst runs.'
	},
	{
		id: 'js-hardcore-memo',
		language: 'JavaScript',
		difficulty: 'Hardcore',
		code: `function memoize(fn) {\n\tconst cache = new Map();\n\treturn (key) => {\n\t\tif (cache.has(key)) return cache.get(key);\n\t\tconst value = fn(key);\n\t\tcache.set(key, value);\n\t\treturn value;\n\t};\n}`,
		breakdown:
			'memoize caches function results by key in a Map. On a cache hit it returns the stored value, avoiding recomputation; on miss it computes, stores, and returns the value.'
	},

	// Python - Novice
	{
		id: 'py-novice-sum',
		language: 'Python',
		difficulty: 'Novice',
		code: `def greet(name):\n\treturn f"Hello, {name}!"\n\nprint(greet("Wira"))`,
		breakdown:
			'Defines a function that formats a greeting using an f-string, which interpolates expressions inside {}. print outputs the returned string.'
	},
	{
		id: 'py-novice-list',
		language: 'Python',
		difficulty: 'Novice',
		code: `nums = [1, 2, 3, 4]\nsquares = [n * n for n in nums]\nprint(squares)`,
		breakdown:
			'A list comprehension builds a new list by applying an expression to each item. Here it squares every number, producing [1, 4, 9, 16].'
	},
	// Python - Intermediate
	{
		id: 'py-intermediate-dict',
		language: 'Python',
		difficulty: 'Intermediate',
		code: `from collections import Counter\n\nwords = ["ai", "code", "ai", "test"]\ncounts = Counter(words)\nprint(counts["ai"])`,
		breakdown:
			'collections.Counter tallies hashable items into a dict-like mapping of item to count. counts["ai"] returns 2 because "ai" appears twice.'
	},
	{
		id: 'py-intermediate-file',
		language: 'Python',
		difficulty: 'Intermediate',
		code: `from pathlib import Path\n\npath = Path("notes.txt")\ntext = path.read_text(encoding="utf-8")\nlines = [line.strip() for line in text.splitlines()]\nprint(len(lines))`,
		breakdown:
			'pathlib.Path provides an object-oriented file API. read_text reads the whole file, splitlines splits on line breaks, and the comprehension strips whitespace from each line.'
	},
	// Python - Hardcore
	{
		id: 'py-hardcore-decorator',
		language: 'Python',
		difficulty: 'Hardcore',
		code: `from functools import wraps\n\ndef retry(times):\n\tdef decorator(fn):\n\t\t@wraps(fn)\n\t\tdef wrapper(*args, **kwargs):\n\t\t\tfor attempt in range(times):\n\t\t\t\ttry:\n\t\t\t\t\treturn fn(*args, **kwargs)\n\t\t\t\texcept Exception:\n\t\t\t\t\tif attempt == times - 1:\n\t\t\t\t\t\traise\n\t\treturn wrapper\n\treturn decorator`,
		breakdown:
			'A parameterized decorator returns a decorator that wraps a function. It retries the function up to times; on the last failure it re-raises the exception. functools.wraps preserves the original function metadata.'
	},
	{
		id: 'py-hardcore-dataclass',
		language: 'Python',
		difficulty: 'Hardcore',
		code: `from dataclasses import dataclass, field\n\n@dataclass\nclass Metrics:\n\twpm: float\n\taccuracy: float\n\ttags: list[str] = field(default_factory=list)\n\n\t@property\n\tdef score(self) -> int:\n\t\treturn round(self.wpm * self.accuracy / 100)`,
		breakdown:
			'@dataclass auto-generates __init__ and other methods. field(default_factory=list) avoids sharing one mutable list across instances. The score property computes a derived value on access.'
	},

	// C++ - Novice
	{
		id: 'cpp-novice-sum',
		language: 'C++',
		difficulty: 'Novice',
		code: `#include <iostream>\n\nint add(int a, int b) {\n\treturn a + b;\n}\n\nint main() {\n\tstd::cout << add(2, 3) << std::endl;\n\treturn 0;\n}`,
		breakdown:
			'Defines a function that returns the sum of two ints. main is the program entry point; std::cout writes to standard output and std::endl inserts a newline and flushes.'
	},
	{
		id: 'cpp-novice-vector',
		language: 'C++',
		difficulty: 'Novice',
		code: `#include <iostream>\n#include <vector>\n\nint main() {\n\tstd::vector<int> nums = {1, 2, 3};\n\tfor (int n : nums) {\n\t\tstd::cout << n << " ";\n\t}\n\treturn 0;\n}`,
		breakdown:
			'std::vector is a dynamic array. The range-based for loop iterates over each element by value, printing them separated by spaces.'
	},
	// C++ - Intermediate
	{
		id: 'cpp-intermediate-map',
		language: 'C++',
		difficulty: 'Intermediate',
		code: `#include <iostream>\n#include <map>\n#include <string>\n\nint main() {\n\tstd::map<std::string, int> score;\n\tscore["alice"] = 120;\n\tscore["bob"] = 95;\n\tfor (const auto& [name, value] : score) {\n\t\tstd::cout << name << ": " << value << "\\n";\n\t}\n}`,
		breakdown:
			'std::map stores sorted key-value pairs. Structured bindings (auto& [name, value]) unpack each pair during iteration, giving readable access to key and mapped value.'
	},
	{
		id: 'cpp-intermediate-template',
		language: 'C++',
		difficulty: 'Intermediate',
		code: `#include <iostream>\n\ntemplate <typename T>\nT clampValue(T value, T low, T high) {\n\tif (value < low) return low;\n\tif (value > high) return high;\n\treturn value;\n}\n\nint main() {\n\tstd::cout << clampValue(15, 0, 10);\n}`,
		breakdown:
			'A function template lets one definition work for multiple types. clampValue constrains value to [low, high]; here it returns 10 for an input of 15.'
	},
	// C++ - Hardcore
	{
		id: 'cpp-hardcore-raii',
		language: 'C++',
		difficulty: 'Hardcore',
		code: `#include <memory>\n#include <iostream>\n\nstruct Buffer {\n\tBuffer() { std::cout << "acquire\\n"; }\n\t~Buffer() { std::cout << "release\\n"; }\n};\n\nint main() {\n\tauto buf = std::make_unique<Buffer>();\n\tstd::cout << "work\\n";\n}`,
		breakdown:
			'RAII ties resource lifetime to object lifetime. std::unique_ptr owns the Buffer and deletes it when buf goes out of scope, so the destructor runs and releases the resource automatically.'
	},
	{
		id: 'cpp-hardcore-algorithm',
		language: 'C++',
		difficulty: 'Hardcore',
		code: `#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n\tstd::vector<int> nums = {5, 1, 4, 2};\n\tstd::sort(nums.begin(), nums.end());\n\tauto it = std::find(nums.begin(), nums.end(), 4);\n\tstd::cout << (it != nums.end());\n}`,
		breakdown:
			'std::sort reorders a range in-place using iterators. std::find performs a linear search and returns an iterator to the match or end() if not found.'
	},

	// SQL - Novice
	{
		id: 'sql-novice-select',
		language: 'SQL',
		difficulty: 'Novice',
		code: `SELECT id, email\nFROM users\nWHERE active = TRUE\nORDER BY id DESC;`,
		breakdown:
			'SELECT chooses columns, FROM identifies the table, WHERE filters rows, and ORDER BY sorts the result set. DESC sorts ids from highest to lowest.'
	},
	{
		id: 'sql-novice-insert',
		language: 'SQL',
		difficulty: 'Novice',
		code: `INSERT INTO users (email, active)\nVALUES ('dev@wiraxp.local', TRUE);`,
		breakdown:
			'INSERT INTO adds a new row. The column list specifies which fields receive values, and VALUES provides the corresponding data for that row.'
	},
	// SQL - Intermediate
	{
		id: 'sql-intermediate-join',
		language: 'SQL',
		difficulty: 'Intermediate',
		code: `SELECT u.email, COUNT(o.id) AS order_count\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nGROUP BY u.email\nORDER BY order_count DESC;`,
		breakdown:
			'LEFT JOIN keeps every user even without orders. COUNT(o.id) counts matching orders per user, GROUP BY aggregates by email, and ORDER BY ranks users by order count.'
	},
	{
		id: 'sql-intermediate-update',
		language: 'SQL',
		difficulty: 'Intermediate',
		code: `UPDATE users\nSET active = FALSE,\n\tupdated_at = CURRENT_TIMESTAMP\nWHERE last_login < '2025-01-01';`,
		breakdown:
			'UPDATE modifies existing rows. SET assigns new values, and WHERE limits which rows change; without WHERE, every row in the table would be updated.'
	},
	// SQL - Hardcore
	{
		id: 'sql-hardcore-cte',
		language: 'SQL',
		difficulty: 'Hardcore',
		code: `WITH ranked AS (\n\tSELECT\n\t\tuser_id,\n\t\tSUM(total) AS spend,\n\t\tROW_NUMBER() OVER (ORDER BY SUM(total) DESC) AS rn\n\tFROM orders\n\tGROUP BY user_id\n)\nSELECT user_id, spend\nFROM ranked\nWHERE rn <= 5;`,
		breakdown:
			'A CTE (WITH ...) names a subquery for readability. ROW_NUMBER() is a window function that ranks rows without collapsing them like GROUP BY alone would; the outer query picks the top 5 spenders.'
	},
	{
		id: 'sql-hardcore-transaction',
		language: 'SQL',
		difficulty: 'Hardcore',
		code: `BEGIN;\nUPDATE accounts SET balance = balance - 50 WHERE id = 1;\nUPDATE accounts SET balance = balance + 50 WHERE id = 2;\nCOMMIT;`,
		breakdown:
			'A transaction groups statements into an atomic unit. Either both balance updates commit together, or a ROLLBACK would undo them, preserving consistency in a transfer.'
	},

	// HTML/CSS - Novice
	{
		id: 'html-novice-card',
		language: 'HTML/CSS',
		difficulty: 'Novice',
		code: `<div class="card">\n\t<h2>Hello</h2>\n\t<p>Welcome to WiraXP.</p>\n</div>`,
		breakdown:
			'Basic HTML structure: a div container with a class for styling, an h2 heading, and a p paragraph. Classes let CSS target and style elements.'
	},
	{
		id: 'html-novice-style',
		language: 'HTML/CSS',
		difficulty: 'Novice',
		code: `.card {\n\tpadding: 16px;\n\tborder-radius: 8px;\n\tbackground: #ffffff;\n}`,
		breakdown:
			'A CSS rule targets .card elements. padding adds inner spacing, border-radius rounds corners, and background sets the fill color.'
	},
	// HTML/CSS - Intermediate
	{
		id: 'html-intermediate-flex',
		language: 'HTML/CSS',
		difficulty: 'Intermediate',
		code: `.toolbar {\n\tdisplay: flex;\n\talign-items: center;\n\tjustify-content: space-between;\n\tgap: 8px;\n}`,
		breakdown:
			'Flexbox lays out children along one axis. align-items centers them vertically, justify-content distributes space between edges, and gap adds consistent spacing.'
	},
	{
		id: 'html-intermediate-grid',
		language: 'HTML/CSS',
		difficulty: 'Intermediate',
		code: `.grid {\n\tdisplay: grid;\n\tgrid-template-columns: repeat(3, 1fr);\n\tgap: 12px;\n}`,
		breakdown:
			'CSS Grid creates two-dimensional layouts. repeat(3, 1fr) makes three equal-width columns that share available space; gap sets row/column spacing.'
	},
	// HTML/CSS - Hardcore
	{
		id: 'html-hardcore-media',
		language: 'HTML/CSS',
		difficulty: 'Hardcore',
		code: `:root {\n\t--accent: #2563eb;\n}\n\n.button {\n\tcolor: white;\n\tbackground: var(--accent);\n}\n\n@media (max-width: 640px) {\n\t.button {\n\t\twidth: 100%;\n\t}\n}`,
		breakdown:
			'CSS custom properties (--accent) define reusable values accessed with var(). A media query applies styles conditionally when the viewport is 640px wide or less, enabling responsive design.'
	},
	{
		id: 'html-hardcore-selector',
		language: 'HTML/CSS',
		difficulty: 'Hardcore',
		code: `.menu > li:not(:last-child) {\n\tborder-bottom: 1px solid #d4d0c8;\n}\n\n.menu a:focus-visible {\n\toutline: 2px solid #0a246a;\n\toutline-offset: 2px;\n}`,
		breakdown:
			'The child combinator (>) targets direct li children, and :not(:last-child) excludes the final one to avoid a trailing border. :focus-visible styles keyboard focus without showing outlines on mouse clicks.'
	}
];

export function getSnippetsFor(
	language: CodeTyperSnippet['language'],
	difficulty: CodeTyperSnippet['difficulty']
): CodeTyperSnippet[] {
	return CODE_TYPER_SNIPPETS.filter(
		(snippet) => snippet.language === language && snippet.difficulty === difficulty
	);
}

export function pickSnippet(
	language: CodeTyperSnippet['language'],
	difficulty: CodeTyperSnippet['difficulty'],
	random: () => number = Math.random
): CodeTyperSnippet {
	const pool = getSnippetsFor(language, difficulty);
	if (pool.length === 0) {
		throw new Error(`No snippets for ${language}/${difficulty}`);
	}
	const index = Math.floor(random() * pool.length) % pool.length;
	return pool[index];
}
