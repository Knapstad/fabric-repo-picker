const $ = id => document.getElementById(id);
const setStatus = text => { $("status").textContent = text; };

async function saveSettings() {
  await chrome.storage.local.set({
    org: $("org").value.trim(),
    token: $("token").value.trim(),
    filter: $("filter").value.trim(),
  });
}

chrome.storage.local.get(["org", "token", "filter"]).then(s => {
  $("org").value = s.org || "";
  $("token").value = s.token || "";
  $("filter").value = s.filter || "";
});

$("save").addEventListener("click", async () => {
  await saveSettings();
  setStatus("Saved.");
});

$("test").addEventListener("click", async () => {
  await saveSettings();
  setStatus("Testing…");
  const res = await chrome.runtime.sendMessage({ type: "getRepos", force: true });
  if (!res || res.error) {
    setStatus(`Error: ${res?.error || "unknown error"}`);
  } else {
    setStatus(res.filter
      ? `Found ${res.repos.length} repositories with "${res.filter}" in the name.`
      : `Found ${res.repos.length} repositories.`);
  }
});
