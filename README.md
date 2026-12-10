# Acme Tasks API (CodeRabbit enablement lab)
Tiny Express + SQLite API used to practice CodeRabbit workflows.
Conventions: parameterized SQL only, input validation on every route, no secrets in code, errors via `lib/errors.js`.

## Search and tags
See [docs/SEARCH.md](docs/SEARCH.md) for the task search, tag and rate-limit behavior.

## Demo: CodeRabbit v2 review harness

This branch (`demo/v2-harness-archive`) exists to show off CodeRabbit's v2 review harness on a realistic pull request. Read this first if you're running the demo for the first time.

### What this is

A small Express + SQLite API ("Acme Tasks"). This PR adds an "archive tasks" feature: archive and list-archived endpoints, a rate-limited export, and an admin-only delete.

The PR is deliberately written so that **it reads fine file by file**. The problems only appear when you follow the code into files the PR doesn't change. That is the situation the v2 harness is built for.

### What the v2 harness adds

From CodeRabbit's [launch post](https://coderabbit.ai/blog/v2-review-harness-usage-based-pricing-model):

- **Seven stages:** Understand, Plan, Review, Verify, Publish, plus two new ones.
- **Investigate:** the reviewer searches the codebase and hands open questions to research agents, following a change out to its callers and dependencies.
- **Parallel batch review:** smaller batches are reviewed in parallel, then merged.
- **Reconcile:** a final agent checks every finding against the whole PR.
- **Claimed results vs. v1:** 70% more cross-file bugs caught, 16% better recall of major issues.

There is no `.coderabbit.yaml` switch for this. It is a change to how reviews run, and per the launch post it applies to new customers (existing customers stay on v1). Check your org is on v2 before you start.

### Before you present

1. Make sure the PR for this branch is open against `feature/task-search` and CodeRabbit has finished reviewing it.
2. Read the review yourself first. Reviews vary run to run, so know what it actually said.
3. Have the presenter notes ready. They are kept out of the repo on purpose so the review cannot read them.

### Running the demo (about 10 minutes)

1. **Show the diff.** Open **Files changed**. Four small, reasonable-looking hunks. Say a reviewer who only reads the diff would likely approve it.
2. **Open CodeRabbit's review.** Look for findings that cite files this PR did not touch. Ask the audience how a diff-only reviewer would have found those.
3. **Name the stages as you go.** Evidence from unchanged files is Investigate. A finding that checks a claim in the docs against code elsewhere is Reconcile.
4. **Ask it live.** In a PR comment, ask CodeRabbit to explain one of its findings, or probe a route you are suspicious of, and let it trace through the code.
5. **Optional:** run the same diff on a v1 org and compare the cross-file findings.

### If CodeRabbit misses something

Reviews are probabilistic. Ask directly, for example: `@coderabbitai does the export rate limit share state with search?` Missed findings are still a good chat demo.

### Running the code

```bash
npm install   # better-sqlite3 needs a Node version with prebuilt binaries; CI uses Node 22
npm test
```

Note the tests are thin by design (this is a review demo, not a production service).

### Resetting

To rerun the demo, close the PR and push this branch under a new name.
