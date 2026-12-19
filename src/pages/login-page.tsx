import type { SubmitEvent } from "react";
import { Navigate } from "react-router";
import ApiFeedback from "../components/api-feedback";
import PasswordInput from "../components/password-input";
import { useOperationContext } from "../components/operation-provider";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import useFormSubmission from "../hooks/use-form-submission";
import UiUtils from "../utils/ui-utils";
import "../styles/pages/login-page.css";

const LOGIN_FIELDS = ["username", "password"] as const;

export default function LoginPage() {
    const { LOGIN, CAT_VS_ZOMBIES } = NAVIGATION_ROUTES;
    const { authManager, isRestoringSession, user } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();

    if (isRestoringSession) {
        return <p role="status">Comprobando sesión…</p>;
    }

    if (user) {
        return <Navigate to={CAT_VS_ZOMBIES.path} replace />;
    }

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const username = UiUtils.readFormValue(data, "username");
        const password = UiUtils.readFormValue(data, "password");
        void submit(() => authManager.login({ username, password }));
    }

    return (
        <section className="login-page">
            <h1>{LOGIN.label}</h1>
            <form className="form-panel" method="post" onSubmit={handleSubmit}>
                <div className="form-field">
                    <label htmlFor="login-username">Usuario</label>
                    <input id="login-username" name="username" autoComplete="username" required />
                    <ApiFeedback error={error} field="username" />
                </div>
                <div className="form-field">
                    <label htmlFor="login-password">Contraseña</label>
                    <PasswordInput id="login-password" name="password" autoComplete="current-password" required />
                    <ApiFeedback error={error} field="password" />
                </div>
                <ApiFeedback error={error} fields={LOGIN_FIELDS} />
                <button className="form-action" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Entrando…" : "Entrar"}
                </button>
            </form>
        </section>
    );
}
