const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True for a database row id (a UUID). Anything else is rejected before it reaches Supabase. */
export const isUuid = (id: string) => UUID.test(id);
