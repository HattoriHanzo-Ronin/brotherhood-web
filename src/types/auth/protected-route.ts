import type { Role } from "./session";

export type ProtectedRouteProps = { readonly role?: Role; readonly scope?: Role };
