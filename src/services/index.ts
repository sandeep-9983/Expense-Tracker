import { isSupabaseConfigured } from "../lib/supabase.ts";
import { LocalRepository } from "./localRepository.ts";
import { SupabaseRepository } from "./supabaseRepository.ts";
import type { FinanceRepository } from "./repository.ts";

const localRepo = new LocalRepository();
const supabaseRepo = isSupabaseConfigured ? new SupabaseRepository() : null;

export function getRepository(): FinanceRepository {
  return supabaseRepo ?? localRepo;
}

export { AppError, SYSTEM_DEFAULT_CATEGORIES, type FinanceRepository, type UserFinanceData } from "./repository.ts";
export { LocalRepository } from "./localRepository.ts";
export { SupabaseRepository } from "./supabaseRepository.ts";
