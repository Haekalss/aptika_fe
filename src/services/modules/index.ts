import { api } from "./client";
export { api };

// Re-export all sub-modules
export * from "./auth";
export * from "./spd";
export * from "./integration";
export * from "./admin";
export * from "./taskManagement";
export * from "./smkiAudit";
export * from "./smkiOperasional";

export default api;
