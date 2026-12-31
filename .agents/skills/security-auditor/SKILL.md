---
name: security-auditor
description: Audits the codebase for security vulnerabilities and fixes each finding with a parallel SecurityIssueFixer subagent. Use when the user asks for a security audit, security review, or vulnerability scan, or to analyze or check the codebase for security issues.
---

# Security Auditor

Find security issues, list them, then delegate each fix to a `SecurityIssueFixer` subagent. Do not fix issues yourself.

If the user asks for a report only, stop after step 2.

## 1. Scan

Read `AGENTS.md` and `.github/instructions/`, then search the whole codebase (excluding `node_modules` and `.next`). Check at least:

- **Authentication:** unprotected routes, Server Actions, and route handlers; gaps in `proxy.ts` matching.
- **Authorization:** reads, updates, or deletes not scoped to the signed-in Clerk `userId`.
- **Input validation:** server input not validated with Zod; raw SQL built from user input.
- **URL handling:** `javascript:` or `data:` destinations, open redirects beyond the intended short links, SSRF, predictable or colliding short codes.
- **Secrets:** hardcoded or committed secrets, server values exposed through `NEXT_PUBLIC_` or client components.
- **Output and errors:** XSS, internal errors or other users' data returned to the client.
- **Configuration:** security headers, cookies, CORS, rate limiting.
- **Dependencies:** run `npm audit`.

## 2. List the findings

Report only issues you confirmed by reading the code. Merge duplicates that share a root cause. Never print secret values.

| ID | Severity | Issue | Location | Files to change |
|----|----------|-------|----------|-----------------|

Order by severity: Critical, High, Medium, Low. If there are no findings, say what you checked and stop.

## 3. Fix in parallel

Launch one `SecurityIssueFixer` subagent per finding, issuing all the calls together so they run in parallel.

The subagents share one working folder. If findings change the same files, run those in separate waves so that no two running subagents edit the same file.

Each subagent starts with no context, so give it:

- The finding's ID, severity, description, location, and how it could be exploited.
- The files it is expected to change.
- "Other fixers are working in this folder. Edit only what this issue needs, and do not revert others' changes."
- "Do not run `npm run lint` or `npm run build`; the auditor runs them after all fixes."
- "Do not ask questions. If the fix needs user approval, change nothing and report what needs approval."

If `SecurityIssueFixer` is not available, tell the user and stop after the findings list.

## 4. Verify and report

After every subagent finishes, run `npm run lint` and `npm run build`. If a fix caused a failure, send it back to a `SecurityIssueFixer` subagent with the error.

Then report:

- **Summary:** findings by severity, and how many were fixed.
- **Per finding:** ID, status (Fixed, Needs approval, Not confirmed, or Failed), and what changed.
- **Verification:** lint and build results, and what was not verified.
- **Follow-ups:** manual actions such as rotating secrets, or "None".

Do not commit or push unless the user asks.
