import { useQuery, type QueryKey } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";

/** Admin data is read in the browser with the signed-in session, so RLS applies. */
export function useAdminQuery<T>(queryKey: QueryKey, queryFn: () => Promise<T>) {
  const { isAdmin } = useAuth();
  return useQuery({ queryKey, queryFn, enabled: isAdmin });
}
