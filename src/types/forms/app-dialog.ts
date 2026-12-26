import type { ReactNode } from "react";
import type { ApiResponse } from "../api/api-response";

export type AppDialogProps = {
    readonly title: string;
    readonly description?: string;
    readonly children: ReactNode;
    readonly onCancel: () => void;
    readonly isSubmitting?: boolean;
};

export type DeleteDialogProps = Pick<AppDialogProps, "title" | "description" | "onCancel"> & {
    readonly onConfirm: () => Promise<ApiResponse<unknown>>;
};
