// Counts likes and dislikes for the prompts on /support/analyze-with-ai, and
// keeps the prompts people share there.
// Votes are running totals only: no IP address, no visitor ID, no timestamps.
// A shared prompt is stored with its date and the name the sender typed, if any.
// Nothing here ever returns shared prompts; read them in the D1 dashboard.
// The visitor's own vote lives in their browser (support/prompt-votes.js), so
// someone determined can vote twice. Read the totals as a hint.
//
//   GET  /  -> { ok, counts: { "<prompt>": [up, down] } }
//   POST /  <- { prompt, from, to }   from and to: 1 like, -1 dislike, 0 none
//           -> { ok, counts: { "<prompt>": [up, down] } }
//   POST /prompts <- { prompt, credit, website }   website is a honeypot
//           -> { ok }

// The data-vote ids on the page. Add new ones here and deploy, or their votes
// are refused.
const PROMPTS = new Set([
    "overview", "sleep-factors", "test-a-fix", "worst-hours", "doctor",
    "recheck", "oximeter", "android-setup",
]);
const VOTES = new Set([1, 0, -1]);
const MAX_PROMPT = 4500;
const MAX_CREDIT = 80;
// Stops a script from filling the database. Delete old rows if it's ever reached.
const MAX_SHARED = 5000;

export default {
    async fetch(request, env) {
        const cors = {
            "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Max-Age": "86400",
            "Vary": "Origin",
        };
        if (request.method === "OPTIONS") {
            return new Response(null, { status: 204, headers: cors });
        }
        if (request.method === "GET" && new URL(request.url).pathname === "/robots.txt") {
            return new Response("User-agent: *\nDisallow: /\n", {
                headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
        }

        try {
            if (request.method === "GET") {
                const { results } = await env.DB.prepare("SELECT prompt, up, down FROM votes").all();
                return json({ ok: true, counts: Object.fromEntries(results.map((r) => [r.prompt, [r.up, r.down]])) }, 200, cors);
            }
            if (request.method !== "POST") return json({ ok: false, error: "method" }, 405, cors);
            if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) {
                return json({ ok: false, error: "origin" }, 403, cors);
            }
            const sharing = new URL(request.url).pathname === "/prompts";
            if (Number(request.headers.get("Content-Length") || 0) > (sharing ? 40_000 : 500)) {
                return json({ ok: false, error: "invalid" }, 413, cors);
            }

            const body = await request.json().catch(() => null);
            if (sharing) return await share(body, env, cors);
            if (!body || !PROMPTS.has(body.prompt) || !VOTES.has(body.from) || !VOTES.has(body.to) || body.from === body.to) {
                return json({ ok: false, error: "invalid" }, 400, cors);
            }
            const up = (body.to === 1) - (body.from === 1);
            const down = (body.to === -1) - (body.from === -1);
            // One statement, so two people voting at once both count.
            const row = await env.DB.prepare(
                `INSERT INTO votes (prompt, up, down) VALUES (?1, MAX(0, ?2), MAX(0, ?3))
                 ON CONFLICT (prompt) DO UPDATE SET up = MAX(0, up + ?2), down = MAX(0, down + ?3)
                 RETURNING up, down`
            ).bind(body.prompt, up, down).first();
            return json({ ok: true, counts: { [body.prompt]: [row.up, row.down] } }, 200, cors);
        } catch (err) {
            // Visible only in a live `wrangler tail`.
            console.error("votes failed:", err && err.message);
            return json({ ok: false, error: "server" }, 500, cors);
        }
    },
};

async function share(body, env, cors) {
    // Only bots fill the hidden field. Report success so they don't learn to skip it.
    if (body && body.website) return json({ ok: true }, 200, cors);
    const prompt = clean(body && body.prompt, MAX_PROMPT);
    const credit = clean(body && body.credit, MAX_CREDIT).replace(/\n/g, " ");
    if (prompt.length < 2) return json({ ok: false, error: "empty" }, 400, cors);
    const { meta } = await env.DB.prepare(
        "INSERT INTO shared_prompts (prompt, credit) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM shared_prompts) < ?3"
    ).bind(prompt, credit, MAX_SHARED).run();
    return meta.changes ? json({ ok: true }, 200, cors) : json({ ok: false, error: "full" }, 503, cors);
}

// Keeps line breaks and drops other control characters.
function clean(value, max) {
    if (typeof value !== "string") return "";
    return value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ").trim().slice(0, max);
}

function json(payload, status, headers) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
}
