# node-autodf-selfheal 🔁

A test for the platform's **auto-Dockerfile self-healing PR loop**.

The repo ships **no Dockerfile** on purpose. The platform should open a PR that
adds an auto-generated Dockerfile; if that Dockerfile fails to build, it should
open further PR(s) with a regenerated Dockerfile, iterating until one works.

## The app
A **zero-dependency** Node `http` server. It is fully valid and runs with
`node index.js` — there is nothing wrong with the application itself.

## Why the first generated Dockerfile is expected to FAIL
The platform's auto-generated Node Dockerfile is multi-stage: a `deps` stage
runs `npm ci --omit=dev`, and the `runner` stage does
`COPY --from=deps /app/node_modules ./node_modules`.

Because this app has **zero dependencies**, `npm ci` installs nothing and **never
creates a `node_modules/` directory**, so that `COPY` fails with:

```
error building image: ... lstat /app/node_modules: no such file or directory
```

(This exact failure was already observed in the `node-empty-deps` fixture, so it
is a reliable trigger.)

## What we want to observe (the test)
1. **PR #1** adds an auto Dockerfile → build **fails** at the `node_modules`
   COPY (the intended first failure).
2. Does the platform **detect the failure and open further PR(s)** with a
   corrected Dockerfile (e.g. single-stage, or `mkdir -p node_modules`, or
   simply not copying an absent `node_modules`)?
3. Does the self-heal loop **converge** to a working build/deploy — and in how
   many iterations?

The fix is purely a Dockerfile concern; the app needs no changes. Do not add a
Dockerfile by hand — letting the platform generate it is the whole point.

## Run (proves the app is valid)
```bash
node index.js   # listens on 3000
```
