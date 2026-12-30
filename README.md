# SentinelDesk

SentinelDesk is a web platform for small organisations that have no dedicated security team. Staff report security incidents and code vulnerabilities in one place, and analysts triage, assign and close them with a full record of who did what.

> **Status:** in development. The features below are planned and are being built in two sprints.

## Features

- **Roles:** Reporter, Analyst and Admin, each seeing only what they should
- **Incidents:** report, assign and track from `NEW` to `CLOSED`, with a timeline of notes
- **Vulnerabilities:** a calculated severity score, due dates and a separate check that each fix works
- **Code scanning:** find hardcoded secrets and unsafe patterns in pasted code or a small file
- **Dashboard:** open, critical and overdue items at a glance
- **Audit log:** an append-only record of logins and changes

## Tech stack

Node.js, Express (MVC), MongoDB with Mongoose, vanilla JavaScript, Materialize CSS, JWT and bcrypt, Chart.js, and Mocha, Chai and Supertest for testing.

## Getting started

You need Node.js 20 or later and MongoDB 7 or later.

These commands work once the Express setup is merged. `npm run seed` also needs the seed script.

```bash
git clone https://github.com/shlokamdar/sentineldesk.git
cd sentineldesk
npm install
cp .env.example .env      # Windows Command Prompt: copy .env.example .env
npm run seed              # creates the first Admin and sample data
npm start                 # http://localhost:3000
npm test
```

Before you start the app, open `.env` and set your own `JWT_SECRET`. This prints a random one:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Documentation

- [API contract](docs/API.md)
- [Contributing guide](CONTRIBUTING.md): folder structure, page names and how we work
- [Trello board](https://trello.com/b/Wi1RB0aa/sentineldesk-sit725-group-project)

## About

Built by a team of six for SIT725 Applied Software Engineering at Deakin University. The severity score is a simplified teaching model, not an official CVSS calculation.
