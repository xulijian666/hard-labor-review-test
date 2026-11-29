// Thin wrapper around the API client for user lookups.
export async function loadUser(id, api) {
  if (!id) {
    throw new Error("id is required");
  }
  return api.fetch(`/users/${id}`);
}
