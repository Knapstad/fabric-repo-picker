# Privacy Policy – Fabric Repo Picker

Fabric Repo Picker shows repositories from your own GitHub organization in the "Repository URL" field in Microsoft Fabric.

**Data stored:** GitHub organization name, an optional name filter and an optional GitHub token. Everything is stored locally in your browser profile (`chrome.storage.local`) and is not synced.

**Data sent:** The extension only calls `api.github.com` to fetch the repository list for the organization you entered. The token is only sent there, as an `Authorization` header.

**Data read:** On `*.fabric.microsoft.com` the extension only reads the value of the "Repository URL" field to filter the list. Nothing from Fabric is stored or sent anywhere.

The extension has no analytics, tracking, ads or servers of its own, and shares no data with third parties.

Use a fine-grained token with read-only access (*Contents* and *Metadata*). You can remove your data at any time by clearing the fields in the extension or uninstalling it.
