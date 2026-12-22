<img src="images/app-icon.png" width="76" alt="Trailboard">

# Trailboard

Plan a weekend trip, a launch, or your next project on a board that works offline. Open the app and try the **Outdoor club** example straight away. You only need a server if you want to sync or share a project.

[Website](https://trailboard.webluke.net/) · [Downloads](https://trailboard.webluke.net/downloads.html) · [Setup guides](https://trailboard.webluke.net/guides.html) · [Agent API](agent-api.md) · [Support Trailboard on Ko-fi](https://ko-fi.com/webluke)

## Download 1.1.2

**New in 1.1.2** · Check the running API version in **Settings** or open `/health` on your server. The Windows installer can repair the Start shortcut and reopen Trailboard after an update. [Agent guide](agent-api.md) · [All endpoints](api.md) · [OpenAPI JSON](openapi.json)

**Using sync?** [Update the server first](https://trailboard.webluke.net/updates.html). Back up the database, pull the API’s `latest` image and apply it, then install the apps in place. The 1.1.2 server accepts 1.1.0 and 1.1.1 apps. Local-only workspaces need just the app.

| Platform | Download | Get started |
| --- | --- | --- |
| Windows · x64 | [MSI installer](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/Trailboard-1.1.2-win-x64.msi) · [Portable ZIP](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/Trailboard-1.1.2-win-x64.zip) | Run the MSI for your Windows account and open **Trailboard** from Start. Windows may warn about the unsigned publisher. For the ZIP, extract everything and run `Trailboard.App.Desktop.exe`. |
| Debian or Ubuntu · amd64 | [Debian package](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/Trailboard-1.1.2-linux-amd64.deb) | In your download folder run `sudo apt install ./Trailboard-1.1.2-linux-amd64.deb`. Open **Trailboard** in the applications menu or run `trailboard`. |
| Linux · x64 | [Portable tar.gz](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/Trailboard-1.1.2-linux-x64.tar.gz) | Extract the archive and run `./Trailboard/Trailboard.App.Desktop`. Both Linux packages use X11 or XWayland. |
| Mac · Apple silicon | [Disk image](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/Trailboard-1.1.2-osx-arm64.dmg) | Drag Trailboard to Applications. Gatekeeper rejected this ad hoc build during testing. It lacks Developer ID signing and notarization. [Apple’s guidance](https://support.apple.com/en-us/102445) |
| Android · 64-bit | [Signed APK](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/Trailboard-1.1.2-android.apk) | Open the APK on Android 7 or newer. Supports ARM64 and x86-64. |
| TrueNAS SCALE · x64 | [Copy YAML](https://trailboard.webluke.net/server.html#install-via-yaml) · [YAML file](trailboard.yaml) | [Install via YAML](INSTALL-TrueNAS.md#install-via-yaml) from the dashboard with the public GitHub image. |
| Docker · Linux x64 | [Server setup files](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/Trailboard-1.1.2-server-linux-x64.tar.gz) · [API image](https://github.com/users/webluke/packages/container/package/trailboard-api) | Download [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/SHA256SUMS) too. Follow the [Compose steps](#run-your-own-server). |

[Release notes](https://github.com/webluke/trailboard-releases/releases/tag/v1.1.2) · [Get updates](#get-updates) · [First admin](#connect-the-first-admin) · [Add a user](#add-a-user-and-share-a-project) · [Verify a download](#verify-a-download) · [All releases](https://github.com/webluke/trailboard-releases/releases)

The desktop apps include .NET. For a remembered server login on Linux, install [secret-tool](https://manpages.debian.org/bookworm/libsecret-tools/secret-tool.1.en.html) (Debian or Ubuntu package `libsecret-tools`) and unlock your desktop keyring before connecting. Each platform has its own download above. GitHub’s automatic **Source code** archives contain the documentation and screenshots from this repository.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/columns-dark.png">
  <img src="images/columns.png" alt="Alpine weekend project with cards grouped by To do, In progress, In review and Done">
</picture>

## Try a board

- Choose **+** beside **Projects** to start a project. Add columns, drag them into order and choose which count as done.
- Select the button beside a name or card title to choose a color, icon or emoji. The changes sync with the project.
- In **Labels**, type a name and press Enter or a comma. Choose **New label** to style it, or select an existing label. Under board or project settings, **Project labels** lets you edit the shared collection.
- Open a card to format notes or make a checklist. Check tasks off from the board itself.
- Open the settings gear and choose **Appearance** to pick a theme, accent and landscape. On a phone, open the sidebar first.

<p>
  <img src="images/android-board.png" width="38%" alt="Trailboard on Android showing the To do column with a packing checklist">
  <img src="images/android-card.png" width="38%" alt="The Android card editor with a rich text toolbar and formatted route notes">
</p>

## Get updates

**Desktop** — Official desktop installations check [GitHub Releases](https://github.com/webluke/trailboard-releases/releases) once every 24 hours while the app is open. The check is anonymous. GitHub receives a network request, including your IP address, without any board data, account details or server URL. In **Settings → Updates**, choose **Check now**, open the release notes or turn daily checks off. Stable builds offer only newer stable releases.

An update waits for you to choose **Review** and approve the download. You can dismiss the message and keep working. Trailboard verifies the signed checksums and installer bytes before starting installation.

- On Windows, **Install and reopen** closes Trailboard and reopens it after a successful update. When running the MSI directly, leave **Open Trailboard when setup finishes** checked to launch the app. Run the same MSI again and choose **Repair** to restore the Start shortcut.
- A portable ZIP or tar.gz download opens its folder so you can quit and extract the archive into a new directory.
- An installed Debian package uses PackageKit when available. Approve any system prompt and restart the app. If your desktop cannot install it, use `sudo apt install ./filename.deb` in the folder with the verified download, replacing `filename.deb` with the displayed filename.
- On Mac, an app in Applications can be replaced in place if macOS approves it and your account can write there. For this ad hoc build, expect Finder to open the disk image. Quit Trailboard and drag the new copy into Applications.

<img src="images/updates.png" width="800" alt="Software updates in the Settings menu with the daily GitHub check enabled">

**Mobile** — For a direct Android install, download the new signed APK and open it over the previous release. Keep your app data. Development installs on iPhone require a new signed build. Store-managed updates will be available when Trailboard ships through [Google Play](https://support.google.com/googleplay/answer/113412?hl=en) or the [App Store](https://support.apple.com/en-us/102629).

**Server** — The [TrueNAS YAML](trailboard.yaml) uses `ghcr.io/webluke/trailboard-api:latest` with `pull_policy: always`. TrueNAS checks for a stable API when you start or redeploy the app. An outage at the registry can prevent startup. To opt out, use `ghcr.io/webluke/trailboard-api:1.1.2` with `pull_policy: missing`. [Update an existing app or use Docker Compose](INSTALL-TrueNAS.md#pull-an-api-update)

After an update, open **Settings** in a linked workspace and check **Server version**. If TrueNAS shows `vcustom` or `v1.0.0`, open `/health` on your server to verify the running API. [What the version and health results mean](https://trailboard.webluke.net/updates.html#check-which-server-is-running)

<img src="images/server-version-phone.png" width="280" alt="Server version at the bottom of the Settings menu in a linked workspace">

## Run your own server

The public website at `trailboard.webluke.net` hosts downloads and guides. For sync, enter the separate address of your own Trailboard API.

**TrueNAS SCALE** — [Install via YAML](INSTALL-TrueNAS.md#install-via-yaml) with the [standalone configuration](trailboard.yaml). Set the dataset path in TrueNAS, [choose your API update policy](INSTALL-TrueNAS.md#pull-an-api-update), then point your proxy at port 5188. No shell, archive or GitHub login is required. The [offline archive guide](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/INSTALL-TrueNAS.md) covers the separate file-based method.

For a **fresh Linux x64 Docker Compose installation**, place the server archive and [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/SHA256SUMS) in an empty, private directory. Run these commands there in Bash with Docker Compose v2, OpenSSL and curl installed. The archive contains the setup scripts and Compose files. Docker downloads the compiled Trailboard API and PostgreSQL images on first startup.

```bash
archive=Trailboard-1.1.2-server-linux-x64.tar.gz
awk -v f="$archive" '$2 == f {print}' SHA256SUMS | sha256sum --check - &&
  test ! -e server &&
  (umask 022 && tar --no-same-owner -xzf "$archive") &&
  bash server/prepare.sh &&
  docker compose -p trailboard -f server/compose.local.yaml up -d --wait &&
  curl -fsS http://127.0.0.1:5188/health &&
  docker compose -p trailboard -f server/compose.local.yaml logs --no-color api | grep 'Trailboard first admin code' | tail -n 1
```

Keep the extracted directory in place. The API listens on the host at `http://127.0.0.1:5188`. To connect another device, [configure an HTTPS tunnel](INSTALL-TrueNAS.md#4-connect-a-tunnel). Keep the database, logs and NAS admin interface private.

## Connect the first admin

1. Find the latest **Trailboard first admin code** line in the API container logs. On [TrueNAS](INSTALL-TrueNAS.md#3-find-the-first-admin-code), open **Apps → Installed → trailboard → Workloads → api → Logs**. The 12-character code lasts until used or replaced on API restart. Anyone with that unused code and the server address can claim the server.
2. In Trailboard choose **Settings → Workspace account**. Enter the server address and code, then **Connect**. On a phone, open the sidebar first and use the server’s HTTPS address, such as `https://boards.example.com`.
3. Set your display name and username. You can change them later under **Edit profile**. Once you connect, the server stops printing setup codes.

## Add a user and share a project

Invites and device links have **8 characters**. You can type a code like `K7RM-9WDX` as `k7rm9wdx` or use **Paste** for both the address and code. Check the address before connecting.

1. From **Settings → Server users**, choose **Invite user**. Supply a name or username, then choose **Create invite**. Give the person the address and the code privately. Only admins can invite people.
2. They have **30 minutes** to connect in **Settings → Workspace account**. They can create their own projects immediately. There’s no public sign-up, password or email.
3. To share a project, the owner opens a board, chooses **Members**, finds the person by name or username, selects them and chooses **Add member**. This grants access to every board in the project. For a local project, confirm the copy to the server. The original stays on your device.
4. The recipient sees the project at the next sync. Server admins can manage accounts. Project owners control project membership.

**Automatic sync** is on by default for the active server workspace. It runs when you open or return to the app, 3 seconds after the last saved edit, every 30 seconds while open, and when you reconnect. Offline edits wait on your device. Choose **Settings → Workspace account** to turn off automatic sync on this device or select **Sync now** at any time. Local projects stay private until you choose to copy them.

<p>
  <img src="images/connect-phone.png" width="31%" alt="Enter the server address and one-time code">
  <img src="images/server-users-phone.png" width="31%" alt="The admin account list shows who is invited and who is already connected">
  <img src="images/invite-phone.png" width="31%" alt="A sample invitation with a fictional code">
</p>

## Link another device or recover an account

- **Another device** — On a device that’s connected, choose **Settings → Workspace account → Link another device**. Use that code on your new device within **10 minutes**. It works once. A new link code replaces the last one.
- **Lost invite** — An admin can open **Server users**, select the person and choose **Replace invite**. For a connected user, **Reset access** disconnects every device and issues a fresh **30-minute** invitation. Projects and memberships stay in place.
- **Another admin** — Select a user and confirm **Make admin**. They can manage other admins and reset accounts. They should sync once to see the menu.
- **Lost the only admin device** — Follow the [console recovery steps](INSTALL-TrueNAS.md#link-devices-and-recover-access).

Connected devices stay linked across restarts. **Return to local workspace** keeps your link. **Sign out this device** requires a new code to reconnect. If protected storage is unavailable, link another device before closing the app.

## Connect an AI agent

Give a local or cloud agent the [portable guide](https://trailboard.webluke.net/agent-api.md) to list boards, read cards, add tasks and move them between columns. [Set up a token and copy a prompt](https://trailboard.webluke.net/agent-api.html). Use a dedicated non-admin account with access only to the projects you want to share. Members can read and edit every board in those projects. [Full API reference](api.md) · [Import OpenAPI](openapi.json)

## Verify a download

Compare the SHA-256 hash of your download with the matching filename in [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/SHA256SUMS). Stop if they differ. For example, in Windows PowerShell use `Get-FileHash .\Trailboard-1.1.2-win-x64.msi -Algorithm SHA256`. On Linux use `sha256sum`, and on a Mac use `shasum -a 256` followed by the filename.

The desktop updater pins the signing key. To check the [manifest signature](https://github.com/webluke/trailboard-releases/releases/download/v1.1.2/SHA256SUMS.sig) independently, save it beside `SHA256SUMS` and the [public key](https://raw.githubusercontent.com/webluke/trailboard-releases/v1.1.2/trailboard-updates.pub). The SHA-256 of the LF-encoded key file is `6768b5de2f9809c06ed68ec7d1881b1466f2d70e71ad040685f84a7202c6137e`. Compare it with a trusted copy. The following OpenSSL command should return `Verified OK`.

```sh
openssl dgst -sha256 -verify trailboard-updates.pub -signature SHA256SUMS.sig SHA256SUMS
```

The direct Android package is `app.trailboard.client` with signing certificate SHA-256 `95C13216A8E65D46EA8838E647DB694C5090C384F14BEFFB353D0F1C2705E28D`. Android requires a matching signer for updates. Install updates over the existing app. Uninstalling can erase local data.

## Feedback

[Report an issue](https://github.com/webluke/trailboard-releases/issues) with the version, device, operating system and steps to reproduce. Keep personal project details, credentials, tunnel tokens and database files out of public reports.
