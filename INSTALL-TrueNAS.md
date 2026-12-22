# Install Trailboard on TrueNAS SCALE

This guide is for an x86-64 TrueNAS SCALE system using Docker (24.10 or newer). The two services are the [Trailboard API image](https://github.com/users/webluke/packages/container/package/trailboard-api) and PostgreSQL 17. You can add a Cloudflare connector for remote access. The board runs in the desktop or mobile app. A 404 when visiting the API root in a browser is normal.

- **New server** — [Install via YAML](#install-via-yaml) from the dashboard or use the [archive and shell method](#1-choose-the-storage-location).
- **Existing server** — [Enable automatic pulls or pin a version](#pull-an-api-update). Keep your current dataset, credentials and ports.
- **Adding someone** — An admin can [create an invite](#add-a-user-and-share-a-project) in Trailboard.

## Install via YAML

Use this method for a **fresh TrueNAS SCALE 24.10+ installation** on x86-64 with an existing HTTPS proxy or tunnel on another machine. TrueNAS pulls the public [Trailboard API image](https://github.com/users/webluke/packages/container/package/trailboard-api) and PostgreSQL 17. No terminal, server archive, GitHub sign-in or tunnel token is required on the NAS.

**Automatic API updates are on by default.** When TrueNAS starts or redeploys this app, Compose checks GitHub Container Registry for the latest stable API. An outage can prevent startup even with a cached image. To opt out before installing, use a numbered API tag such as `ghcr.io/webluke/trailboard-api:1.1.2` and change `pull_policy: always` to `pull_policy: missing`. [How to change an existing app](#pull-an-api-update)

1. **Choose storage.** Select an Apps pool if prompted. Choose an empty, private location such as `/mnt/tank/apps/trailboard`. For separate snapshots, create a **Generic** dataset with POSIX permissions under **Datasets** first. Keep it off SMB and NFS shares.
2. **Open [Apps → Discover Apps → ⋮ → Install via YAML](https://apps.truenas.com/managing-apps/installing-custom-apps/)** and name the app `trailboard`. Paste the complete YAML. Replace `/mnt/tank/apps/trailboard` with your location, keeping the final `/postgres`.
3. **Save and wait for both containers to become healthy.** TrueNAS creates the storage directory on first start. PostgreSQL generates two random passwords. The API uses a separate database account without superuser privileges. Docker publishes API port 5188 on the NAS interfaces. PostgreSQL stays private.

[Open the YAML file](https://trailboard.webluke.net/trailboard.yaml) · [View on GitHub](https://github.com/webluke/trailboard-releases/blob/main/trailboard.yaml)

### Connect your proxy and first device

1. Any device that can reach the NAS on TCP 5188 can reach the API. Keep the HTTP connection on a trusted network, block direct internet access to this port and use HTTPS for clients. Reserve a stable NAS LAN address.
2. Point a dedicated hostname such as `boards.example.com` at **`http://192.168.1.50:5188`**, substituting the NAS IP. In [Cloudflare](https://developers.cloudflare.com/tunnel/get-started/), open **Networking → Tunnels → your existing tunnel → Routes → Add route → Published application**. Choose **HTTP**, enter `192.168.1.50:5188` and leave the path blank. Other proxies should forward all paths, HTTP methods and the Authorization header. Disable caching and browser login challenges for this hostname.
3. Visit `https://boards.example.com/health` using your hostname. Expect HTTP 200 with `status` set to `healthy` and `version` showing the running API release. Under **Apps → Installed → trailboard → Workloads**, open **api → View Logs** and find the latest **Trailboard first admin code**. Keep this 12-character code private. An API restart replaces an unused code.
4. In Trailboard, open **Settings → Workspace account**, enter the base address `https://boards.example.com` and the code, then choose **Connect**. Choose your username and display name. Use **Server users** to invite others.

**Backups and updates.** Keep the entire `postgres` folder together, including `pgdata`, `db-admin` and `db-app`. For a cold backup, stop the app in TrueNAS, snapshot the dataset, start the app and replicate the snapshot to separate storage. Starting the app can install a newer API. Read the [update steps](#pull-an-api-update) before stopping it.

**Coming from 1.0?** Sync each device first if possible and close Trailboard. Make the backup above, switch your existing API to `ghcr.io/webluke/trailboard-api:latest` once, then update each app in place. Keep the current PostgreSQL volume and credentials. The first start converts card labels automatically. See the [upgrade guide](https://trailboard.webluke.net/updates.html) before rolling back.

This completes the dashboard installation. The archive instructions below are a separate setup method.

## 1. Choose the storage location

1. In **Apps**, choose an Apps pool if prompted. Under **Datasets**, create a private dataset, for example `tank/apps/trailboard`. Use the **Generic** preset with POSIX permissions and restrict access to the installing administrator. Keep this dataset off SMB and NFS shares. Use [TrueNAS dataset permissions](https://www.truenas.com/docs/scale/25.10/scaletutorials/datasets/permissionsscale/) to check it.
2. Open [Trailboard releases](https://github.com/webluke/trailboard-releases/releases) and download **the server archive and SHA256SUMS** from the same release. Copy only these two files into the dataset. The automatic source archives contain the public guides and screenshots. The example mount point is `/mnt/tank/apps/trailboard`. Replace it with your actual path. If you already use SSH on your private network, run this from the download folder on your computer, replacing the username, NAS hostname and path.

   ```sh
   scp Trailboard-1.1.2-server-linux-x64.tar.gz SHA256SUMS admin@truenas.local:/mnt/tank/apps/trailboard/
   ```

3. Open a Bash shell on the NAS with permission to manage Docker and this dataset. Use the same administrator throughout. Verify the archive before extraction. Stop on any error. These commands are for a fresh install.

```bash
cd /mnt/tank/apps/trailboard
archive=Trailboard-1.1.2-server-linux-x64.tar.gz
awk -v f="$archive" '$2 == f {print}' SHA256SUMS | sha256sum --check - &&
  test ! -e server &&
  (umask 022 && tar --no-same-owner -xzf "$archive") &&
  bash server/prepare.sh
```

The installer uses the actual directory above `server/` to fill in the absolute host paths. It generates separate database passwords locally. It does not start Docker or publish a hostname. Keep the extracted folder named `server`. The containers need it at every start.

| Path under the dataset | Purpose | During an update |
| --- | --- | --- |
| Docker image cache | Compiled Trailboard API downloaded by Docker | Pull the new image and recreate the API |
| `server/*.sh`, `server/*.yaml` | Setup, initialization and Compose definitions | Keep for ordinary image updates |
| `postgres/pgdata/` | Live PostgreSQL 17 files | Keep private and in place |
| `secrets/` | Database passwords and optional tunnel token | Keep private and back up securely |
| `backups/` | Your database dumps | Keep a protected copy off the NAS |

The script creates a mode `0700` secrets directory. Docker mounts individual readable files into the containers that need them. Keep the parent private, including its ACLs and snapshots. The API gets a database owner role without PostgreSQL superuser privileges. The [PostgreSQL image](https://hub.docker.com/_/postgres) runs the role setup only on an empty database. Changing the password files alone will not rotate a live password.

## 2. Install the two services

Choose **one** way to manage this installation. The first launch needs network access to pull the Trailboard and PostgreSQL images. The small archive supplies the Compose and setup files. You do not need the source checkout, a Dockerfile, a GitHub account or a registry token.

**TrueNAS Apps** — Run `cat server/compose.local.yaml` and copy the entire output. In [Apps → Discover Apps → ⋮ → Install via YAML](https://apps.truenas.com/managing-apps/installing-custom-apps/), name the app `trailboard`, paste the YAML and save. Wait for both containers to become healthy. The UI keeps its own copy. When changing the YAML later, edit this same app.

**Docker Compose from the shell** — Alternatively, run the following commands in the dataset. Keep the same project name and file for future commands. A shell-managed stack may not appear in Apps.

```bash
docker compose -p trailboard -f server/compose.local.yaml config --quiet
docker compose -p trailboard -f server/compose.local.yaml up -d --wait
docker compose -p trailboard -f server/compose.local.yaml ps
```

Do not start a second stack on the same PostgreSQL directory. If port 5188 is occupied, change only the host port in `127.0.0.1:5188:8080` and adjust the loopback checks below. Keep the loopback binding. PostgreSQL has no published port.

## 3. Find the first admin code

Run these checks **on the NAS** before configuring public access. Expect 200 and 401 respectively. A 503 indicates that the API cannot query PostgreSQL.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5188/health
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5188/api/sync
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
```

From that list, identify this installation's API and database container names. The following examples use the usual TrueNAS names. A shell-managed deployment typically uses `trailboard-api-1` and `trailboard-db-1`. Set these variables again if you open a new shell.

```bash
api=ix-trailboard-api-1
db=ix-trailboard-db-1
```

**Keep the API logs private.** Anyone who can read the unused first admin code and reach this server can claim it. Avoid forwarding the logs to a shared console or attaching them to support requests.

A fresh server prints a line beginning with `Trailboard first admin code` when the API starts. Get the **latest 12-character code** using one of these methods.

- In **TrueNAS Apps → Installed**, select **trailboard**. In [Workloads](https://apps.truenas.com/managing-apps/managing-installed-apps/#viewing-workloads), choose **Logs** on the **api** container and then **Connect**. Look for the most recent first admin line.
- In a NAS shell with the `api` variable from above, run the following command.

```bash
docker logs "$api" 2>&1 | grep 'Trailboard first admin code' | tail -n 1
```

The first admin code has **no time limit**. Restarting or recreating an unclaimed API replaces it. Once someone connects, that code is spent. The API stops issuing setup codes, though old lines can remain in log history.

On the Docker host you can connect to `http://127.0.0.1:5188`. For a phone or another computer, finish [the tunnel](#4-connect-a-tunnel) first. Check the logs again if adding the connector restarted the API. Then open Trailboard on the device.

1. Open the sidebar and choose **Settings → Workspace account**. Selecting the workspace name also opens it.
2. Enter the API address, such as `https://boards.example.com`, and the 12-character code. Dashes and capitalization are optional. Choose **Connect**. Leave off `/api`.
3. Choose your display name and username, then **Save profile**. To change them later, use **Workspace account → Edit profile**.

### Add a user and share a project

Invites, resets and personal links use eight characters. For example, `K7RM-9WDX` can be typed as `k7rm9wdx`. This example is fictional. The **Paste** button accepts either the code or both lines from **Copy address and code**. Check the server address before connecting.

1. An admin opens **Settings → Server users → Invite user**. Enter a name, username or both. Choose **Create invite** when the person is ready. Share the server’s HTTPS address and the **8-character code** privately. If you used `127.0.0.1` on the host, give them the public HTTPS address instead.
2. The recipient has **30 minutes** to open **Settings → Workspace account**, enter the address and code and choose **Connect**. This is the approval step. There is no public registration, password or invitation email. Anyone who joins can create their own projects and boards.
3. A project owner opens a board, selects **Members**, searches by name or username, chooses **Find → Select → Add member**, or enters the exact username and chooses **Add member**. Owners can add a person while their invitation is pending. Members can edit all boards in the project. For a local project, confirm the copy to the server first. The original stays on the device. Finding or adding people syncs any pending changes.
4. The recipient sees the shared project on the next sync. For immediate access, choose **Settings → Workspace account → Sync now**. Removing someone stops future access to that project. It cannot wipe an offline copy.

**Automatic sync** is enabled by default on each linked device. It runs when you open or return to the app, 3 seconds after your last saved change, every 30 seconds while open, and when you reconnect. Offline edits stay on the device until a sync succeeds. Use **Settings → Workspace account** to turn automatic sync off on that device. No server configuration is required. Older apps without this option can still use **Sync now**.

**Another admin** can help with accounts. Select someone else in **Settings → Server users → Make admin** and confirm. Ask them to sync once to refresh the menu. Use **Remove admin** to undo it. Admins can change other admins and reset their access, so choose people you trust. Direct project access still comes from ownership or membership.

### Link devices and recover access

| Situation | Action | Validity |
| --- | --- | --- |
| Adding a device | On an existing device choose **Settings → Workspace account → Link another device**. Enter the server address and the new code on the new one. | 10 minutes |
| An unused invitation was lost or expired | An admin selects the person under **Server users → Replace invite** and shares the replacement privately. | 30 minutes |
| All devices are lost or one is compromised | Another admin selects **Server users → Reset access** and confirms. All the person’s devices disconnect and outstanding codes stop working. Their projects, admin status and memberships stay in place. | 30 minutes |
| The only admin is locked out | Use console recovery below and enter the resulting recovery code on a trusted device. | 30 minutes |

All codes are single-use. Only the first admin code is automatic. Requesting a new personal link cancels the previous personal link. Ordinary invites, device codes and connected devices survive API restarts. If you rotate the database application password, request fresh codes for pending invites and links. Already linked devices stay connected. **Return to local workspace** keeps the device linked. **Sign out this device** removes just that device’s access. Both leave cached data on disk.

If no other admin can help, use the API container shell from **Workloads → api → Shell**, or the NAS shell. Replace `taylor` with the administrator’s current username. This resets that admin’s access on every device. Use **one** of the following.

- In the API container, run `cd /app` and then `dotnet Trailboard.Api.dll user recover taylor --reset-access`.
- On the NAS, run `docker exec "$api" dotnet Trailboard.Api.dll user recover taylor --reset-access`.

## 4. Connect a tunnel

Use a domain you control in Cloudflare DNS and choose a dedicated hostname, such as `boards.example.com`. A published route makes the API reachable on the internet. Keep the NAS administration UI, SSH and database private. No inbound port forwarding is needed. For restrictive firewalls check [Cloudflare's outbound requirements](https://developers.cloudflare.com/tunnel/configuration/) including TCP and UDP 7844.

### New Cloudflare tunnel on this NAS

1. In the [Cloudflare dashboard](https://developers.cloudflare.com/tunnel/get-started/), go to **Networking → Tunnels → Create Tunnel**, name it and select the Docker environment. Copy only the token value from the command shown after `--token`. Skip running that command because the following step manages the connector.
2. In the dataset, run `bash server/prepare.sh --tunnel`. Paste the token into the hidden prompt. This writes `secrets/tunnel-token` and generates `server/compose-tunnel.local.yaml`. The generated YAML contains a path to the token. Keep the token itself out of shell history, Git, screenshots and the client.
3. In TrueNAS Apps, **edit the existing app** and replace the YAML with the entire output of `cat server/compose-tunnel.local.yaml`. For a shell-managed install, run `docker compose -p trailboard -f server/compose-tunnel.local.yaml up -d --wait` instead. Use this file for subsequent operations. This adds the connector to the API network. It cannot join the database network through this configuration.
4. Wait for the dashboard to report a connected tunnel. Under **Routes → Add route → Published application**, select your hostname. Set the service type to **HTTP**, URL **`trailboard-api:8080`** (combined value `http://trailboard-api:8080`). Leave the path blank so both `/health` and `/api/*` reach the server. Save. The [dashboard creates the DNS record](https://developers.cloudflare.com/tunnel/concepts/routing/). Choose an unused hostname if a record conflicts.

The connector uses [a token file](https://developers.cloudflare.com/tunnel/reference/run-parameters/) and a pinned image version. To rotate the token, follow Cloudflare's rotation process, replace the file privately, then recreate the connector so it picks up the new file. Update the connector image tag as part of maintenance. Rerunning the preparation script regenerates the local YAML from the templates. Reapply any custom port or network settings before deploying it.

### Existing tunnel

For a dashboard-only installation, use the NAS LAN IP and port 5188 as described under [Connect your proxy and first device](#connect-your-proxy-and-first-device). For the archive method, keep the two-service YAML. The origin depends on where the connector runs.

| Connector location | HTTP origin |
| --- | --- |
| NAS host networking | `http://127.0.0.1:5188` |
| Container sharing the API's `edge` network | `http://trailboard-api:8080` |
| Separate network or different host | Neither address works by default. Use the bundled connector or deliberately share a private network. |

For a connector already in Docker on this NAS, find the actual network name with `docker inspect "$api" --format '{{range $name, $net := .NetworkSettings.Networks}}{{println $name}}{{end}}'`. Add the network ending in `_edge` as an external network in the connector's own Compose configuration and attach its service to it, keeping its current networks. The example uses a placeholder for the discovered name. Keep the database network separate.

```yaml
services:
  cloudflared:
    networks: [default, trailboard]
networks:
  trailboard:
    external: true
    name: ix-trailboard_edge
```

A connector's loopback address points to the connector itself in an isolated container. A host-network connector shares the NAS loopback interface.

## 5. Verify the public route from outside your LAN

Use the real hostname in both checks. Expect **200** for readiness and **401** without a bearer token. The API returns `Cache-Control: no-store`. Bypass caching for this hostname, preserve the Authorization header and allow the API's HTTP methods.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://boards.example.com/health
curl -sS -o /dev/null -w '%{http_code}\n' https://boards.example.com/api/sync
```

On your phone, switch off Wi-Fi for this check. Open **Settings → Workspace account**, enter `https://boards.example.com` without `/api`, and use the latest setup code if this is the first device. Otherwise request a personal link code from an existing device. Create a test project, select **Sync now**, link a second device and verify the project appears. Device-only projects stay local until you copy and sync them.

| Symptom | First check |
| --- | --- |
| Local 503 or unhealthy service | Inspect `docker logs --tail 80 "$db"` and `docker logs --tail 80 "$api"`. Check POSIX permissions and the original database secrets. |
| Public 502 with local 200 | Check the connector's network, HTTP scheme and port. A container on the edge network needs `trailboard-api:8080`. |
| 302 redirect, HTML sign-in or interactive challenge | Trailboard does not follow browser login flows. Use a compatible tunnel policy or private network. Do not embed Cloudflare Access secrets in mobile clients. |
| Too many code attempts (429) | Wait a minute before trying again. All devices on this server share a limit for new sign-ins. Existing sessions can still sync. |
| 401 on an authenticated sync | Check that the proxy forwards Authorization. A reset device needs a new code. |

## 6. Back up, verify and upgrade

From the dataset, with `db` set to the correct database container, run a logical backup. Protect dumps as carefully as credentials. They contain board contents and the records that authorize linked devices. A restored backup can restore a previously revoked login.

```bash
umask 077
dump="backups/trailboard-$(date -u +%Y%m%dT%H%M%SZ).dump"
docker exec "$db" pg_dump -U postgres -d trailboard -Fc > "$dump" &&
  docker exec -i "$db" pg_restore --list < "$dump" > /dev/null &&
  sha256sum "$dump"
```

A readable table of contents is only an initial check. Test recovery using a **separate empty PostgreSQL 17 database** with the `trailboard` role, for example in a disposable installation. Set `test_db` to that disposable PostgreSQL container. These commands leave the live database alone.

```bash
docker exec "$test_db" createdb -U postgres -O trailboard -T template0 restore_test &&
  docker exec -i "$test_db" pg_restore -U postgres --exit-on-error -d restore_test < "$dump" &&
  docker exec "$test_db" psql -U postgres -d restore_test -c 'SELECT count(*) FROM "Users"'
```

### Pull an API update

**Updating from 1.1.0 or 1.1.1?** Pull and apply the 1.1.2 API first. Your current apps can still sync with it. Keep the same database, paths and credentials. Update the apps in place to see **Server version** in Settings.

**Moving from 1.0 to 1.1.2** requires both the server and the apps. Sync and close 1.0 apps first where possible. Back up the database, update the API, verify its health, then install 1.1.2 on every device. The API and clients convert existing card labels when they open the database. Pending edits stay on the same device until it syncs with the updated API. If an app updated early, leave it installed. A 1.0 server cannot accept the new label or appearance data.

Read the [release notes](https://github.com/webluke/trailboard-releases/releases) and take the backup above first. The `latest` tag follows stable API releases. Publishing a new image leaves an already running container alone. Leave PostgreSQL on `postgres:17-alpine`.

**TrueNAS dashboard · automatic pulls**

The [current YAML](https://trailboard.webluke.net/trailboard.yaml) sets this up for new installs. For an existing installation, open **Apps → Installed → trailboard → Edit**. Under `services` → `api`, set the following two lines, aligned with `restart`. Keep all other lines, especially the database settings, storage paths and ports. Saving can redeploy the app immediately.

```yaml
    image: ghcr.io/webluke/trailboard-api:latest
    pull_policy: always
```

**To check now**, select the circular **Restart** button beside Trailboard under **Apps → Installed**, even if the row says **Up to date**. [TrueNAS redeploys the app](https://github.com/truenas/webui/blob/TS-25.10.2.1/src/app/pages/apps/services/applications.service.ts#L112-L114), which checks the registry and briefly interrupts sync. You can also choose **Stop**, wait for **Stopped**, then choose **Start**. If saving your edit already redeployed the app, check the version first.

A Docker restart after a crash or `docker compose restart` reuses the same container. Use the TrueNAS app controls for a fresh pull. There is no background update while the app is running.

**Registry outage or manual updates.** With `always`, an unreachable registry can prevent the app from starting even when Docker has the image. To opt out, pin the release you intend to run and set `pull_policy` to `missing`. For example, to keep API 1.1.2, use the following two lines.

```yaml
    image: ghcr.io/webluke/trailboard-api:1.1.2
    pull_policy: missing
```

For an offline start, the numbered API image and PostgreSQL image must already be cached. Use both settings because [Compose can still pull `latest` with `missing`](https://github.com/compose-spec/compose-spec/blob/main/05-services.md#pull_policy). Change the tag to install a newer release. Avoid downgrading a database that has been migrated by a newer API.

**Verify the running release.** Wait for both services to become healthy, open `/health` at your server address and read `version`, or reopen **Settings → Server version** in a connected Trailboard workspace. TrueNAS can show `vcustom` and `v1.0.0` because it uses [fixed custom app metadata](https://github.com/truenas/apps_validation/blob/master/catalog_reader/custom_app.py#L4-L5). Its **Application Info** fields cannot read `/health`. A successful empty health response is expected from servers through 1.1.1.

**Manual pull.** You can also use [Apps → Configuration → Manage Container Images → Pull Image](https://www.truenas.com/docs/scale/25.10/scaleuireference/apps/#pull-image). Enter `ghcr.io/webluke/trailboard-api` and the tag specified in your YAML, then stop and start the app. To use the cached image when the registry is unavailable, use the numbered tag and `missing` policy above.

**Docker Compose from the shell** — Run in the original dataset for a shell-managed install. Set `file=server/compose-tunnel.local.yaml` if using the bundled tunnel. If you previously pinned the API, change its image to `ghcr.io/webluke/trailboard-api:latest` once to follow stable releases.

```bash
file=server/compose.local.yaml
docker compose -p trailboard -f "$file" config --quiet &&
  docker compose -p trailboard -f "$file" pull api &&
  docker compose -p trailboard -f "$file" up -d --no-deps --wait api &&
  curl -fsS http://127.0.0.1:5188/health
```

[Pull](https://docs.docker.com/reference/cli/docker/compose/pull/) downloads the image. [Up](https://docs.docker.com/reference/cli/docker/compose/up/) applies it to the API. The existing database and tunnel keep running. Adjust the port if you customized it. A failed pull leaves your running API alone. If the new API fails, inspect the logs and consult the release notes before reverting. A schema change can require restoring the matching database backup.

For an optional shell check, get the current API container name as in [step 3](#3-find-the-first-admin-code). Check the image version, verify the local and public health endpoints, then sync a linked device.

```bash
docker inspect "$api" --format '{{index .Config.Labels "org.opencontainers.image.version"}}'
docker inspect "$api" --format '{{.Image}}'
```

Plan PostgreSQL major version changes separately. If you need to stop syncing, stop the app in TrueNAS or run `docker compose -p trailboard -f server/compose.local.yaml down` for the shell deployment. Substitute the tunnel YAML when applicable. Keep your data, secrets and backups in place.
