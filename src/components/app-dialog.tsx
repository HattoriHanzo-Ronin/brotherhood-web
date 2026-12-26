import { useEffect, useId, useRef } from "react";
import type { AppDialogProps } from "../types/forms/app-dialog";
import "../styles/components/app-dialog.css";

export default function AppDialog(props: AppDialogProps) {
    const { title, description, children, onCancel, isSubmitting } = props;
    const dialog = useRef<HTMLDialogElement>(null);
    const id = useId();

    useEffect(() => {
        const element = dialog.current;
        const previousFocus = element?.ownerDocument.activeElement;
        element?.showModal();
        return () => {
            element?.close();
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
                previousFocus.focus({ preventScroll: true });
            }
        };
    }, []);

    return (
        <dialog
            className="app-dialog"
            ref={dialog}
            aria-labelledby={`${id}-title`}
            aria-describedby={description ? `${id}-description` : undefined}
            aria-busy={isSubmitting || undefined}
            onCancel={(event) => {
                event.preventDefault();
                if (!isSubmitting) {
                    onCancel();
                }
            }}
        >
            <div className="app-dialog-content">
                <h2 id={`${id}-title`}>{title}</h2>
                {description && (
                    <p id={`${id}-description`} className="app-dialog-description">
                        {description}
                    </p>
                )}
                {children}
            </div>
        </dialog>
    );
}
