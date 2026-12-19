import type LOG_LEVEL from "../../config/logs/log-level";

export type LogLevel = (typeof LOG_LEVEL)[keyof typeof LOG_LEVEL];

type LogValue = string | number | boolean | null | LogValue[] | { readonly [key: string]: LogValue };

export type LogRecord = {
    readonly timestamp: string;
    readonly level: LogLevel;
    readonly service: "main-api";
    readonly source: string;
    readonly event: string;
    readonly message: string;
    readonly context?: string;
    readonly httpPath?: string;
    readonly error?: LogValue;
};

export type LogPage = {
    readonly records: readonly LogRecord[];
    readonly nextPage: number | null;
    readonly totalPages: number;
};

export type LogPageQuery = {
    readonly date: string;
    readonly page?: number;
    readonly level?: LogLevel;
};
