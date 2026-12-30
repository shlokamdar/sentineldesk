# SentinelDesk

A web platform where staff report security incidents and code vulnerabilities, and analysts triage, assign and close them. Group project for SIT725 Applied Software Engineering.

- **Trello board:** https://trello.com/b/Wi1RB0aa/sentineldesk-sit725-group-project
- **API contract:** [docs/API.md](docs/API.md). Read this before you build a page or an endpoint.

## Start here

1. Accept the GitHub invite, then clone the repo:

   ```bash
   git clone https://github.com/shlokamdar/sentineldesk.git
   cd sentineldesk
   ```

2. Check that Git uses the email on your GitHub account, so your commits show as yours:

   ```bash
   git config user.email
   ```

3. Find your first task below and move its Trello card to **Doing**.
4. Create a branch and start (see [How we work](#how-we-work)).

## First tasks

The task split is a draft until everyone confirms it. Your other tasks are on Trello.

| Who | First task | Branch | Waits for |
|---|---|---|---|
| Kevil | Express, MongoDB and MVC folders | `kevil/express-setup` | Nothing. Please merge this first |
| Zalak | Materialize layout and navigation bar | `zalak/layout` | Nothing |
| Shloka | Frontend structure and `public/js/api.js` | `shloka/project-setup` | Nothing |
| Dhyey | Severity calculator | `dhyey/severity-calculator` | Nothing, it is a plain function |
| Harmin | Audit log schema | `harmin/audit-schema` | Kevil's setup, to test it |
| Dhruvraj | Report Vulnerability form | `dhruvraj/report-vulnerability` | Zalak's layout, for the final look |

## Running the app

You need Node.js 20 or later and MongoDB 7 or later.

These commands work once the Express setup is merged. `npm run seed` also needs the seed script.

```bash
npm install
cp .env.example .env      # Windows Command Prompt: copy .env.example .env
npm run seed              # creates the first Admin and sample data
npm start                 # http://localhost:3000
npm test
```

Open `.env` and set your own `JWT_SECRET`. This prints a random one:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Never commit `.env`.** If you add a new setting, add its name to `.env.example` with a fake value.

## Folder plan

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

### Pages

Use these file names so the links in the navigation bar work.

| File in `public/` | Page | Owner |
|---|---|---|
| `login.html`, `register.html` | Login and Register | Zalak |
| `users.html` | User Management | Zalak |
| `dashboard.html` | Dashboard | Shloka |
| `report-incident.html` | Report Incident | Shloka |
| `incidents.html` | Incident Queue | Dhruvraj |
| `incident.html?id=...` | Incident Detail | Dhruvraj |
| `report-vulnerability.html` | Report Vulnerability | Dhruvraj |
| `vulnerabilities.html` | Vulnerability Queue | Dhruvraj |
| `vulnerability.html?id=...` | Vulnerability Detail | Dhruvraj |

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
