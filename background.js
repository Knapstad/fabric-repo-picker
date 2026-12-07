// background.js – fetches repositories from the GitHub organization and filters by name.
const CACHE_TTL_MS = 10 * 60 * 1000;
let cache = { key: null, fetchedAt: 0, repos: [] };

async function getSettings() {
  const s = await chrome.storage.local.get(["org", "token", "filter"]);
  return {
    org: (s.org || "").trim(),
    token: (s.token || "").trim(),
    filter: (s.filter || "").trim(),
  };
}

function nextLink(linkHeader) {
  if (!linkHeader) return null;
  const part = linkHeader.split(",").map(p => p.trim()).find(p => /rel="next"/.test(p));
  const m = part && part.match(/<([^>]+)>/);
  return m ? m[1] : null;
}

async function fetchAllRepos(org, token) {
  const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let url = `https://api.github.com/orgs/${encodeURIComponent(org)}/repos?per_page=100&type=all&sort=full_name`;
  const repos = [];

  while (url) {
    const res = await fetch(url, { headers });
    if (res.status === 404) {
      throw new Error(`Organization "${org}" was not found on GitHub, or the token lacks access.`);
    }
    if (res.status === 401 || res.status === 403) {
      const remaining = res.headers.get("x-ratelimit-remaining");
      throw new Error(
        remaining === "0"
          ? "GitHub rate limit reached. Try again later."
          : "Access denied by GitHub. Check the token and that it is approved for the organization."
      );
    }
    if (!res.ok) throw new Error(`GitHub responded with ${res.status}.`);

    const page = await res.json();
    for (const r of page) {
      repos.push({
        name: r.name,
        fullName: r.full_name,
        url: r.html_url,
        private: r.private,
        archived: r.archived,
      });
    }
    url = nextLink(res.headers.get("Link"));
  }
  return repos;
}

function filterRepos(repos, filter) {
  const f = filter.toLowerCase();
  return repos
    .filter(r => r.name.toLowerCase().includes(f))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function handleGetRepos(force) {
  const { org, token, filter } = await getSettings();
  if (!org) return { error: "Enter a GitHub organization in the extension settings." };

  const key = `${org.toLowerCase()}|${token ? "token" : "anon"}`;
  const fresh = cache.key === key && Date.now() - cache.fetchedAt < CACHE_TTL_MS;

  if (force || !fresh) {
    const repos = await fetchAllRepos(org, token);
    cache = { key, fetchedAt: Date.now(), repos };
  }
  return { repos: filterRepos(cache.repos, filter), filter };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "getRepos") return false;
  handleGetRepos(!!msg.force)
    .then(sendResponse)
    .catch(err => sendResponse({ error: err?.message || String(err) }));
  return true; // keeps the channel open for the async response
});
