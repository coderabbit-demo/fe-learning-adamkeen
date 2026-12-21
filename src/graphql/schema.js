// WIP experiment: GraphQL schema for tasks. Not wired into the app.
export const typeDefs = `
  type Task { id: ID! title: String! done: Boolean! }
  type Query { tasks: [Task!]! }
`;
// TODO: resolvers, auth context, pagination
