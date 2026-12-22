# Trailboard HTTP API

Trailboard server 1.1.2 · [OpenAPI JSON](https://trailboard.webluke.net/openapi.json) · [Agent guide](https://trailboard.webluke.net/agent-api.md) · [Token setup](https://trailboard.webluke.net/agent-api.html)

## Requests and permissions

Use your own server’s HTTPS origin, for example `https://boards.example.com`. Replace the placeholder server in the [OpenAPI document](https://trailboard.webluke.net/openapi.json) before entering a token. The public documentation site hosts no user accounts or boards. Only send credentials to the configured origin. Disable automatic redirects on authenticated requests.

All operations except the health check and code redemption require the following header. Store the returned device key in protected storage. Keep codes, tokens, account responses and workspace data out of logs.

```http
Authorization: Bearer <device-key>
```

Use `Content-Type: application/json` for JSON bodies. Field names are case-sensitive. Omit unknown fields. Duplicate keys and quoted numbers are invalid. Substitute UUIDs for parameters in braces. Success bodies are JSON unless marked empty. There are no passwords, public sign-ups or special agent permissions.

- **Account** access covers your own profile, devices and projects. Each account can create projects.
- **Member** access includes reading and editing every board, column, card and project label in that project. An owner also manages the project itself and its membership.
- **Server admin** access covers accounts and access codes. It grants no automatic access to other people’s projects. Use a non-admin account for an agent. A device key has all of that account’s rights.

## Health and device access

| Operation | Input and access | Success |
| --- | --- | --- |
| `GET /health` | Public. Checks PostgreSQL connectivity and reports the running API version. | 200 `{"status":"healthy","version":"1.1.2"}`. A database outage returns 503 with `version` in the problem details. |
| `POST /api/auth/redeem` | Public. Send `{"code":"<single-use-code>"}` once. | 200 `DeviceAccess`. The device key is returned only here. |
| `GET /api/auth/me` | Linked device. No body. | 200 `AccountProfile`. Use `stamp.id` for new cards. |
| `PUT /api/auth/me` | Both `username` and `displayName` are required. | 200 updated `AccountProfile`. A taken username returns 409. |
| `POST /api/auth/device-code` | No body. Request a link for another device on the same account. Replaces older personal link codes. | 200 `AccessCode` valid for 10 minutes. |
| `DELETE /api/auth/device` | No body. Revoke the key used for this request. | 204 empty. Discard the local key. This does not erase local files. |

Check the HTTP status first. Servers through 1.1.1 return an empty body on a successful health check. An empty 200 means the server is ready and its version is unknown.

On a fresh deployment, the first admin’s 12-character setup code appears in the API startup logs. It has no time limit and rotates on restart until claimed. Admin invitations and resets use eight characters and expire in 30 minutes. Personal device links use eight characters. Codes are single-use. Hyphens, whitespace and letter case are ignored. Send at most 64 characters before normalization. Invalid, expired and used codes return 400. All new sign-ins share a budget of 30 attempts, replenished by one every 10 seconds. Stop on 429 and wait.

- `DeviceAccess` contains `deviceKey`, `profile` (an `AccountProfile`) and `firstSetup` (boolean). Use the complete key, including its prefix. It survives restarts and has no scheduled expiry.
- `AccountProfile` contains `stamp`, `username`, `displayName` and `canManageAccounts` (boolean). A username is 1–40 ASCII letters, digits, dots, underscores or hyphens and is stored in lowercase. A display name is 1–80 characters after trimming.
- `AccessCode` contains `userId`, `username`, `displayName`, `code` and `expiresAtUtc`. Save the device key after redemption and discard the code.

## Server accounts

Only an administrator can use these four operations. The path parameter `id` identifies the target account.

| Operation | Request | Success |
| --- | --- | --- |
| `GET /api/auth/users` | No body. | 200 `ServerUser[]` including pending accounts. |
| `POST /api/auth/users` | Supply `username`, `displayName` or both. The server derives a missing value. | 201 `AccessCode` for a new non-admin account. Share projects separately. |
| `POST /api/auth/users/{id}/invite` | Send `{"resetAccess":false}` for someone without linked devices. For an active account, obtain explicit approval and send `{"resetAccess":true}`. | 200 replacement `AccessCode`. Revokes all existing codes and devices for that account. |
| `PUT /api/auth/users/{id}/admin` | Send `{"isAdmin":true}` to grant or `{"isAdmin":false}` to remove server administration. | 204 empty. Project roles stay the same. |

`ServerUser` contains `id`, `username`, `displayName`, `isAdmin`, `hasDevices` and nullable `inviteExpiresAtUtc`. An admin cannot reset their own access or change their own admin flag with these routes. If the account’s current `hasDevices` differs from `resetAccess`, the server returns 409. Refresh the list and review the action before retrying. An invite response cannot be retrieved later.

## Projects and sharing

| Operation | Request and access | Success |
| --- | --- | --- |
| `GET /api/projects` | Signed in. No body. | 200 array of live projects you own or have joined. |
| `GET /api/projects/{projectId}/members` | Owner or member. No body. | 200 array of memberships. Resolve names using the sync snapshot’s `users`. |
| `GET /api/projects/{projectId}/member-candidates` | Owner. Add the required URL-encoded query, for example `?query=alex`. | 200 array of up to eight non-members with `id`, `username` and `displayName`. |
| `POST /api/projects/{projectId}/members` | Owner. Send `id` (new membership UUID), `username` and optionally `expectedUserId` (candidate account UUID). | 201 membership with the role `Member`. Use the returned membership ID when re-adding a former member. |
| `DELETE /api/projects/{projectId}/members/{userId}` | Owner. Use the account UUID for `userId`. The owner cannot be removed. | 204 empty. The former member loses server access to this project. |

The candidate query accepts 1–80 characters after trimming. A single character matches an exact username. Longer queries also match username prefixes and display-name substrings. Use `expectedUserId` to guard against a username changing between lookup and sharing. A mismatch or duplicate membership returns 409. Missing or inaccessible projects can return 404.

A membership contains `stamp`, `projectId`, `userId` and `role` (string `Owner` or `Member`). Removing someone does not erase offline copies or data already shared elsewhere.

## Read the workspace

| Operation | Request | Success |
| --- | --- | --- |
| `GET /api/sync` | Signed in. No body or query parameters. | 200 `SyncResponse`, the full authorized snapshot. |

One request returns all accessible boards and cards, including their styles and labels. Filter locally. A project that has only been saved on one device is absent until copied to the server and synced.

| Collection | How to use it |
| --- | --- |
| `projects` | Select by `stamp.id` or by an unambiguous project name. |
| `boards` | Match `projectId` to the selected project’s `stamp.id`. |
| `columns` | Match `boardId` to the board’s `stamp.id`. A card counts toward progress as done when its column’s `countsAsDone` is true. |
| `items` | These are cards. Match `boardId` and `columnId`. Read `title` and `contentMarkdown`. Card IDs are `stamp.id`. |
| `labels` | Resolve each card’s `labelIds` to labels in the same project using `stamp.id`. |
| `users` | Public profiles contain `stamp`, `username` and `displayName`. Match `stamp.id` to `createdByUserId` or a membership’s `userId`. |
| `members` | Resolve the project’s owner and other members. |
| `revokedProjectIds` | Stop using cached data for these projects. Access has been withdrawn. |

For current views, skip soft-deleted rows and their descendants. Order boards, columns and cards within each parent by `sortOrder`. A deleted column can point to the destination for late edits. The snapshot can include deleted parents without their descendants.

## Write changes

| Operation | Request | Success |
| --- | --- | --- |
| `POST /api/sync` | Signed in. Send one `SyncRequest` containing changed rows only. | 204 empty. Pull again to verify the result. |

The request uses five arrays. Include `projects`, `boards` and `items` even when empty. `columns` and `labels` default to empty arrays. Send at most 1,000 changes in total, with no duplicate row IDs within a collection. Server validation is transactional. Send full rows for the fields you edit. Do not send the snapshot back. Its projects have a different shape, and it includes read-only collections.

```json
{
  "projects": [],
  "boards": [],
  "columns": [],
  "labels": [],
  "items": []
}
```

The empty request makes no changes. To create or move a card, put one item in `items`. See the [worked card examples](https://trailboard.webluke.net/agent-api.html#create-one-card).

| Array | Fields for each change |
| --- | --- |
| `projects` | Wrap the project in `{"project":{…},"ownerMembershipId":"<uuid>"}`. The project contains `stamp`, `name`, `description` and optional `style`. For a new project, generate a separate owner membership ID. For an edit, supply the existing owner membership’s `stamp.id`. |
| `boards` | `stamp`, `projectId`, `name`, `sortOrder`, optional `style`. Include at least one active column for a new board in the same request. |
| `columns` | `stamp`, `boardId`, `name`, `sortOrder`, `countsAsDone` (boolean), `moveToColumnId` (null while active), optional `style`. |
| `labels` | `stamp`, `projectId`, `name`, `style`. Use `{}` for the default style. Labels are shared by all boards in the project. |
| `items` | `stamp`, `boardId`, `columnId`, `createdByUserId`, `title`, `contentMarkdown`, `sortOrder`, optional `labelIds` and `style`. |

Use the authenticated account’s ID for a **new** card. When moving another person’s card, preserve its creator and board. Change the destination column, position and update time on a fresh copy. A card cannot move across boards. Boards and labels stay in their original projects, and columns stay on their original board.

## Timestamps and conflicts

Every synced row has a `stamp`. Generate a new, nonzero UUID for `id`. For a new row set `createdAtUtc` and `updatedAtUtc` to the same UTC time and `deletedAtUtc` to null. Use millisecond precision, for example `2026-01-02T10:00:00.123Z`. Creation must be on or after the Unix epoch and no later than the update time. The server rejects times over five minutes ahead.

Keep the original ID and creation time for updates. A strictly newer `updatedAtUtc` wins per row. Ties and older changes can be ignored even when the request returns 204. There is no exclusive card lock. Pull before writing, stop on unexpected changes, and verify your result by ID afterward. If a request times out, pull before reusing its original IDs and timestamps. Avoid generating new IDs just to retry.

To soft-delete a row, set `deletedAtUtc` equal to the new `updatedAtUtc`. Deleted rows cannot be restored through sync. For a deleted column, set `moveToColumnId` to another live column on the same board. Leave at least one active column. The server also routes late card edits to the surviving destination. Removing a label drops it from card selections on the next pull.

## Colors, icons and limits

A style is an object such as `{"color":"#28694F","icon":"Tool"}`. Colors use six hexadecimal RGB digits after `#`. The icon is a single supported emoji (up to 48 UTF-16 code units) or a case-sensitive symbol from this list.

```text
Folder Board Checklist Tag Star Flag Trail Compass Pin Leaf
Sun Moon Calendar Clock Target Bolt Lightbulb Heart Home Briefcase
Members Coffee Gift Cart Code Device Tool Edit Palette Done
```

A null or missing property inside a supplied style uses its default. To keep the entire appearance on an edit, omit `style`. Send `{}` to reset both properties. Label rows require a style. On a card, omit `labelIds` to preserve existing selections or send `[]` to remove them. Use up to 32 distinct label IDs from that project. Device themes, accent colors and scenery are local.

- Project, board and column names allow 1–100 UTF-16 code units. Project descriptions allow 2,000.
- Card titles allow 1–200. Notes allow 64,000. Use `""` for an empty description or notes. Keep checklists in `contentMarkdown`. Names and titles must contain non-whitespace text. Null characters are invalid.
- Label names allow 1–32. Trim whitespace and leading `#` characters, normalize to NFC and avoid commas, control characters and line separators. Active names are unique within a project ignoring case.
- `sortOrder` is an integer from 0 through 2,147,483,646. Append after the greatest current position in the chosen column, or start at zero.

## HTTP errors and versions

Check the status before reading the body. An error can have an empty body or a problem-details object with `status`, `title`, `detail` or per-field `errors`. Avoid logging raw responses.

| Status | What to do |
| --- | --- |
| 400 | Correct input, code, IDs, timestamps or column relationships. |
| 401 | Check the server and credential. A revoked device needs a new link. |
| 403 | Check the project role, membership or admin requirement. |
| 404 | Confirm the path, account and project access. |
| 409 | Re-read state before retrying. Check duplicate names, membership changes and conflicting writes. A conflict on a plain sync GET can mean an older server. |
| 415 | Send JSON with the correct content type. |
| 429 | Wait before trying another code. Linked devices can still sync. |
| 503 | Check the API and database health before retrying. |

**Update the server first.** Servers since 1.1.1 use the sync schema with colors, icons and labels by default. Existing 1.1.0 apps can still sync. [Update instructions](https://trailboard.webluke.net/updates.html)

The public [OpenAPI file](https://trailboard.webluke.net/openapi.json) describes all production operations. Development builds additionally serve their generated schema at `/openapi/v1.json`. Production servers leave that development route disabled.
