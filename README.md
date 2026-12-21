# Employee Leave Manager

A full-stack MERN app where employees apply for leave, managers approve or reject their team's requests, and admins manage users. Built for a technical assessment.

## Problem it solves
Leave requests in small teams are often tracked in chats and spreadsheets, so balances get out of sync and approvals get lost. This app keeps requests, balances and decisions in one place, and enforces the leave rules automatically.

## Features
- **JWT login** with hashed passwords and role-based access (Employee, Manager, Admin)
- **Employee:** leave balances (Casual 12, Sick 10, Earned 15), apply for leave, history, cancel requests
- **Manager:** see the team's pending and past requests, approve, or reject with a required comment
- **Admin:** create users, change roles, assign each employee's manager
- **Business rules** (enforced on the server):
  - no past start dates, and end date not before start date
  - weekends are not counted; a range with zero working days is rejected
  - no overlap with the employee's own Pending or Approved requests
  - request cannot exceed the remaining balance
  - status flow: Pending, then Approved or Rejected; Pending or Approved can be Cancelled, and an Approved request only before its start date (days are returned to the balance)
- Clear field-level error messages from the API, shown in the forms
- A glass-style React UI with CSS animations and original SVG illustrations

## Screenshots

### Employee
<img src="docs/screenshots/employee-1.png" alt="Employee dashboard" width="48%"> <img src="docs/screenshots/employee-2.png" alt="Employee leave history" width="48%">

### Manager
<img src="docs/screenshots/manager-1.png" alt="Manager dashboard" width="48%"> <img src="docs/screenshots/manager-2.png" alt="Manager approvals" width="48%">

### Admin
<img src="docs/screenshots/admin-1.png" alt="Admin users page" width="48%"> <img src="docs/screenshots/admin-2.png" alt="Admin create user" width="48%">

## Tech stack
MongoDB (Atlas) and Mongoose, Express.js, React (Vite), Node.js, JWT, bcryptjs, zod, Jest, plain CSS.

## Architecture
```
employee-leave-manager/
├── server/
│   ├── src/
│   │   ├── models/        # User, LeaveRequest
│   │   ├── routes/        # auth, users, leaves
│   │   ├── controllers/   # request handling
│   │   ├── services/      # business rules (apply, cancel, decide)
│   │   ├── validation/    # zod schemas
│   │   ├── middleware/    # auth, roles, validation, error handler
│   │   ├── scripts/       # create-admin / manager / employee
│   │   └── utils/         # dates, ApiError
│   └── tests/             # Jest tests
└── client/
    └── src/               # api client, auth context, pages, components, styles
```
Routes call controllers, controllers call services, and services hold the business rules and throw errors that one error handler turns into JSON responses.

### API summary
| Method | Endpoint | Who |
|---|---|---|
| POST | `/api/auth/login` | anyone |
| GET | `/api/users/me` | any logged-in user |
| POST, GET | `/api/users` | admin |
| PATCH | `/api/users/:id` | admin (role and manager) |
| POST | `/api/leaves` | employee |
| GET | `/api/leaves/me` | employee |
| PATCH | `/api/leaves/:id/cancel` | owner |
| GET | `/api/leaves/team` | manager, admin |
| PATCH | `/api/leaves/:id/decision` | manager of the employee, admin |

## Setup
**Requirements:** Node.js 18+ and a free MongoDB Atlas cluster.

```bash
git clone https://github.com/Hackytechy/employee-leave-manager.git
cd employee-leave-manager
```

**Server**
```bash
cd server
npm install
cp .env.example .env     # then edit .env
```
In `server/.env` set `MONGODB_URI` (your Atlas connection string, with a database name such as `/leave-manager`), a long random `JWT_SECRET`, and `PORT` (default 5001; on macOS, port 5000 is used by AirPlay).

**Create demo users** (passwords are typed by you):
```bash
npm run create-admin -- "Admin User" admin@example.com YourPassword1
npm run create-manager -- "Maya Manager" manager@example.com YourPassword1
npm run create-employee -- "Eli Employee" employee@example.com YourPassword1 manager@example.com
```

**Client**
```bash
cd ../client
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5001/api
```

## Run
Start the server and the client in two terminals:
```bash
cd server && npm run dev      # http://localhost:5001
cd client && npm run dev      # http://localhost:5173
```
Open http://localhost:5173 and log in with a demo user.

## Tests
```bash
cd server && npm test
```
15 Jest tests cover the leave rules (past dates, end before start, weekend-only ranges, overlap, back-to-back requests, balance limits, and cancellation cases) and the create-user validation.

## Known limitations
- No automatic leave-year rollover or carry-over of unused days
- Only weekends are excluded from day counts; there is no holiday calendar
- No email or in-app notifications, and no file attachments
- No refresh tokens, and logout is client-side only
- No pagination on list endpoints
- Admin cannot delete users or edit leave balances from the UI
- No team-overlap warning for managers, and no company-wide request view
- Overlap and balance checks are not wrapped in a database transaction, so a true simultaneous double-submit is possible
- The UI was checked manually in Chrome; there are no automated UI tests

## AI development experience (Code0)
I used the **Code0** VS Code extension, with **Claude Code** selected as the AI agent behind it. I set the scope, reviewed and trimmed the plans, approved each phase, and checked the results myself by running the tests, calling the API and clicking through the app as each role.

1. **Planning.** I asked Code0 to plan the app (models, endpoints, rules, tests, limitations). I reviewed it, chose full admin scope, dropped the delete endpoint and asked for phased work with a commit per phase because of the deadline. *Verified:* I read the plan against my requirements before approving it.
2. **Server foundation and leave rules.** Code0 built the server, models, auth, and the apply and cancel rules with 13 Jest tests. *Verified:* I ran `npm test` myself, and tested login with `curl`.
3. **Debugging a connection error.** The server failed with a DNS SRV error on Atlas. I asked Code0 to fix it, and it set public DNS servers in the server entry file. I also fixed a macOS port 5000 conflict by moving to 5001. *Verified:* the server connected and login returned the expected responses.
4. **React client.** Code0 built the login, employee, manager and admin pages and the glass-style UI. *Verified:* I logged in as each role, applied, approved, rejected and cancelled requests, and checked that balances changed correctly and that the error messages appeared.
5. **Fixing a bug I found.** Creating a user failed with "Validation failed". I traced it in the browser's Network tab to an invalid manager id, and asked Code0 to find the cause. It was an `id` versus `_id` mismatch in the dropdown. Code0 fixed it, made the API errors name the failing field, and added tests. *Verified:* the user was created in the UI, and all 15 tests pass.