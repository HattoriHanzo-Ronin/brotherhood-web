import type { ApiSuccess } from "../api/api-response";
import type { LogPage, LogPageQuery } from "./log-record";

export type CachedLogPageRequest = LogPageQuery & { readonly cached?: ApiSuccess<LogPage> };
