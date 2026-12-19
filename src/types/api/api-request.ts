import type { ApiSuccess } from "./api-response";

export type ApiRequest<T = never> = {
    readonly path: string;
    readonly method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    readonly body?: object;
    readonly cached?: ApiSuccess<T>;
};

export type EmptyApiRequest = ApiRequest & { readonly empty: true };
export type ApiRequestOptions<T> = ApiRequest<T> & { readonly empty?: boolean };
