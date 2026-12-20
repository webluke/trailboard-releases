<img src="images/app-icon.png" width="76" alt="Trailboard">

# Trailboard

Plan a weekend trip, a launch, or your next project on a board that works offline. Open the app and try the **Outdoor club** example straight away. You only need a server if you want to sync or share a project.

## Download 0.1.0-preview.1

| Platform | Download | Get started |
| --- | --- | --- |
| Windows · x64 | [Download ZIP](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/Trailboard-0.1.0-preview.1-win-x64.zip) | Extract the whole folder and open `Trailboard.App.Desktop.exe`. Windows may warn about the unsigned publisher. |
| Linux · x64 | [Download tar.gz](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/Trailboard-0.1.0-preview.1-linux-x64.tar.gz) | Extract the archive and run `./Trailboard/Trailboard.App.Desktop` in an X11 or XWayland session. |
| Mac · Apple silicon | [Download DMG](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/Trailboard-0.1.0-preview.1-osx-arm64.dmg) | Open the disk image and drag Trailboard to Applications. Gatekeeper rejected this ad hoc signed preview during testing. It lacks Developer ID signing and notarization. [Apple’s guidance](https://support.apple.com/en-us/102445) |
| Android · 64-bit | [Download APK](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/Trailboard-0.1.0-preview.1-android.apk) | Open the signed APK on Android 7 or newer. Supports ARM64 and x86-64. |
| Docker · Linux x64 | [Download server](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/Trailboard-0.1.0-preview.1-server-linux-x64.tar.gz) | Download [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/SHA256SUMS) too. Follow the [TrueNAS and tunnel guide](INSTALL-TrueNAS.md) or the [Docker steps](#run-your-own-server). |

[Release notes](https://github.com/webluke/trailboard-releases/releases/tag/v0.1.0-preview.1) · [Verify a download](#verify-a-download) · [All releases](https://github.com/webluke/trailboard-releases/releases)

The desktop apps include .NET. Each platform has its own download above. GitHub’s automatic **Source code** archives contain the documentation and screenshots from this repository.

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

For a **fresh Linux x64 Docker Compose installation**, place the server archive and [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/SHA256SUMS) in an empty, private directory. Run these commands there in Bash with Docker Compose v2, OpenSSL and curl installed. The first startup downloads the ASP.NET and PostgreSQL images. The archive includes the compiled API, Compose files and setup scripts.

```bash
archive=Trailboard-0.1.0-preview.1-server-linux-x64.tar.gz
awk -v f="$archive" '$2 == f {print}' SHA256SUMS | sha256sum --check - &&
  test ! -e server &&
  (umask 022 && tar --no-same-owner -xzf "$archive") &&
  bash server/prepare.sh &&
  docker compose -p trailboard -f server/compose.local.yaml up -d --wait &&
  curl -fsS http://127.0.0.1:5188/health &&
  docker compose -p trailboard -f server/compose.local.yaml exec api dotnet Trailboard.Api.dll user add owner "Project Owner"
```

Choose a password at the prompt. Keep the extracted directory in place. The API listens on the Docker host’s loopback address. To connect other devices, [configure an HTTPS tunnel](INSTALL-TrueNAS.md#4-connect-a-tunnel). Keep the database and admin interfaces private.

On the device, choose **Local workspace**, enter the server address and sign in. Your local projects stay on the device unless you choose **Copy a local project**. Use **Sync now** to pick up changes. Sync is manual in this preview. After a server restart, sign in again. Back up your data before updates and use matching client and server versions.

## Verify a download

Compare the SHA-256 hash of your download with the matching filename in [SHA256SUMS](https://github.com/webluke/trailboard-releases/releases/download/v0.1.0-preview.1/SHA256SUMS). Stop if they differ. For example, in Windows PowerShell use `Get-FileHash .\Trailboard-0.1.0-preview.1-win-x64.zip -Algorithm SHA256`. On Linux use `sha256sum`, and on a Mac use `shasum -a 256` followed by the filename.

The direct Android package is `app.trailboard.client` with signing certificate SHA-256 `95C13216A8E65D46EA8838E647DB694C5090C384F14BEFFB353D0F1C2705E28D`. Android requires a matching signer for updates. If you have an earlier debug build, protect your local projects before switching. Uninstalling can erase local data.

## Feedback

[Report an issue](https://github.com/webluke/trailboard-releases/issues) with the version, device, operating system and steps to reproduce. Keep personal project details, credentials, tunnel tokens and database files out of public reports.
