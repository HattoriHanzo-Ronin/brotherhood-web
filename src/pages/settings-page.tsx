import { useState } from "react";
import type { SubmitEvent } from "react";
import ApiFeedback from "../components/api-feedback";
import PasswordInput from "../components/password-input";
import { useOperationContext } from "../components/operation-provider";
import UserEditor from "../components/user-editor";
import USER_ROLE from "../config/auth/user-role";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import useFormSubmission from "../hooks/use-form-submission";
import type { UsernameFormProps } from "../types/auth/settings";
import UiUtils from "../utils/ui-utils";
import "../styles/pages/settings-page.css";

const USERNAME_FIELDS = ["username"] as const;
const PASSWORD_FIELDS = ["currentPassword", "newPassword"] as const;

function UsernameForm(props: UsernameFormProps) {
    const { id, username } = props.user;
    const { executeApiRequest, authManager } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();
    const [notice, setNotice] = useState<string>("");

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setNotice("");
        const input = UiUtils.readFormValue(new FormData(event.currentTarget), "username").trim();
        if (input === username) {
            return;
        }

        const result = await submit(() => executeApiRequest((api) => api.updateUsername({ id, username: input })));
        if (result.success) {
            authManager.updateUsername({ id, username: result.data.username });
            setNotice("Nombre de usuario actualizado.");
        }
    }

    return (
        <form className="form-panel" method="post" onSubmit={(event) => void handleSubmit(event)}>
            <h2>Nombre de usuario</h2>
            <div className="form-field">
                <label htmlFor="account-username">Usuario</label>
                <input
                    id="account-username"
                    name="username"
                    defaultValue={username}
                    key={username}
                    autoComplete="username"
                    required
                />
                <ApiFeedback error={error} field="username" />
            </div>
            <ApiFeedback error={error} fields={USERNAME_FIELDS} />
            <p className="form-notice" role="status">
                {notice}
            </p>
            <button className="form-action" type="submit" disabled={isSubmitting}>
                Guardar nombre
            </button>
        </form>
    );
}

function PasswordForm() {
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();
    const [notice, setNotice] = useState<string>("");

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setNotice("");
        const form = event.currentTarget;
        const data = new FormData(form);
        const password = {
            currentPassword: UiUtils.readFormValue(data, "currentPassword"),
            newPassword: UiUtils.readFormValue(data, "newPassword")
        };
        const result = await submit(() => executeApiRequest((api) => api.updatePassword(password)));
        if (result.success) {
            form.reset();
            setNotice("Contraseña actualizada.");
        }
    }

    return (
        <form className="form-panel" method="post" onSubmit={(event) => void handleSubmit(event)}>
            <h2>Contraseña</h2>
            <div className="form-field">
                <label htmlFor="account-current-password">Contraseña actual</label>
                <PasswordInput
                    id="account-current-password"
                    visibilityLabel="contraseña actual"
                    name="currentPassword"
                    autoComplete="current-password"
                    required
                />
                <ApiFeedback error={error} field="currentPassword" />
            </div>
            <div className="form-field">
                <label htmlFor="account-new-password">Nueva contraseña</label>
                <PasswordInput
                    id="account-new-password"
                    visibilityLabel="contraseña nueva"
                    name="newPassword"
                    autoComplete="new-password"
                    required
                />
                <ApiFeedback error={error} field="newPassword" />
            </div>
            <ApiFeedback error={error} fields={PASSWORD_FIELDS} />
            <p className="form-notice" role="status">
                {notice}
            </p>
            <button className="form-action" type="submit" disabled={isSubmitting}>
                Guardar contraseña
            </button>
        </form>
    );
}

export default function SettingsPage() {
    const { admin } = USER_ROLE;
    const { user } = useOperationContext();

    if (!user) {
        return null;
    }

    return (
        <section className="settings-page">
            <h1>{NAVIGATION_ROUTES.SETTINGS.label}</h1>
            <UsernameForm key={user.id} user={user} />
            <PasswordForm key={user.id} />
            {user.roles.includes(admin) && user.scope?.includes(admin) && <UserEditor key={user.id} account={user} />}
        </section>
    );
}
