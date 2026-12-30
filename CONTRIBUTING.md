# Contributing

A guide for the project team. Tasks and owners are on the [Trello board](https://trello.com/b/Wi1RB0aa/sentineldesk-sit725-group-project).

## Start here

1. Accept the GitHub invite and follow [Getting started](README.md#getting-started).
2. Check that Git uses the email on your GitHub account, so your commits show as yours: `git config user.email`
3. Find your card on Trello and move it to **Doing**.
4. Read [docs/API.md](docs/API.md) before you build a page or an endpoint.
5. Create a branch and start.

## How we work

One branch per task. Nobody pushes straight to `main`.

```bash
git checkout main
git pull
git checkout -b yourname/short-task-name
# work, then:
git add .
git commit -m "Add incident queue filters"
git push -u origin yourname/short-task-name
```

1. Open a pull request into `main`.
2. Ask one teammate to check it.
3. Merge it, delete the branch and move the Trello card to **Done**.

- Push your own work from your own GitHub account.
- Commit small and merge every day or two. Work left on a branch does not show in GitHub Insights.
- If you change what an endpoint takes or returns, update `docs/API.md` in the same pull request.

A task is done when it works on a fresh `main`, shows clear error messages, has tests if it is an endpoint, and has been checked by a teammate.

**Never commit `.env`.** If you add a new setting, add its name to `.env.example` with a fake value.

## Folder structure

```
server.js        starts the app
routes/          URL paths, no logic
controllers/     read the request, send the reply
services/        the rules, such as severity and status changes
models/          Mongoose schemas
middleware/      login check, role check, validation, errors
scripts/seed.js  first Admin and sample data
test/            Mocha tests
public/          everything the browser loads
  css/
  js/api.js      the only file that calls fetch()
docs/API.md      what each endpoint takes and returns
```

## Page names

Use these file names so the links in the navigation bar work.

| File in `public/` | Page |
|---|---|
| `login.html`, `register.html` | Login and Register |
| `users.html` | User Management |
| `dashboard.html` | Dashboard |
| `report-incident.html` | Report Incident |
| `incidents.html` | Incident Queue |
| `incident.html?id=...` | Incident Detail |
| `report-vulnerability.html` | Report Vulnerability |
| `vulnerabilities.html` | Vulnerability Queue |
| `vulnerability.html?id=...` | Vulnerability Detail |

## Calling the API from a page

Load your page script with `type="module"` and use `api.js`. It adds the login token and unwraps the reply for you.

```js
import { api } from './api.js';

const incidents = await api.get('/incidents', { status: 'NEW' });

try {
  await api.post('/incidents', { title, category, description, severity, affectedAsset });
} catch (error) {
  errorBox.textContent = error.message;
}
```

Show user data with `textContent`, never `innerHTML`. This is our protection against XSS (NFR1 in the SRS).
