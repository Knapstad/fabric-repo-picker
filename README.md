# Fabric Repo Picker

Chrome extension that, when you connect a Fabric workspace to Git, shows GitHub repositories from your organization in the Repository URL field. You can optionally filter by a word in the repository name.

## Installation (development)

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `fabric-repo-picker` folder.
4. Click the extension icon and fill in:
   - **GitHub organization**: the organization's slug on GitHub.
   - **GitHub token** (optional): a fine-grained PAT with read-only access to *Contents* and *Metadata*, approved for the organization. Needed for private repositories; without a token you only see public ones.
   - **Repository name filter** (optional): a word the repository name must contain, case-insensitive. Empty = all repositories.
5. Click **Save and test**. You should see "Found N repositories…".

## Usage

1. Go to **Workspace settings → Git integration** in Fabric.
2. Click the **Repository URL** field. The list appears below it.
3. Type to filter further, use the arrow keys and Enter, or click a repository. The URL is filled in.
4. **Refresh** in the list reloads the repositories from GitHub (the list is cached for 10 minutes).

## Privacy and security

- The token is stored in `chrome.storage.local` in your browser profile. Do not use a token with write access.
- The extension only sends requests to `api.github.com`. No data is sent anywhere else.
- The extension only reads the field value in Fabric to filter the list; it stores nothing from Fabric.

See [PRIVACY.md](PRIVACY.md).

## Known limitations

- Fabric may change its DOM structure. The field is found via its placeholder ("Add the repository URL") or the label "Repository URL". If it stops working, adjust the selectors in `isRepoField` in `content.js`.
- The filter matches the repository name, not the full URL.

## Publishing (Chrome Web Store)

```powershell
python tools/package.py
```

Creates `dist/fabric-repo-picker-<version>.zip`. The privacy policy ([PRIVACY.md](PRIVACY.md)) must be hosted at a public URL (for example on GitHub) and linked in the dashboard.
