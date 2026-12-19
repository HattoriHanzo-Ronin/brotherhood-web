import type { ApiErrorResponse } from "./api-response";

export type ApiFeedbackProps = {
    readonly error: ApiErrorResponse | null;
    readonly field?: string;
    readonly exact?: boolean;
    readonly fields?: readonly string[];
};
