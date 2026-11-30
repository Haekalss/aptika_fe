/**
 * Facade Re-export untuk kompatibilitas ke belakang (Backward Compatibility).
 * File ini mengarahkan seluruh import lama ke modular services di folder modules/
 * agar tidak ada broken imports di seluruh halaman aplikasi.
 */

import { api } from "./modules/client";
export { api };

export * from "./modules/auth";
export * from "./modules/spd";
export * from "./modules/integration";
export * from "./modules/admin";
export * from "./modules/taskManagement";
export * from "./modules/smkiAudit";
export * from "./modules/smkiOperasional";

export default api;
