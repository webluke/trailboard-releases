<img src="images/app-icon.png" width="76" alt="Trailboard">

# Trailboard

Plan a weekend trip, a launch, or your next project on a board that works offline. Open the app and try the **Outdoor club** example straight away. You only need a server if you want to sync or share a project.

## Download 0.1.0-preview.2

**Upgrading from Preview 1?** Sync your devices and [back up the server first](INSTALL-TrueNAS.md#upgrade-from-preview-1). Preview 2 uses one-time codes and removes the old password login. Update the server and apps together. The offline workspace still works without an account.

| Platform | Download | Get started |
| --- | --- | --- |
| Windows · x64 | [Download ZIP](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/Trailboard-0.1.0-preview.2-win-x64.zip) | Extract the whole folder and open `Trailboard.App.Desktop.exe`. Windows may warn about the unsigned publisher. |
| Linux · x64 | [Download tar.gz](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/Trailboard-0.1.0-preview.2-linux-x64.tar.gz) | Extract the archive and run `./Trailboard/Trailboard.App.Desktop` in an X11 or XWayland session. |
| Mac · Apple silicon | [Download DMG](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/Trailboard-0.1.0-preview.2-osx-arm64.dmg) | Open the disk image and drag Trailboard to Applications. Gatekeeper rejected this ad hoc signed preview during testing. It lacks Developer ID signing and notarization. [Apple’s guidance](https://support.apple.com/en-us/102445) |
| Android · 64-bit | [Download APK](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/Trailboard-0.1.0-preview.2-android.apk) | Open the signed APK on Android 7 or newer. Supports ARM64 and x86-64. |
| Docker · Linux x64 | [Download server](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/Trailboard-0.1.0-preview.2-server-linux-x64.tar.gz) | Download [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/SHA256SUMS) too. Follow the [TrueNAS and tunnel guide](INSTALL-TrueNAS.md) or the [Docker steps](#run-your-own-server). |

[Release notes](https://github.com/webluke/trailboard-releases/releases/tag/v0.1.0-preview.2) · [First admin](#connect-the-first-admin) · [Add a user](#add-a-user-and-share-a-project) · [Verify a download](#verify-a-download) · [All releases](https://github.com/webluke/trailboard-releases/releases)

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

## Run your own server

**TrueNAS SCALE** users can follow the [complete installation and tunnel guide](INSTALL-TrueNAS.md), including where to put the files, how to use Apps and how to back up PostgreSQL.

For a **fresh Linux x64 Docker Compose installation**, place the server archive and [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/SHA256SUMS) in an empty, private directory. Run these commands there in Bash with Docker Compose v2, OpenSSL and curl installed. The first startup downloads the ASP.NET and PostgreSQL images. The archive includes the compiled API, Compose files and setup scripts.

```bash
archive=Trailboard-0.1.0-preview.2-server-linux-x64.tar.gz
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

Compare the SHA-256 hash of your download with the matching filename in [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.2/SHA256SUMS). Stop if they differ. For example, in Windows PowerShell use `Get-FileHash .\Trailboard-0.1.0-preview.2-win-x64.zip -Algorithm SHA256`. On Linux use `sha256sum`, and on a Mac use `shasum -a 256` followed by the filename.

The direct Android package is `app.trailboard.client` with signing certificate SHA-256 `95C13216A8E65D46EA8838E647DB694C5090C384F14BEFFB353D0F1C2705E28D`. Android requires a matching signer for updates. If you have an earlier debug build, protect your local projects before switching. Uninstalling can erase local data.

## Feedback

[Report an issue](https://github.com/webluke/trailboard-releases/issues) with the version, device, operating system and steps to reproduce. Keep personal project details, credentials, tunnel tokens and database files out of public reports.
