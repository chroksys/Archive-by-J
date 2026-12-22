/* ==========================================================================
   ARCHIVE BY J — Vercel Serverless Function: POST /api/publish
   Commits updated data/content.json directly to GitHub so Vercel auto-deploys
   with zero external database.

   Required Vercel Environment Variables:
   - GITHUB_TOKEN  : Fine-grained PAT with Contents: Read & Write on this repo
   - GITHUB_OWNER  : GitHub username or org (e.g., "christianyemba")
   - GITHUB_REPO   : Repository name (e.g., "archive-by-j")
   - GITHUB_BRANCH : Optional branch name (defaults to "main")
   - PORTAL_SECRET : Secret passphrase Joyce enters once on /portal
   ========================================================================== */

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    GITHUB_TOKEN,
    GITHUB_OWNER,
    GITHUB_REPO,
    GITHUB_BRANCH = "main",
    PORTAL_SECRET
  } = process.env;

  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO || !PORTAL_SECRET) {
    return res.status(500).json({
      error: "Server environment variables are not configured yet (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, PORTAL_SECRET)."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { passphrase, content, message } = body;

    if (!passphrase || passphrase !== PORTAL_SECRET) {
      return res.status(401).json({ error: "Incorrect portal passphrase." });
    }

    if (!content || typeof content !== "object" || !Array.isArray(content.episodes)) {
      return res.status(400).json({ error: "Invalid content payload." });
    }

    const filePath = "data/content.json";
    const apiBase = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${filePath}`;
    const headers = {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "ArchiveByJ-Portal"
    };

    // 1. Fetch existing file SHA from GitHub
    const getResp = await fetch(`${apiBase}?ref=${encodeURIComponent(GITHUB_BRANCH)}`, { headers });
    let sha = undefined;
    if (getResp.ok) {
      const existing = await getResp.json();
      sha = existing.sha;
    } else if (getResp.status !== 404) {
      const errText = await getResp.text();
      return res.status(502).json({ error: `GitHub read failed: ${errText}` });
    }

    // 2. Commit updated content.json
    const formatted = JSON.stringify(content, null, 2) + "\n";
    const putResp = await fetch(apiBase, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: message || "portal: update Archive by J content",
        content: Buffer.from(formatted, "utf8").toString("base64"),
        branch: GITHUB_BRANCH,
        ...(sha ? { sha } : {})
      })
    });

    if (!putResp.ok) {
      const errText = await putResp.text();
      return res.status(502).json({ error: `GitHub commit failed: ${errText}` });
    }

    const result = await putResp.json();
    return res.status(200).json({
      ok: true,
      commitSha: result.commit?.sha || null,
      commitUrl: result.commit?.html_url || null
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error" });
  }
};
