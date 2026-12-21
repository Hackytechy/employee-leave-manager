# Development notes (Code0 activities)

## 1. Planning the app
- Asked: plan the Employee Leave Manager (scope, roles, rules).
- Result: a 5-phase plan with models, endpoints, tests and limitations.
- I checked/changed: trimmed the scope for the deadline, dropped the delete endpoint, kept styling basic.

## 2. Phase 1: server foundation
- Asked: build server setup, models, auth and role middleware.
- Result: Express server, User and LeaveRequest models, JWT login.
- I verified: after fixing an Atlas DNS (SRV) error and a port 5000 clash with macOS, the server connects to Atlas, and a login with an unknown user returns 401.

## 3. Phase 2: leave rules and tests
- Asked: apply and cancel rules with Jest tests.
- Result: 13 tests covering the business rules.
- I verified: ran npm test myself, 13 of 13 passed.