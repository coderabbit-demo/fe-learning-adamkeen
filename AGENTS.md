# Coding guidelines

These rules apply to everything in this repository.

## Errors
- Routes report errors with `next(new HttpError(status, message))` from `src/lib/errors.js`.
- Never write an error response directly with `res.status(...).json(...)` inside a route. The shared `errorHandler` formats every error response.

## Database
- Use prepared statements with `?` placeholders for every query. Never build SQL with string concatenation or template literals.

## Validation
- Validate and parse request input at the top of each route before touching the database.
