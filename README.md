<img src="images/app-icon.png" width="76" alt="Trailboard">

# Trailboard

Plan a weekend trip, a launch, or your next project on a board that works offline. Open the app and try the **Outdoor club** example straight away. You only need a server if you want to sync or share a project.

[Support Trailboard on Ko-fi](https://ko-fi.com/webluke)

## Download 0.1.0-preview.3

**Upgrading from Preview 2?** Install Preview 3 once using the download for your device. Your existing server sign-in, projects and device-only boards stay in place. Close all running copies first. If you host the server, [switch to the Docker image](INSTALL-TrueNAS.md#switch-from-preview-1-or-2). **Preview 1** users should [back up and migrate their accounts](INSTALL-TrueNAS.md#upgrade-from-preview-1) before switching clients.

| Platform | Download | Get started |
| --- | --- | --- |
| Windows · x64 | [MSI installer](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/Trailboard-0.1.0-preview.3-win-x64.msi) · [Portable ZIP](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/Trailboard-0.1.0-preview.3-win-x64.zip) | Run the MSI for your Windows account and open **Trailboard** from Start. Windows may warn about the unsigned publisher. For the ZIP, extract everything and run `Trailboard.App.Desktop.exe`. |
| Debian or Ubuntu · amd64 | [Debian package](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/Trailboard-0.1.0-preview.3-linux-amd64.deb) | In your download folder run `sudo apt install ./Trailboard-0.1.0-preview.3-linux-amd64.deb`. Open **Trailboard** in the applications menu or run `trailboard`. |
| Linux · x64 | [Portable tar.gz](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/Trailboard-0.1.0-preview.3-linux-x64.tar.gz) | Extract the archive and run `./Trailboard/Trailboard.App.Desktop`. Both Linux packages use X11 or XWayland. |
| Mac · Apple silicon | [Disk image](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/Trailboard-0.1.0-preview.3-osx-arm64.dmg) | Drag Trailboard to Applications. Gatekeeper rejected this ad hoc build during testing. It lacks Developer ID signing and notarization. [Apple’s guidance](https://support.apple.com/en-us/102445) |
| Android · 64-bit | [Signed APK](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/Trailboard-0.1.0-preview.3-android.apk) | Open the APK on Android 7 or newer. Supports ARM64 and x86-64. |
| Docker · Linux x64 | [Server setup files](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/Trailboard-0.1.0-preview.3-server-linux-x64.tar.gz) · [API image](https://github.com/users/webluke/packages/container/package/trailboard-api) | Download [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/SHA256SUMS) too. Follow the [TrueNAS and tunnel guide](INSTALL-TrueNAS.md) or the [Compose steps](#run-your-own-server). |

[Release notes](https://github.com/webluke/trailboard-releases/releases/tag/v0.1.0-preview.3) · [Get updates](#get-updates) · [First admin](#connect-the-first-admin) · [Add a user](#add-a-user-and-share-a-project) · [Verify a download](#verify-a-download) · [All releases](https://github.com/webluke/trailboard-releases/releases)

The desktop apps include .NET. For a remembered server login on Linux, install [secret-tool](https://manpages.debian.org/bookworm/libsecret-tools/secret-tool.1.en.html) (Debian or Ubuntu package `libsecret-tools`) and unlock your desktop keyring before connecting. Each platform has its own download above. GitHub’s automatic **Source code** archives contain the documentation and screenshots from this repository.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/columns-dark.png">
  <img src="images/columns.png" alt="Alpine weekend project with cards grouped by To do, In progress, In review and Done">
</picture>

## Try a board

- Choose **+** beside **Projects** to start a project. Add columns, drag them into order and choose which count as done.
- Open a card to format notes, add a label or make a checklist. Check tasks off from the board itself.
- Open the settings gear and choose **Appearance** to pick a theme, accent and landscape. On a phone, open the sidebar first.

<p>
  <img src="images/android-board.png" width="38%" alt="Trailboard on Android showing the To do column with a packing checklist">
  <img src="images/android-card.png" width="38%" alt="The Android card editor with a rich text toolbar and formatted route notes">
</p>

## Get updates

**Desktop** — Starting with Preview 3, official downloads check [GitHub Releases](https://github.com/webluke/trailboard-releases/releases) once every 24 hours while the app is open. The check is anonymous. GitHub receives a network request, including your IP address, without any board data, account details or server URL. In **Settings → Updates**, choose **Check now**, open the release notes or turn daily checks off. Preview builds offer newer previews and stable releases. Stable builds only offer stable releases.

An update waits for you to choose **Review** and approve the download. You can dismiss the message and keep working. Trailboard verifies the signed checksums and installer bytes before starting installation.

- The Windows installer closes Trailboard. Reopen it from Start when setup finishes. A portable ZIP or tar.gz download opens its folder so you can quit and extract the archive into a new directory.
- An installed Debian package uses PackageKit when available. Approve any system prompt and restart the app. If your desktop cannot install it, use `sudo apt install ./filename.deb` in the folder with the verified download, replacing `filename.deb` with the displayed filename.
- On Mac, an app in Applications can be replaced in place if macOS approves it and your account can write there. For this ad hoc preview, expect Finder to open the disk image. Quit Trailboard and drag the new copy into Applications.

<img src="images/updates.png" width="800" alt="Software updates in the Settings menu with the daily GitHub check enabled">

**Mobile** — For a direct Android install, download the new signed APK and open it over the previous release. Keep your app data. Development installs on iPhone require a new signed build. Store-managed updates will be available when Trailboard ships through [Google Play](https://support.google.com/googleplay/answer/113412?hl=en) or the [App Store](https://support.apple.com/en-us/102629).

**Server** — Docker pulls `ghcr.io/webluke/trailboard-api:preview` without a login. To pin this version, use `ghcr.io/webluke/trailboard-api:0.1.0-preview.3`. An ordinary update only replaces the API container. [See how to update TrueNAS and Compose](INSTALL-TrueNAS.md#pull-an-api-update).

## Run your own server

**TrueNAS SCALE** users can follow the [complete installation and tunnel guide](INSTALL-TrueNAS.md), including where to put the files, how to use Apps and how to back up PostgreSQL. [Save an offline copy of the guide](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/INSTALL-TrueNAS.md).

For a **fresh Linux x64 Docker Compose installation**, place the server archive and [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/SHA256SUMS) in an empty, private directory. Run these commands there in Bash with Docker Compose v2, OpenSSL and curl installed. The archive contains the setup scripts and Compose files. Docker downloads the compiled Trailboard API and PostgreSQL images on first startup.

```bash
archive=Trailboard-0.1.0-preview.3-server-linux-x64.tar.gz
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
4. Choose **Sync now** to pick up changes. Sync is manual. Server admins can manage accounts. Project owners control project membership.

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

## Verify a download

Compare the SHA-256 hash of your download with the matching filename in [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/SHA256SUMS). Stop if they differ. For example, in Windows PowerShell use `Get-FileHash .\Trailboard-0.1.0-preview.3-win-x64.msi -Algorithm SHA256`. On Linux use `sha256sum`, and on a Mac use `shasum -a 256` followed by the filename.

The desktop updater pins the signing key. To check the [manifest signature](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.3/SHA256SUMS.sig) independently, save it beside `SHA256SUMS` and the [public key](https://raw.githubusercontent.com/webluke/trailboard-releases/v0.1.0-preview.3/trailboard-updates.pub). The SHA-256 of the LF-encoded key file is `6768b5de2f9809c06ed68ec7d1881b1466f2d70e71ad040685f84a7202c6137e`. Compare it with a trusted copy. The following OpenSSL command should return `Verified OK`.

```sh
openssl dgst -sha256 -verify trailboard-updates.pub -signature SHA256SUMS.sig SHA256SUMS
```

The direct Android package is `app.trailboard.client` with signing certificate SHA-256 `95C13216A8E65D46EA8838E647DB694C5090C384F14BEFFB353D0F1C2705E28D`. Android requires a matching signer for updates. If you have an earlier debug build, protect your local projects before switching. Uninstalling can erase local data.

## Feedback

[Report an issue](https://github.com/webluke/trailboard-releases/issues) with the version, device, operating system and steps to reproduce. Keep personal project details, credentials, tunnel tokens and database files out of public reports.
