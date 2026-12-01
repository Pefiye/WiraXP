import type { CareerTrack, StationNode, TrackId } from './roadmapEngine';

interface StationEnOverride {
	objective: string;
	howToPlay: string[];
	hint: string;
	verifyButtonLabel?: string;
	pipelineSlots?: Array<{ title: string; placeholder: string }>;
	httpGates?: Array<{ code: string; desc: string }>;
	httpScenarios?: Array<{ id: string; prompt: string }>;
}

interface TrackEnOverride {
	subtitle: string;
	description: string;
	stations: Record<string, StationEnOverride>;
}

export const TRACK_EN_OVERRIDES: Record<TrackId, TrackEnOverride> = {
	frontend: {
		subtitle: 'Interfaces, browser & modern web',
		description: '10 missions from HTTP basics, HTML/CSS, Git, Async JS, to Production Deploy!',
		stations: {
			'fe-1': {
				objective:
					'Route 3 incoming data packets from the browser to the right HTTP Status Code gate!',
				howToPlay: [
					'Read the request condition in the dark "INCOMING PACKET" box.',
					'Click one of the green gate buttons below (200 OK, 404, or 500).',
					'Clear all 3 packets to unlock Station #02!'
				],
				hint: '200 OK = page found, 404 Not Found = page missing, 500 = server crash.',
				verifyButtonLabel: 'Complete All Packets Above',
				httpGates: [
					{ code: '200', desc: 'Success / File found' },
					{ code: '404', desc: 'Page does not exist' },
					{ code: '500', desc: 'Server encountered a crash' }
				],
				httpScenarios: [
					{ id: 'fe1-s1', prompt: 'Webserver successfully found the index.html file!' },
					{ id: 'fe1-s2', prompt: 'Secret page /secret-egg.html was not found!' },
					{ id: 'fe1-s3', prompt: 'Runtime crash occurred while rendering a server component!' }
				]
			},
			'fe-2': {
				objective:
					'Arrange the semantic HTML5 tag skeleton from the top of the page down to the bottom footer!',
				howToPlay: [
					'Click the HTML5 tags below to order the web page structure.',
					'Start with top navigation (<header>), core content (<main>), then closing (<footer>).',
					'Click "Verify HTML Tree" to validate.'
				],
				hint: 'Web page structure order: <header> -> <main> -> <footer>.',
				pipelineSlots: [
					{ title: '1. Top Navigation', placeholder: 'Click top opening tag' },
					{ title: '2. Primary Content', placeholder: 'Click main content tag' },
					{ title: '3. Bottom Copyright', placeholder: 'Click bottom closing tag' }
				]
			},
			'fe-3': {
				objective:
					'Adjust justify-content and align-items so the golden egg crate lands right in the center of the TARGET ZONE!',
				howToPlay: [
					'Click justify-content buttons to move the crate horizontally.',
					'Click align-items buttons to move the crate vertically.',
					'Once the crate is centered in the target box, click "Lock Layout".'
				],
				hint: 'Select "center" for justify-content and "center" for align-items.'
			},
			'fe-4': {
				objective:
					'Arrange the 3 Git terminal command cards to push code changes from your laptop to GitHub!',
				howToPlay: [
					'Click command cards below to fill Slots 1 through 3.',
					'Order from staging (add), save snapshot (commit), then upload (push).',
					'Click the green "Verify Pipeline" button.'
				],
				hint: 'Standard Git flow: git add . -> git commit -m "..." -> git push origin main.',
				pipelineSlots: [
					{ title: '1. Staging Area', placeholder: 'Click stage 1 command' },
					{ title: '2. Local Commit', placeholder: 'Click stage 2 command' },
					{ title: '3. Remote Cloud', placeholder: 'Click stage 3 command' }
				]
			},
			'fe-5': {
				objective:
					'ACT I MID-BOSS: Handle 3 API responses from the backend when the web app fetches data!',
				howToPlay: [
					'Analyze the API endpoint response in the dark box.',
					'Pick the matching status code (200 JSON OK, 400 Bad Request, or 429 Too Many Requests).',
					'Defeat the Mid-Boss to unlock Act II (Stations #06–#10)!'
				],
				hint: '200 = valid payload, 400 = malformed JSON, 429 = spam requests exceeding limit.',
				verifyButtonLabel: 'Complete All Packets Above',
				httpGates: [
					{ code: '200', desc: 'Valid JSON data received' },
					{ code: '400', desc: 'Malformed client input parameters' },
					{ code: '429', desc: 'Too many requests/sec' }
				],
				httpScenarios: [
					{ id: 'fe5-s1', prompt: 'Endpoint returned the player leaderboard array in JSON!' },
					{ id: 'fe5-s2', prompt: 'Form sent an empty email field to the registration endpoint!' },
					{ id: 'fe5-s3', prompt: 'Bot script clicked the submit button 500 times in 1 second!' }
				]
			},
			'fe-6': {
				objective:
					'Order the asynchronous data-fetching stages in JavaScript until it renders on screen!',
				howToPlay: [
					'Call the network first (fetch), parse stream to JSON (await res.json), then render to DOM.',
					'Click the code cards below in order.',
					'Click "Run Async Flow" to verify.'
				],
				hint: 'Fetch API order: fetch(...) -> await res.json() -> renderEggUI(data).',
				pipelineSlots: [
					{ title: '1. Network Request', placeholder: 'Click async step 1' },
					{ title: '2. Parse JSON Body', placeholder: 'Click async step 2' },
					{ title: '3. Update DOM View', placeholder: 'Click async step 3' }
				]
			},
			'fe-7': {
				objective:
					'Position the alert notification in the top-right corner of the screen so it does not cover main content!',
				howToPlay: [
					'Adjust justify-content and align-items until TOAST_ALERT enters the TARGET ZONE.',
					'The target is in the top-right corner.',
					'Click "Pin Notification" when aligned.'
				],
				hint: 'Top-right corner requires justify-content: flex-end and align-items: flex-start.'
			},
			'fe-8': {
				objective:
					'Arrange the lifecycle order of a modern component (Svelte/React) during browser hydration!',
				howToPlay: [
					'Initialize reactive state first, bind DOM event listeners, then run side effects.',
					'Click the cards below in order.',
					'Click "Hydrate Component".'
				],
				hint: 'Order: initReactiveState() -> hydrateDomEvents() -> runMountEffects().',
				pipelineSlots: [
					{ title: '1. State Allocation', placeholder: 'Click runtime stage 1' },
					{ title: '2. Event Binding', placeholder: 'Click runtime stage 2' },
					{ title: '3. Effect Execution', placeholder: 'Click runtime stage 3' }
				]
			},
			'fe-9': {
				objective:
					'Evaluate 3 browser security & token authentication policy scenarios before final release!',
				howToPlay: [
					'Read the browser security log in the dark box.',
					'Pick the right status response (200 Preflight OK, 401 Session Expired, or 403 CORS Blocked).',
					'Finish all 3 checks to unlock the Final Boss!'
				],
				hint: '200 = origin allowed, 401 = expired token, 403 = foreign domain blocked by CORS.',
				verifyButtonLabel: 'Complete All Packets Above',
				httpGates: [
					{ code: '200', desc: 'Access-Control headers valid' },
					{ code: '401', desc: 'Login session has expired' },
					{ code: '403', desc: 'Domain not listed in whitelist' }
				],
				httpScenarios: [
					{ id: 'fe9-s1', prompt: 'Official domain wiraxp.vercel.app passed preflight check!' },
					{ id: 'fe9-s2', prompt: 'User JWT Bearer token has passed its expiration time!' },
					{ id: 'fe9-s3', prompt: 'Suspicious site evil-clone.xyz is trying to steal API data!' }
				]
			},
			'fe-10': {
				objective:
					'FINAL BOSS: Arrange the production release pipeline safely to ship WiraXP and crack the Golden Egg!',
				howToPlay: [
					'Run type & lint checks first (check), compile production bundle (build), then deploy to cloud.',
					'Click command cards below to fill Slots 1 through 3.',
					'Press "Launch & Crack Egg" to complete the Frontend track!'
				],
				hint: 'Release order: npm run check -> npm run build -> vercel --prod.',
				pipelineSlots: [
					{ title: '1. Type & Lint Check', placeholder: 'Click release command 1' },
					{ title: '2. Production Bundle', placeholder: 'Click release command 2' },
					{ title: '3. Cloud Edge Deploy', placeholder: 'Click release command 3' }
				]
			}
		}
	},
	backend: {
		subtitle: 'APIs, databases & distributed systems',
		description:
			'10 missions on REST API architecture, SQL, Redis Cache, ACID Transactions, to Cloud Release!',
		stations: {
			'be-1': {
				objective:
					'Determine the right REST API status code for the following 3 endpoint security scenarios!',
				howToPlay: [
					'Read the API scenario in the dark box above.',
					'Click the right response code (201 Created, 401 Unauthorized, or 403 Forbidden).',
					'Finish 3 requests to unlock Station #02!'
				],
				hint: '201 = resource created, 401 = not logged in/missing token, 403 = access denied.',
				verifyButtonLabel: 'Complete All Packets Above',
				httpGates: [
					{ code: '201', desc: 'New resource saved' },
					{ code: '401', desc: 'Token not included' },
					{ code: '403', desc: 'Role not permitted' }
				],
				httpScenarios: [
					{ id: 'be1-s1', prompt: 'New player score was successfully saved to the database!' },
					{ id: 'be1-s2', prompt: 'Incoming request has no Authorization token header!' },
					{ id: 'be1-s3', prompt: 'Regular user tried to access an Admin-only endpoint!' }
				]
			},
			'be-2': {
				objective:
					'Arrange the SQL command clauses in the right structure to fetch the secret key from the table!',
				howToPlay: [
					'Click SQL clause cards below to fill Slots 1 through 3.',
					'Pick columns first (SELECT), specify the table (FROM), then filter rows (WHERE).',
					'Click "Execute Query" to run.'
				],
				hint: 'Basic SQL structure: SELECT ... -> FROM ... -> WHERE ...',
				pipelineSlots: [
					{ title: '1. Target Columns', placeholder: 'Click SQL clause 1' },
					{ title: '2. Source Table', placeholder: 'Click SQL clause 2' },
					{ title: '3. Filter Condition', placeholder: 'Click SQL clause 3' }
				]
			},
			'be-3': {
				objective:
					'Order the server middleware chain so requests are filtered before hitting the business controller!',
				howToPlay: [
					'Block spammers first (rateLimiter), verify identity (verifyJwt), then run controller.',
					'Click middleware cards below in execution order.',
					'Click "Mount Pipeline".'
				],
				hint: 'Safe order: rateLimiter() -> verifyJwtToken() -> createScoreController().',
				pipelineSlots: [
					{ title: '1. Traffic Guard', placeholder: 'Click middleware 1' },
					{ title: '2. Auth Verification', placeholder: 'Click middleware 2' },
					{ title: '3. Business Handler', placeholder: 'Click handler 3' }
				]
			},
			'be-4': {
				objective:
					'Route the priority message packet to the bottom-right corner toward the worker recovery node!',
				howToPlay: [
					'Adjust justify-content and align-items until MSG_QUEUE enters the TARGET ZONE.',
					'Notice the target box is in the bottom-right corner.',
					'Click "Sync Worker" when aligned.'
				],
				hint: 'Set justify-content: flex-end and align-items: flex-end.'
			},
			'be-5': {
				objective:
					'ACT I MID-BOSS: Arrange the atomic ACID database transaction so score balances & vaults never corrupt!',
				howToPlay: [
					'Open transaction first (BEGIN), mutate vault data (UPDATE), then save permanently (COMMIT).',
					'Click the cards below in order.',
					'Press "Commit Transaction" to unlock Act II!'
				],
				hint: 'ACID order: BEGIN TRANSACTION; -> UPDATE vaults ... -> COMMIT;',
				pipelineSlots: [
					{ title: '1. Open Transaction', placeholder: 'Click ACID step 1' },
					{ title: '2. Mutate Ledger', placeholder: 'Click ACID step 2' },
					{ title: '3. Persist Changes', placeholder: 'Click ACID step 3' }
				]
			},
			'be-6': {
				objective:
					'Arrange the Cache-Aside pattern on a cache miss so subsequent queries run in milliseconds!',
				howToPlay: [
					'Check Redis first (GET), query PostgreSQL if empty (SELECT), then store in Redis (SETEX).',
					'Click command cards below in order.',
					'Click "Warm Cache".'
				],
				hint: 'Cache-Aside order: redis.get() -> db.query() -> redis.setex().',
				pipelineSlots: [
					{ title: '1. Check Memory Cache', placeholder: 'Click cache step 1' },
					{ title: '2. Fallback DB Query', placeholder: 'Click cache step 2' },
					{ title: '3. Populate TTL Key', placeholder: 'Click cache step 3' }
				]
			},
			'be-7': {
				objective:
					'Validate 3 incoming webhook events so duplicate payments / scores are never processed twice!',
				howToPlay: [
					'Read the webhook event log in the dark box.',
					'Pick the matching HTTP status (200 Processed, 409 Duplicate Event, or 422 Invalid HMAC).',
					'Finish 3 events to advance to Station #08!'
				],
				hint: '200 = new event succeeded, 409 = event ID already processed, 422 = forged HMAC signature.',
				verifyButtonLabel: 'Complete All Packets Above',
				httpGates: [
					{ code: '200', desc: 'Valid signature & new event' },
					{ code: '409', desc: 'Duplicate idempotency key' },
					{ code: '422', desc: 'HMAC signature mismatch' }
				],
				httpScenarios: [
					{ id: 'be7-s1', prompt: 'Webhook event_991 with valid HMAC received for the first time!' },
					{ id: 'be7-s2', prompt: 'Automatic retry resent event_991 which is already recorded!' },
					{ id: 'be7-s3', prompt: 'Webhook payload has a corrupted X-Hub-Signature header!' }
				]
			},
			'be-8': {
				objective:
					'Move the primary data partition to the bottom-center node to balance cluster load!',
				howToPlay: [
					'Adjust justify-content and align-items until SHARD_04 enters the TARGET ZONE.',
					'The target is at the bottom-center.',
					'Click "Rebalance Shard".'
				],
				hint: 'Set justify-content: center and align-items: flex-end.'
			},
			'be-9': {
				objective:
					'Arrange the expand-and-contract strategy so production table column migration does not lock user traffic!',
				howToPlay: [
					'Add nullable column first (ADD COLUMN), backfill old rows (BACKFILL), then enforce NOT NULL.',
					'Click migration cards below in safe order.',
					'Click "Verify Migration".'
				],
				hint: 'Safe order: ADD COLUMN nullable -> BACKFILL data -> SET NOT NULL.',
				pipelineSlots: [
					{ title: '1. Expand Schema', placeholder: 'Click migration step 1' },
					{ title: '2. Backfill Rows', placeholder: 'Click migration step 2' },
					{ title: '3. Lock Constraint', placeholder: 'Click migration step 3' }
				]
			},
			'be-10': {
				objective:
					'FINAL BOSS: Run integration tests, schema migration, and reload the API cluster without dropping active connections!',
				howToPlay: [
					'Run integration tests first, deploy DB migrations, then reload PM2 workers.',
					'Click the cards below in order.',
					'Press "Release & Crack Egg" to complete the Backend track!'
				],
				hint: 'Backend release order: npm run test:api -> prisma migrate deploy -> pm2 reload api.',
				pipelineSlots: [
					{ title: '1. Integration Suite', placeholder: 'Click release command 1' },
					{ title: '2. Schema Migration', placeholder: 'Click release command 2' },
					{ title: '3. Graceful Reload', placeholder: 'Click release command 3' }
				]
			}
		}
	},
	devops: {
		subtitle: 'Containers, cloud & automation',
		description:
			'10 missions on Docker, Load Balancer, Terraform, Canary CI/CD, Secret Vault, to Global Rollout!',
		stations: {
			'do-1': {
				objective:
					'Arrange the Dockerfile instructions in the right layer order to build a Node.js container!',
				howToPlay: [
					'Set base image first (FROM), copy code (COPY), then run server (CMD).',
					'Click instruction cards below to fill Slots 1 through 3.',
					'Click "Build Image" to verify.'
				],
				hint: 'Dockerfile order: FROM node:20-alpine -> COPY . /app -> CMD ["node", "server.js"]',
				pipelineSlots: [
					{ title: '1. Base Image', placeholder: 'Click Dockerfile layer 1' },
					{ title: '2. App Source', placeholder: 'Click Dockerfile layer 2' },
					{ title: '3. Entry Command', placeholder: 'Click Dockerfile layer 3' }
				]
			},
			'do-2': {
				objective:
					'Classify 3 container health-check probe signals from the reverse proxy!',
				howToPlay: [
					'Read the pod status report in the dark box above.',
					'Click the right HTTP status (200 Healthy, 502 Bad Gateway, or 503 Unavailable).',
					'Complete 3 checks to advance to Station #03!'
				],
				hint: '200 = healthy pod, 502 = upstream error, 503 = server full/maintenance.',
				verifyButtonLabel: 'Complete All Packets Above',
				httpGates: [
					{ code: '200', desc: 'Pod responding normally' },
					{ code: '502', desc: 'Corrupted upstream response' },
					{ code: '503', desc: 'Cluster capacity full' }
				],
				httpScenarios: [
					{ id: 'do2-s1', prompt: 'Container pod responded normally to /healthz heartbeat!' },
					{ id: 'do2-s2', prompt: 'Nginx received a corrupted response from upstream service!' },
					{ id: 'do2-s3', prompt: 'Cluster is mid rolling-update and capacity is full!' }
				]
			},
			'do-3': {
				objective:
					'Schedule the Egg Pod into the primary availability zone in the top-right corner!',
				howToPlay: [
					'Adjust justify-content and align-items until EGG_POD enters the TARGET ZONE.',
					'The target is in the top-right corner.',
					'Click "Apply Manifest" once positioned.'
				],
				hint: 'Set justify-content: flex-end and align-items: flex-start.'
			},
			'do-4': {
				objective:
					'Arrange the Terraform workflow to declaratively provision VPC networking and cloud servers!',
				howToPlay: [
					'Initialize providers first (init), preview changes (plan), then apply to cloud (apply).',
					'Click Terraform command cards below in order.',
					'Click "Provision Cloud".'
				],
				hint: 'Terraform order: terraform init -> terraform plan -> terraform apply.',
				pipelineSlots: [
					{ title: '1. Provider Setup', placeholder: 'Click IaC command 1' },
					{ title: '2. Execution Diff', placeholder: 'Click IaC command 2' },
					{ title: '3. Apply Resources', placeholder: 'Click IaC command 3' }
				]
			},
			'do-5': {
				objective:
					'ACT I MID-BOSS: Automate testing, container image publishing, and cluster deployment restart!',
				howToPlay: [
					'Run unit tests first, push image to registry, then restart Kubernetes deployment.',
					'Click CI/CD stage cards below in order.',
					'Click "Trigger Canary" to unlock Act II!'
				],
				hint: 'CI/CD order: npx vitest run -> docker push ... -> kubectl rollout restart ...',
				pipelineSlots: [
					{ title: '1. CI Test Gate', placeholder: 'Click CI/CD stage 1' },
					{ title: '2. Registry Push', placeholder: 'Click CI/CD stage 2' },
					{ title: '3. Cluster Rollout', placeholder: 'Click CI/CD stage 3' }
				]
			},
			'do-6': {
				objective:
					'Handle 3 network traffic scenarios on the Edge Ingress Gateway & TLS certificates!',
				howToPlay: [
					'Read the Ingress connection log in the dark box.',
					'Pick the right status response (200 TLS Handshake OK, 301 Redirect HTTPS, or 504 Gateway Timeout).',
					'Complete 3 scenarios to unlock Station #07!'
				],
				hint: '200 = SSL active, 301 = permanent HTTP to HTTPS redirect, 504 = backend too slow to respond.',
				verifyButtonLabel: 'Complete All Packets Above',
				httpGates: [
					{ code: '200', desc: 'SSL certificate valid & secure' },
					{ code: '301', desc: 'Permanent redirect port 80 -> 443' },
					{ code: '504', desc: 'Upstream exceeded timeout' }
				],
				httpScenarios: [
					{ id: 'do6-s1', prompt: 'TLS 1.3 encrypted HTTPS connection established!' },
					{ id: 'do6-s2', prompt: 'Visitor opened insecure http:// and is redirected to https://!' },
					{ id: 'do6-s3', prompt: 'Report worker did not respond to Ingress within 30 seconds!' }
				]
			},
			'do-7': {
				objective:
					'Inject secret credentials into Kubernetes without committing passwords into the Git repository!',
				howToPlay: [
					'Authenticate to Vault first, fetch API key secret, then create Kubernetes Secret.',
					'Click command cards below in order.',
					'Click "Inject Secrets".'
				],
				hint: 'Order: vault login -> vault kv get -> kubectl create secret.',
				pipelineSlots: [
					{ title: '1. OIDC Auth', placeholder: 'Click vault step 1' },
					{ title: '2. Fetch Secret', placeholder: 'Click vault step 2' },
					{ title: '3. Bind K8s Secret', placeholder: 'Click vault step 3' }
				]
			},
			'do-8': {
				objective:
					'Route the failover control center to the center hub (dead-center) to balance inter-region latency!',
				howToPlay: [
					'Adjust justify-content and align-items until CORE_HUB lands centered in the TARGET ZONE.',
					'Click "Lock Failover Hub".'
				],
				hint: 'Set justify-content: center and align-items: center.'
			},
			'do-9': {
				objective:
					'Arrange the Site Reliability Engineering (SRE) procedure when a sudden traffic spike is detected!',
				howToPlay: [
					'Catch metric alert first, trace bottleneck via distributed tracing, then scale up replicas.',
					'Click SRE action cards below in order.',
					'Click "Resolve Incident".'
				],
				hint: 'SRE order: PROMETHEUS_ALERT -> TRACE_BOTTLENECK -> AUTOSCALE_REPLICAS.',
				pipelineSlots: [
					{ title: '1. Metric Alerting', placeholder: 'Click SRE step 1' },
					{ title: '2. Distributed Trace', placeholder: 'Click SRE step 2' },
					{ title: '3. Horizontal Scale', placeholder: 'Click SRE step 3' }
				]
			},
			'do-10': {
				objective:
					'FINAL BOSS: Scan image vulnerabilities, run Helm atomic upgrade, and verify production smoke test!',
				howToPlay: [
					'Scan container security first (trivy), deploy via Helm atomic, then test live endpoint (curl).',
					'Click the cards below in order.',
					'Press "Launch & Crack Egg" to complete the DevOps track!'
				],
				hint: 'Cloud release order: trivy image -> helm upgrade --atomic -> curl -f /health.',
				pipelineSlots: [
					{ title: '1. Security Scan', placeholder: 'Click final step 1' },
					{ title: '2. Atomic Helm Release', placeholder: 'Click final step 2' },
					{ title: '3. Live Smoke Check', placeholder: 'Click final step 3' }
				]
			}
		}
	}
};

function applyStationEnOverride(station: StationNode, override?: StationEnOverride): StationNode {
	if (!override) return station;
	return {
		...station,
		objective: override.objective,
		howToPlay: override.howToPlay,
		hint: override.hint,
		verifyButtonLabel: override.verifyButtonLabel ?? station.verifyButtonLabel,
		pipelineSlots: station.pipelineSlots?.map((slot, idx) => ({
			...slot,
			title: override.pipelineSlots?.[idx]?.title ?? slot.title,
			placeholder: override.pipelineSlots?.[idx]?.placeholder ?? slot.placeholder
		})),
		httpGates: station.httpGates?.map((gate) => {
			const gateOverride = override.httpGates?.find((g) => g.code === gate.code);
			return gateOverride ? { ...gate, desc: gateOverride.desc } : gate;
		}),
		httpScenarios: station.httpScenarios?.map((scenario) => {
			const scOverride = override.httpScenarios?.find((s) => s.id === scenario.id);
			return scOverride ? { ...scenario, prompt: scOverride.prompt } : scenario;
		})
	};
}

export function localizeCareerTracks(
	tracks: CareerTrack[],
	locale: 'en' | 'id'
): CareerTrack[] {
	if (locale === 'id') return tracks;
	return tracks.map((track) => {
		const ov = TRACK_EN_OVERRIDES[track.id];
		if (!ov) return track;
		return {
			...track,
			subtitle: ov.subtitle,
			description: ov.description,
			stations: track.stations.map((st) => applyStationEnOverride(st, ov.stations[st.id]))
		};
	});
}
