# Front-End Security Review — K-pop Product Management System

A self-directed security review of the client-side code from a university
group project, carried out after the coursework was submitted.

## Background

The base application is a K-pop merchandise management system built by a
five-person team. **I was the front-end developer** — I designed the UI and
built the client-side pages in HTML, CSS, and JavaScript, then integrated
them with the team's REST API. The Node.js web service and MySQL schema were
built by other team members.

This repository contains that codebase plus the security work I did on my own
front-end code afterwards. It is not a rewrite of the application.

## What's here

**[SECURITY.md](SECURITY.md)** — the full review: method, findings, fixes,
and limitations.

Summary of what the review found and changed:

| Finding | Severity | Outcome |
|---|---|---|
| Stored XSS in three product-rendering files | High | Fixed — output escaping added |
| 9 dependency vulnerabilities (1 critical, 5 high) | Mixed | Fixed — 9 → 0 |
| 4 ESLint `detect-object-injection` warnings | — | Reviewed, assessed as false positives |
| Client-controlled `admin_ID` | Medium | Out of scope — reported to the team |

The most serious issue, stored XSS, was found by manual code review — neither
`npm audit` nor `eslint-plugin-security` detected it.

## Stored XSS — before and after

The same payload (`<img src=x onerror=alert(1)>`) as a product name, rendered
through the vulnerable code path and through the patched one:

| Unescaped — script executes | Escaped — renders as inert text |
|---|---|
| ![XSS fires](docs/security/xss-before.png) | ![XSS neutralised](docs/security/xss-after.png) |

Dependency scan results are in [SECURITY.md](SECURITY.md).

## Tools

`npm audit` · ESLint with `eslint-plugin-security` · manual review against the
OWASP Top 10 · browser DevTools for payload verification

## Original project

The unmodified group project lives at
[kpop-product-management](https://github.com/Kaninnat-phu/kpop-product-management).

Album artwork in the application is the property of the respective
entertainment companies and appears here for non-commercial academic
demonstration only.
