import { useState } from "react";
import type { ApiErrorResponse, ApiResponse } from "../types/api/api-response";

export default function useFormSubmission() {
    const [isSubmitting, setSubmitting] = useState<boolean>(false);
    const [error, setError] = useState<ApiErrorResponse | null>(null);

    async function submit<T>(request: () => Promise<ApiResponse<T>>): Promise<ApiResponse<T>> {
        setError(null);
        setSubmitting(true);
        try {
            const result = await request();
            if (!result.success) {
                setError(result.error);
            }

            return result;
        } finally {
            setSubmitting(false);
        }
    }

    return { isSubmitting, error, submit };
}
