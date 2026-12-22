# Team workspaces and permissions

Tasks now live in a team. Every request to `/tasks` and `/teams/members` must send:

- `Authorization: Bearer <user id>`
- `x-team-id: <team id>`

## Roles

| Role   | Read | Create | Update | Delete | Manage members |
|--------|------|--------|--------|--------|----------------|
| owner  | yes  | yes    | yes    | yes    | yes            |
| admin  | yes  | yes    | yes    | yes    | yes            |
| member | yes  | yes    | yes    | no     | no             |
| viewer | yes  | no     | no     | no     | no             |

## Notes

- Users who are not members of the team get `403`.
- Only team owners and admins can add, change or remove members.
- Existing tasks have no team. Assign them to a team before they show up in `/tasks`.
