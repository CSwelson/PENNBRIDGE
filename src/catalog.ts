import { supabase } from "./supabase";

export async function readCatalog<T>(table: string): Promise<T[] | null> {
  const { data, error } = await supabase.from(table).select("*").order("sort_order");
  if (error || !data?.length) return null;
  return data as T[];
}
