import { useState } from "react";
import type { PasswordInputProps } from "../types/forms/password-input";

export default function PasswordInput(props: PasswordInputProps) {
    const { id, visibilityLabel = "contraseña", ...inputProps } = props;
    const [isVisible, setVisible] = useState<boolean>(false);
    const action = `${isVisible ? "Ocultar" : "Mostrar"} ${visibilityLabel}`;

    return (
        <div className="password-input">
            <input {...inputProps} id={id} type={isVisible ? "text" : "password"} />
            <button
                type="button"
                className="password-visibility"
                aria-label={action}
                aria-controls={id}
                title={action}
                data-visible={isVisible}
                disabled={inputProps.disabled}
                onClick={() => setVisible((visible) => !visible)}
            >
                <span className="password-visibility-icon" aria-hidden="true" />
            </button>
        </div>
    );
}
