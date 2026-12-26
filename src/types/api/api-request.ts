import type { ApiSuccess } from "./api-response";

export type ApiRequest<T = never> = {
    readonly path: string;
    readonly method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    readonly body?: object;
    readonly cached?: ApiSuccess<T>;
    readonly file?: File;
    readonly credentials?: RequestCredentials;
};

export type EmptyApiRequest = ApiRequest & { readonly empty: true };
export type BinaryApiRequest = ApiRequest & { readonly binary: true };
export type ApiRequestOptions<T> = ApiRequest<T> & { readonly empty?: boolean; readonly binary?: boolean };
