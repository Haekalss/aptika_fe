/** Tipe data bersama untuk halaman panel admin (dibaca dari API, bukan dummy). */
export interface AdminStats {
  total_users: number;
  active_users: number;
  inactive_users: number;
  admin_count: number;
  active_services: number;
  total_services: number;
  is_super_admin: boolean;
  per_bidang?: Array<{
    bidang_id: number;
    bidang_name: string;
    bidang_code: string;
    total: number;
    active: number;
    inactive: number;
    admins: number;
  }>;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  position?: string;
  phone?: string;
  is_active: number;
  bidang_id?: number;
  bidang?: { id: number; name: string; code: string };
}

export interface AdminBidang {
  id: number;
  name: string;
  code: string;
}

export interface AdminSession {
  token_id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  last_used_at: string;
  created_at: string;
}

export interface AdminMatrixService {
  service_id: number;
  parent_id?: number | null;
  code: string;
  name: string;
  is_enabled: boolean;
}

export interface AdminBidangMatrix {
  bidang_id: number;
  bidang_code: string;
  bidang_name: string;
  services: AdminMatrixService[];
}

export interface AdminAuditEntry {
  id: number;
  action: string;
  description: string;
  ip_address: string;
  created_at: string;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  causer?: { id: number; name: string; email: string } | null;
}
