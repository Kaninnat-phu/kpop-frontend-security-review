# Security Review — Front-End

A self-directed security review of the client-side code I wrote for this
project, carried out after the coursework was submitted.

**Scope:** the front-end (`sec2_gr8_fe_src`) only — the pages, scripts, and
dependencies I authored. The Node.js web service and MySQL schema were built
by other team members and were not reviewed, though findings that surfaced at
the integration boundary are noted below.

**Date:** September 2026

---

## Method

| Layer | Tool / approach |
|---|---|
| Dependency vulnerabilities | `npm audit` |
| Static analysis (SAST) | ESLint + `eslint-plugin-security` |
| Manual review | Read every file in `js/` against the OWASP Top 10 |
| Verification | Browser DevTools console, live payload testing |

Both `sec2_gr8_fe_src` and `sec2_gr8_ws_src` have their own `package.json`,
so `npm audit` has to be run in each directory separately. Running it at the
repository root scans nothing and reports clean — a misleading result.

---

## 1. Dependency vulnerabilities — fixed

`npm audit` reported **9 vulnerabilities (1 critical, 5 high, 3 moderate)`,
including a ReDoS in `picomatch` and three denial-of-service advisories in
`qs`. Both are transitive dependencies pulled in via Express and nodemon
rather than packages the application imports directly.

Resolved with `npm audit fix`, which stayed within semver-compatible ranges
and required no code changes. The application was restarted afterwards to
confirm nothing broke.

**Result: 9 → 0.**

| Before | After |
|---|---|
| ![npm audit before](docs/security/audit-before.png) | ![npm audit after](docs/security/audit-after.png) |

**Impact assessment:** these are availability issues, not remote code
execution. For a coursework application on localhost the practical risk is
low; for an internet-facing deployment a remotely triggerable DoS in query
string parsing would matter.

---

## 2. Stored XSS in product rendering — fixed

**Severity: high · OWASP A03: Injection**

Three files built HTML with template literals and assigned the result to
`innerHTML`, interpolating product fields straight from the API without
escaping:

- `js/AddEdit.js` — admin product table
- `js/Homep.js` — storefront "New Arrival" list
- `js/SearchPage.js` — search results

```js
row.innerHTML = `<td>${product.Name}</td>...`;
```

A product name such as `<img src=x onerror=alert(1)>` is therefore parsed as
HTML and executes in the browser of every visitor who loads the page. Because
the payload is persisted through the admin form and served back to all users,
this is **stored** XSS rather than reflected — one injection affects everyone.

The product name was also interpolated into an `alt="..."` attribute, so a
payload containing a double quote could break out of the attribute even where
tags were not involved.

### Root cause

The client-side code that handles direct user input was already safe —
`showModal()` and `updateRecentSearches()` both use `textContent`. The gap was
data arriving from the team's own API, which was implicitly trusted. The trust
boundary was drawn in the wrong place: data is untrusted because of where it
originated, not because of which system last handled it.

### Fix

Added an `escapeHtml()` helper and applied it to every interpolated value:

```js
function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
```

Values interpolated into inline `onclick` handlers are a different context —
HTML escaping does not make them safe there — so those were coerced with
`Number()` instead.

### Verification

Tested both paths in the browser console with the same payload:

| Unescaped (`innerHTML` directly) | Escaped (through the fixed renderer) |
|---|---|
| ![XSS fires](docs/security/xss-before.png) | ![XSS neutralised](docs/security/xss-after.png) |

The payload executes when written directly to `innerHTML`, and renders as
inert text when passed through the patched code path.

---

## 3. ESLint findings — reviewed, not fixed

`eslint-plugin-security` reported 4 warnings, all
`security/detect-object-injection` in `js/Homep.js` (lines 92 and 95):

```js
slides[i].className = slides[i].className.replace(" active", "");
```

**Assessed as false positives.** The indices come from a loop counter bounded
by `slides.length`, and `slideIndex` is clamped by the two guard conditions
above it. No user-controlled value reaches the bracket access. The rule fires
on any non-literal property access and is known to be noisy.

No change made. Recorded here so the reasoning is visible rather than silently
suppressed.

---

## 4. Client-controlled `admin_ID` — out of scope, reported to the team

**Severity: medium · OWASP A01: Broken Access Control**

`js/AddEdit.js` hardcodes `admin_ID` to `'AD1'` in the browser and submits it
with every create and update request. The identity recorded against a product
change is therefore supplied by the client and can be altered from DevTools,
which makes the audit trail unreliable.

This cannot be fixed in the front-end. The server should derive the admin
identity from the authenticated session and ignore any value sent by the
client. Raised with the team member who owns the web service.

---

## What the tools missed

The most serious issue in this review — stored XSS across three files — was
**not** found by either automated tool. `npm audit` only inspects declared
dependencies, and `eslint-plugin-security` targets patterns such as `eval` and
unsafe regular expressions; it does not track tainted data into `innerHTML`
sinks. Every XSS finding here came from reading the code.

Between them the tools produced 13 findings: 9 real dependency issues and 4
false positives. Manual review produced the 3 findings that actually mattered.

A tangential observation: Chrome now blocks pasting into the DevTools console
until the user types `allow pasting`, which is a mitigation for self-XSS —
a class of attack aimed at the user rather than the code. Worth noting that
input escaping and that warning defend different layers of the same problem.

---

## Limitations

- Front-end only. The web service, database schema, and SQL query construction
  were not reviewed; SQL injection is therefore unassessed.
- No DAST or dependency-confusion checks were run.
- Authentication and session handling were reviewed only where the front-end
  touches them. The README already notes that passwords are stored in
  plaintext — a server-side issue outside this review's scope.
- Static review with targeted manual verification; not a penetration test.
