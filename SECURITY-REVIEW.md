# Security Review

Reviewed: 2026-12-30

## Conclusion

The current repository has one confirmed exploitable vulnerability.

- CSV-provided `video_url` and `other_links` values are assigned to `a.href` without validating the URL scheme.
- A `javascript:` URL can execute JavaScript in the GitHub Pages origin when a visitor clicks the link.
- Exploitation requires a Google Sheet editor, shared editor permission, or compromise of a Google account that can edit the sheet.
- Knowing the public CSV URL alone does not provide edit access.

Google Drive integration has no confirmed direct RCE, authentication bypass, or server compromise. However, account compromise, sharing permissions, public link leakage, file replacement, quota, and hotlink abuse are important operational risks.

## Findings

### MEDIUM - URL scheme injection in CSV links

Files:

- `blog-data.js:49` - `video_url` and `other_links` are split into strings without URL validation.
- `blog-article.js:142` - video URL is assigned to `card.href`.
- `blog-article.js:204` - other link URL is assigned to `a.href`.

The CSV values can contain `javascript:alert(document.domain)`. The browser treats the URL as JavaScript when the link is clicked. `target="_blank"` and `rel="noopener noreferrer"` prevent the opened page from controlling the opener, but do not prevent `javascript:` execution.

Exploit scenario:

1. An attacker obtains Sheet edit access.
2. The attacker puts a `javascript:` URL in `video_url` or `other_links`.
3. The public CSV is updated.
4. A visitor opens the blog article and clicks the link.
5. JavaScript executes in the GitHub Pages origin.

Impact:

- Page content modification
- Fake notifications or login screens
- Browser-side phishing
- Access to same-origin `localStorage`/`sessionStorage`
- Arbitrary JavaScript execution in the visitor's browser

The current site has no authentication, so direct credential theft from this site is limited. The main impact is visitor deception and loss of trust.

Suggested fix:

- Parse URLs with `new URL()`.
- Allow only `https:` and, if required, `http:` protocols.
- Explicitly reject `javascript:`, `data:`, `file:`, and `vbscript:`.
- Prefer `https:` only for video and external links.
- Validate Google Drive hosts when a Drive-specific URL is expected.

## CSV and XSS

`title`, `body`, and `date` are displayed using `textContent`. CSV values containing `<script>` or `<img onerror>` are therefore not interpreted as HTML in the current implementation.

The current code does not use `innerHTML`, `insertAdjacentHTML`, or `document.write`. Future use of those APIs with CSV fields would introduce XSS.

The `blog/posts.js` fallback also uses text content for article fields. No XSS was found in the current fallback content.

## Public CSV and published=false

The public CSV is intentionally public.

- Anyone with the CSV URL can download every row.
- `published=false` is only a display filter.
- `published=false` is not access control.
- The public CSV contains unpublished article text, titles, image URLs, and links.

The site filters unpublished rows in:

- `blog-list.js:34`
- `blog-article.js:180`

However, direct CSV download bypasses those filters.

Do not put confidential unpublished articles in the public CSV. Confidential unpublished content requires authenticated API/backend access or private storage.

## Google Sheet and CORS

`sheets.js`:

- Requires HTTPS.
- Requires the hostname to be `docs.google.com`.
- Uses `fetch` without credentials.
- Uses `cache: 'no-store'`.

The public CSV is browser-fetched across origins. Google allows this through CORS. CORS is not access control; the public CSV is intentionally downloadable by anyone.

CSV fetch failure falls back to `blog/posts.js`.

## Google Drive risks

### Account compromise

Compromise of the Google account that owns or edits the Sheet/Drive can allow:

- Sheet content modification
- CSV URL injection
- Drive file deletion or replacement
- Sharing-setting changes
- Recovery-information changes

Mitigation:

- Use passkey/MFA.
- Protect recovery email and phone.
- Review login alerts.
- Review OAuth app access.
- Review Sheet/Drive collaborators regularly.
- Use least-privilege sharing.

### Public editor permission

Do not use "Anyone with the link - Editor".

If a Drive file is shared as "Anyone with the link - Editor", anyone with the link can overwrite/delete the file or change sharing settings.

Public website media should use "Anyone with the link - Viewer" or a more restricted account-specific permission.

### Public link leakage

Google Drive file IDs are long random identifiers, so brute-force enumeration is impractical. However, a public link can leak through:

- Public CSV
- Public web pages
- Email or chat
- Browser history
- Screenshots
- Shared documents

Anyone with the link can view a file shared as "Anyone with the link - Viewer".

### File replacement

An editor or compromised account can overwrite the content of the same Drive file ID. The site can then display malicious or incorrect image/video content while the link remains unchanged.

Use least-privilege sharing and review Drive audit logs.

### Malicious file upload

The current static site has no upload endpoint. General visitors cannot upload to Drive.

Upload risk exists only when:

- A file/folder is shared as public editor.
- An attacker obtains editor permission.
- The Google account is compromised.

Malicious HTML/SVG is normally not executed when loaded as `img.src`. Directly opening a malicious file can still be a phishing or social-engineering risk.

### Image/video URL abuse

External image/video hosts can record visitor IPs, change content, remove files, or return large files.

Direct video URLs can cause large bandwidth use or repeated requests. This is an availability/quota risk, not confirmed RCE.

Google Drive thumbnail URLs are fixed to Google hosts. URL parsing extracts Drive IDs but does not perform arbitrary-host fetch.

### Quota and hotlink abuse

Many visitors or external hotlinks can increase Google Drive traffic and potentially affect quota, bandwidth, or availability.

If Drive is the primary media host, monitor quota and bandwidth. For important media, use GitHub Pages or a CDN.

## External links

`target="_blank"` with `rel="noopener noreferrer"` is appropriate and prevents the opened page from controlling the opener.

`http:` external links can be intercepted or downgraded. Prefer `https:` only.

The current implementation is not an open redirect. CSV values become direct link destinations. If the Sheet is compromised, an attacker can put arbitrary external hosts into links, which can be used for phishing.

## Static GitHub Pages and secrets

The site is static GitHub Pages.

- No server-side authentication
- No server-side access control
- No server-side secrets
- Public repository files are public
- `edit-*` pages are client-side download/edit tools, not server write APIs

No API keys, OAuth client secrets, passwords, private keys, bearer tokens, or Google credentials were found.

The public CSV URL is not a secret. It is a public publication URL.

## Dependencies and service worker

- No npm dependencies or package.json
- No third-party JavaScript framework
- No service worker
- No `navigator.serviceWorker` registration
- No cache poisoning or persistent malicious service-worker script found

The runtime uses Vimeo/TikTok oEmbed APIs, but there is no npm dependency.

## Priority actions

1. Validate URL schemes for `video_url` and `other_links`; allow only `https:` or explicitly approved `http:`/`https:`.
2. Reject `javascript:`, `data:`, `file:`, and `vbscript:`.
3. Enable passkey/MFA on the Google account.
4. Minimize Sheet/Drive editors.
5. Never use "Anyone with the link - Editor" for media.
6. Do not put confidential unpublished articles in the public CSV.
7. Review OAuth apps, collaborators, recovery information, and Drive audit logs.
8. Prefer GitHub Pages/CDN for important media; monitor Drive quota/bandwidth.
