import { GENERAL_ROUTES_1 } from "./routes/general-routes-1";
import { GENERAL_ROUTES_2 } from "./routes/general-routes-2";
import { SMKI_ROUTES_1 } from "./routes/smki-routes-1";
import { SMKI_ROUTES_2 } from "./routes/smki-routes-2";
import { SMKI_CREATE_ROUTES_1 } from "./routes/smki-create-routes-1";
import { SMKI_CREATE_ROUTES_2 } from "./routes/smki-create-routes-2";
import type { NavRouteItem } from "./route-types";

export const NAV_ROUTE_REGISTRY: NavRouteItem[] = [
  ...GENERAL_ROUTES_1,
  ...GENERAL_ROUTES_2,
  ...SMKI_ROUTES_1,
  ...SMKI_ROUTES_2,
  ...SMKI_CREATE_ROUTES_1,
  ...SMKI_CREATE_ROUTES_2,
];
