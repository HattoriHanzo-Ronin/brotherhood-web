export type ApiRequest = {
    readonly path: string;
    readonly method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    readonly body?: object;
};

export type EmptyApiRequest = ApiRequest & { readonly empty: true };
export type ApiRequestOptions = ApiRequest & { readonly empty?: boolean };
