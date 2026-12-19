import type { ApiResponse } from "../api/api-response";
import type { LogPage, LogRecord } from "./log-record";

export type LogEntryProps = { readonly record: LogRecord };

export type LogPageResult = { readonly key: string; readonly response: ApiResponse<LogPage> };
