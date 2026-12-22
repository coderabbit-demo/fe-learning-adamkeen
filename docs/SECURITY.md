# Security model

This document describes how the Acme Tasks API authenticates callers and protects data.

## Authentication
- Passwords are hashed with bcrypt before they are stored.
- Session tokens are signed with HMAC-SHA256 and expire after one hour.
- API keys are shown once at creation and stored only as a hash.
- The legacy numeric bearer token is no longer accepted.

## Authorization
- Roles (`user`, `admin`) are read from the database on every request. Clients cannot set their own role.
- Every task, attachment and API key route checks that the resource belongs to the caller.
- Admin routes require the `admin` role.

## Outbound requests
- Import and webhook URLs must be `https` and are checked against an allowlist of hosts.
- Outbound requests never include the caller's credentials.

## Data handling
- CORS is restricted to the web app origin.
- Secrets are read from the environment and never logged.
- Error responses do not include stack traces.
