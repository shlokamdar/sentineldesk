# API contract (Sprint 1)

Paths, roles and rules come from our SRS. The JSON field names are a **proposal**: check them before you build, and change this file if something does not work.

**Owners:** Kevil (auth, incidents), Dhyey (vulnerabilities), Harmin (users), Shloka (dashboard)

## Rules for every endpoint

- Every path starts with `/api`.
- Every reply has this shape. On an error, `data` is `null`.

  ```json
  { "statusCode": 200, "data": {}, "message": "OK" }
  ```

- Every route except register and login needs this header: `Authorization: Bearer <token>`
- Send status values exactly as written here, including the space in `IN PROGRESS`.
- Never return a password or password hash.

| Code | When |
|---|---|
| 200 | Worked |
| 201 | Created |
| 400 | Invalid input or a status change that is not allowed |
| 401 | Not logged in, wrong password, or token expired |
| 403 | Logged in, but the role or record is not allowed |
| 404 | Record not found |
| 409 | Email already registered |
| 500 | Unexpected error, with a general message only |

## Auth

| Method and path | Send | Get back in `data` |
|---|---|---|
| `POST /api/auth/register` | `name`, `email`, `password` | `user` |
| `POST /api/auth/login` | `email`, `password` | `token`, `user` |

- `user` is `{ _id, name, email, role, active }`.
- `role` is `Reporter`, `Analyst` or `Admin`. New accounts are always `Reporter`.
- The token expires after 2 hours. A deactivated user cannot log in.

## Incidents

| Method and path | Who | Send | Get back in `data` |
|---|---|---|---|
| `GET /api/incidents` | Everyone logged in. Reporters get only their own | Query: `status`, `severity`, `assignee`, `sort` (`date` or `severity`) | List of incidents |
| `POST /api/incidents` | Everyone logged in | `title`, `category`, `description`, `severity`, `affectedAsset` | The new incident |
| `GET /api/incidents/:id` | Analyst, Admin, or the Reporter who sent it | | One incident with `timeline` |
| `PATCH /api/incidents/:id` | Analyst, Admin | `status` or `assigneeId` | The updated incident |
| `POST /api/incidents/:id/notes` | Analyst, Admin | `text` | The updated incident |

```json
{
  "_id": "...",
  "title": "Phishing email sent to finance",
  "category": "Phishing",
  "description": "...",
  "severity": "High",
  "affectedAsset": "Finance mailbox",
  "status": "NEW",
  "reporter": { "_id": "...", "name": "..." },
  "assignee": null,
  "dueDate": "2027-01-18T09:00:00.000Z",
  "createdAt": "2027-01-04T09:00:00.000Z",
  "timeline": [
    { "type": "status", "text": "Created as NEW", "user": { "_id": "...", "name": "..." }, "time": "2027-01-04T09:00:00.000Z" }
  ]
}
```

- `category`: `Phishing`, `Suspicious login`, `Malware`, `Data leak`, `Other`
- `severity`: `Low`, `Medium`, `High`, `Critical`
- Allowed moves: `NEW` -> `IN PROGRESS` -> `RESOLVED` -> `CLOSED`, or `RESOLVED` -> `IN PROGRESS` to reopen
- `timeline` `type`: `status`, `assignment` or `note`
- Due date from creation: Critical 7 days, High 14, Medium 30, Low 60

## Vulnerabilities

| Method and path | Who | Send | Get back in `data` |
|---|---|---|---|
| `GET /api/vulnerabilities` | Everyone logged in. Reporters get only their own | Query: `status`, `rating`, `assignee` | List of vulnerabilities |
| `POST /api/vulnerabilities` | Everyone logged in | `title`, `component`, `filePath` (optional), `category`, `description`, `attackVector`, `attackComplexity`, `privilegesRequired`, `impact` | The new vulnerability |
| `GET /api/vulnerabilities/:id` | Analyst, Admin, or the Reporter who sent it | | One vulnerability with `timeline` |
| `PATCH /api/vulnerabilities/:id` | Analyst, Admin | `status` or `assigneeId` | The updated vulnerability |
| `POST /api/vulnerabilities/:id/notes` | Analyst, Admin | `text` | The updated vulnerability |

The reply has the fields that were sent, plus `score`, `rating`, `status`, `reporter`, `assignee`, `dueDate`, `createdAt` and `timeline`. The **server** calculates `score` and `rating`.

| Input | Values and points |
|---|---|
| `attackVector` | `Network` 4, `Adjacent` 3, `Local` 2, `Physical` 1 |
| `attackComplexity` | `Low` 2, `High` 1 |
| `privilegesRequired` | `None` 2, `Low` 1.5, `High` 1 |
| `impact` | `High` 1.0, `Medium` 0.7, `Low` 0.4, `None` 0 |

- Score: `(vector + complexity + privileges) / 8 * 10 * impact`, rounded to one decimal place
- Rating: 0.0 `None`, 0.1-3.9 `Low`, 4.0-6.9 `Medium`, 7.0-8.9 `High`, 9.0-10.0 `Critical`
- Allowed moves: `OPEN` -> `IN PROGRESS` -> `FIXED` -> `VERIFIED` -> `CLOSED`, or `FIXED` -> `IN PROGRESS` if the fix fails
- The person who moved it to `FIXED` cannot move it to `VERIFIED`
- Due dates use the same days as incidents

## Dashboard

| Method and path | Who | Get back in `data` |
|---|---|---|
| `GET /api/dashboard/summary` | Everyone logged in. Reporters get counts for their own reports | `openIncidents`, `openVulnerabilities`, `openCritical`, `overdue` |

- An incident is open when it is `NEW` or `IN PROGRESS`.
- A vulnerability is open when it is `OPEN`, `IN PROGRESS` or `FIXED`.
- Overdue means open and past `dueDate`.

## Users

| Method and path | Who | Send | Get back in `data` |
|---|---|---|---|
| `GET /api/admin/users` | Admin | | List of users |
| `PATCH /api/admin/users/:id` | Admin | `role` or `active` | The updated user |

## Questions to settle as a group

1. **Who can we assign to?** The assign dropdown needs a list of Analysts, but the SRS only gives a user list to Admins. Suggestion: add `GET /api/users/analysts` for Analysts and Admins, returning `_id` and `name` only.
2. **`POST /api/admin/users`** is in the SRS endpoint table, but no requirement uses it, because people register themselves. Suggestion: leave it out of Sprint 1.
3. **A vulnerability rated `None`** has no due date rule in the SRS. Suggestion: set `dueDate` to `null`.
4. **Vulnerability `category`** has no fixed list in the SRS. Suggestion for the form: `Hardcoded secret`, `Injection`, `XSS`, `Access control`, `Weak cryptography`, `Other`.

## Sprint 2

These are in the SRS and will be added here after Sprint Planning 2: `/api/scan`, `/api/notifications`, `/api/admin/rules`, `/api/admin/audit` and `/api/export/:type.csv`.
