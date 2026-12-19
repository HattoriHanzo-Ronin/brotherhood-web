import type { ComponentPropsWithoutRef } from "react";

export type PasswordInputProps = Omit<ComponentPropsWithoutRef<"input">, "children" | "type"> & {
    readonly id: string;
    readonly visibilityLabel?: string;
};
