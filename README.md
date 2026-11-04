# home

The company website of hmmr dev LLC, meant for `https://hmmr.dev`: what the company does, how it works,
how its applications send email, contact, legal notice (imprint) and a privacy page. It also gives a
reviewer (e.g. for Amazon SES production access) a real company page instead of a redirect.

Plain static HTML and CSS, plus one small script for the language switch. There are no fonts, scripts
or other files from third parties, and no cookies or analytics. nginx serves everything with a strict
Content-Security-Policy (see `nginx.conf`).

```
site/index.html         hero, what we do, how we work, email, contact, legal notice
site/privacy.html       privacy notice (website + applications)
site/assets/style.css   dark by default (prefers-color-scheme), light otherwise; works down to 360 px
site/assets/lang.js     EN/DE: remembered choice (localStorage), else German if the browser's first language is German, else English
```

Each page has both languages in its markup (`data-l="en"` / `data-l="de"`). The CSS shows the one that
matches `<html lang>`. Without JavaScript the page is English and the switch is hidden.

## Placeholders to fill in

The pages contain no personal data. Replace these before the first release (`ops/check.sh`
fails while any are left):

| Placeholder | Where | What |
|---|---|---|
| `[[CONTACT_EMAIL]]` | index (contact, imprint), privacy (controller, rights) | public business contact address, also used in `mailto:` links |
| `[[POSTAL_ADDRESS]]` | index (imprint), privacy (controller) | business postal address (a registered agent / business address, if you don't want a home address public) |
| `[[REGISTERED_STATE]]` | index (imprint, EN and DE) | US state the LLC was organized in |
| `[[REGISTRATION_NUMBER]]` | index (imprint) | state file / entity number; remove that row if you'd rather not show it |
| `[[OWNER_NAME]]` | index (imprint) | managing member who represents the LLC |

Replace them in an editor. To list what is left: `grep -rn '\[\[[A-Z_]*\]\]' site/`.

If the company has a VAT ID or anything else the imprint must show, add a row to the `dl.facts` list in
`index.html`.

Also check these statements against reality before publishing:

- "Addresses that bounce or report spam are not emailed again" (index, email section). Make sure the
  apps' SES setup (bounce/complaint handling) does this.
- "Every user can choose which notifications they receive … in their account settings": every app
  that sends mail needs such a setting.
- The privacy page says request logs (Cloudflare, Traefik) are deleted "after a short period". Check the
  Traefik container's log retention on the host.

## Preview locally

Either directly:

```sh
cd site && python3 -m http.server 8787        # http://127.0.0.1:8787
```

or as it would run in production (nginx with the real headers):

```sh
docker build -t home-preview:local .
docker run --rm -p 127.0.0.1:8787:80 home-preview:local
```

`ops/check.sh` runs the release checks (no placeholders left, no inline script or style that the CSP
would block).

## Deploying (not done yet)

It works the same way as svelte-playground: an nginx image on GHCR, joined to the shared Traefik stack
(`../infra/README.md`, "How a service joins"). `compose.yml` is ready: `Host(\`hmmr.dev\`)`, the external
`traefik` network, `mem_limit: 32m`, no published ports.

1. Fill in the placeholders and commit.
2. Create the GitHub repo `mqqx/home` and add it as `origin`.
3. **TLS for the apex domain:** the Cloudflare Origin CA certificate is issued for `*.hmmr.dev`. A
   wildcard does not cover `hmmr.dev` itself. On the host, check
   `openssl x509 -in /etc/ssl/cloudflare/origin.pem -noout -ext subjectAltName`. If `hmmr.dev` is not
   listed, issue a new Origin CA cert in Cloudflare for `hmmr.dev, *.hmmr.dev` and replace it in
   `/etc/ssl/cloudflare` (Traefik picks it up from `traefik/dynamic/tls.yml`). Otherwise Cloudflare
   answers 526.
4. **Cloudflare:** remove the current redirect `hmmr.dev` → GitLab profile (Redirect Rule / Page Rule /
   Bulk Redirect, wherever it lives). Make sure there is a **proxied** DNS record for `hmmr.dev` with the
   same target as `baxi.hmmr.dev`. Optional: redirect `www.hmmr.dev` → `https://hmmr.dev` with a
   Cloudflare redirect rule.
5. Release and deploy from the laptop: `DEPLOY_HOST=root@<vps ip> ops/release.sh 1.0.0`. It runs the
   checks, builds and pushes `ghcr.io/mqqx/home:1.0.0` (amd64), pins it in `compose.yml`, tags, pushes,
   copies `compose.yml` to `/opt/home` and pulls with a throwaway `DOCKER_CONFIG` (never root's own).
   Then it waits for the container to report healthy.
6. Check `https://hmmr.dev` and `https://hmmr.dev/privacy.html`, and the headers with `curl -sI https://hmmr.dev`.
7. Add `mqqx/home` to `repositories` in `infra/renovate/config.js` for the self-hosted Renovate (this repo has a
   `renovate.json` that pins nginx to the stable branch).
