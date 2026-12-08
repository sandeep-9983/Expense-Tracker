import { isSupabaseConfigured } from "../lib/supabase.ts";
import { LocalRepository } from "./localRepository.ts";
import { SupabaseRepository } from "./supabaseRepository.ts";
import { AppError, type FinanceRepository } from "./repository.ts";

const localRepo = new LocalRepository();
const supabaseRepo = isSupabaseConfigured ? new SupabaseRepository() : null;

export function getRepository(): FinanceRepository {
  if (supabaseRepo) {
    return supabaseRepo;
  }
  if (import.meta.env?.PROD) {
    throw new AppError(
      "Supabase is not configured for production. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your deployment environment variables and redeploy.",
      500,
      "SUPABASE_NOT_CONFIGURED"
    );
  }
  return localRepo;
}

export { AppError, SYSTEM_DEFAULT_CATEGORIES, type FinanceRepository, type UserFinanceData } from "./repository.ts";
export { LocalRepository } from "./localRepository.ts";
export { SupabaseRepository } from "./supabaseRepository.ts";
