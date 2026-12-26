import { useState } from "react";
import type { SubmitEvent } from "react";
import USER_ROLE from "../config/auth/user-role";
import useFormSubmission from "../hooks/use-form-submission";
import type { Role } from "../types/auth/session";
import type { CreateUserRequest } from "../types/users/user-record";
import UiUtils from "../utils/ui-utils";
import ApiFeedback from "./api-feedback";
import type { UserEditorProps } from "../types/users/user-editor";
import { useOperationContext } from "./operation-provider";
import PasswordInput from "./password-input";
import "../styles/components/user-editor.css";

const USER_FIELDS = ["username", "password", "active", "roles", "scope", "main_account_id"] as const;
const ROLES = Object.values(USER_ROLE);

function toggleRole(roles: Role[], role: Role, selected: boolean): Role[] {
    return selected ? [...roles, role] : roles.filter((value) => value !== role);
}

export default function UserEditor(props: UserEditorProps) {
    const account = "account" in props ? props.account : undefined;
    const management = "account" in props ? undefined : props;
    const { user, users, administrator = account, onSaved, onCancel } = management ?? {};
    const { admin, cvz } = USER_ROLE;
    const { executeApiRequest, authManager } = useOperationContext();
    const isSuperAdmin = Boolean(administrator?.roles.includes(admin) && administrator.scope?.includes(admin));
    const availableRoles = administrator?.roles.includes(admin)
        ? ROLES.filter((role) => isSuperAdmin || administrator.scope?.includes(role))
        : [];
    const canAssignRoles = availableRoles.length > 0;
    const [roles, setRoles] = useState<Role[]>(
        account?.roles ??
            user?.roles ??
            (user ? [] : availableRoles.filter((role) => role === cvz || availableRoles.length === 1))
    );
    const [scope, setScope] = useState<Role[]>(account?.scope ?? user?.scope ?? [cvz]);
    const [notice, setNotice] = useState<string>("");
    const { error, submit, isSubmitting } = useFormSubmission();
    const hasAdminRole = roles.includes(admin);
    const hasProtectedScope = (account ?? user)?.scope?.includes(admin) ?? false;
    const availableAccounts = users?.filter(function isAvailableAccount({ id, secondary_account_id }) {
        return id !== user?.id && (!secondary_account_id || secondary_account_id === user?.id);
    });
    const mainAccountId = user?.main_account_id;
    const hasListedMainAccount = availableAccounts?.some(({ id }) => id === mainAccountId);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (account) {
            if (!isSuperAdmin) {
                return;
            }

            setNotice("");
            await submit(async function savePermissions() {
                const result = await executeApiRequest((api) => api.updateUser({ id: account.id, roles, scope }));
                if (result.success) {
                    const session = await authManager.restoreSession();
                    setNotice(
                        session.success
                            ? "Permisos actualizados."
                            : "Permisos guardados. Vuelve a iniciar sesión para aplicarlos."
                    );
                }

                return result;
            });
            return;
        }

        const data = new FormData(event.currentTarget);
        const username = UiUtils.readFormValue(data, "username").trim();
        const password = UiUtils.readFormValue(data, "password");
        const active = data.has("active");
        const selectedAccountId = UiUtils.readFormValue(data, "main_account_id");
        const accountLink: Pick<CreateUserRequest, "main_account_id"> =
            selectedAccountId === (user?.main_account_id ?? "") ? {} : { main_account_id: selectedAccountId || null };
        const access: Pick<CreateUserRequest, "roles" | "scope"> = {
            ...(canAssignRoles && { roles }),
            ...(isSuperAdmin && hasAdminRole && { scope })
        };
        const result = await submit(function save() {
            return executeApiRequest((api) => {
                if (!user) {
                    return api.createUser({ username, password, active, ...access, ...accountLink });
                }

                return api.updateUser({
                    id: user.id,
                    username,
                    active,
                    ...access,
                    ...accountLink,
                    password: password || undefined
                });
            });
        });

        if (result.success) {
            onSaved?.(result.data);
        }
    }

    return (
        <form className="form-panel user-editor" method="post" onSubmit={(event) => void handleSubmit(event)}>
            <h2>{account ? "Permisos" : user ? `Datos generales · Editar ${user.username}` : "Crear usuario"}</h2>
            {management && (
                <>
                    <div className="form-field">
                        <label htmlFor="admin-username">Usuario</label>
                        <input
                            id="admin-username"
                            name="username"
                            defaultValue={user?.username}
                            autoComplete="off"
                            autoFocus
                            required
                        />
                        <ApiFeedback error={error} field="username" />
                    </div>
                    <div className="form-field">
                        <label htmlFor="admin-password">{user ? "Nueva contraseña (opcional)" : "Contraseña"}</label>
                        <PasswordInput
                            id="admin-password"
                            name="password"
                            autoComplete="new-password"
                            required={!user}
                        />
                        <ApiFeedback error={error} field="password" />
                    </div>
                    <div className="form-field">
                        <label htmlFor="admin-main-account">Cuenta principal</label>
                        <select
                            id="admin-main-account"
                            name="main_account_id"
                            defaultValue={mainAccountId ?? ""}
                            disabled={isSubmitting}
                        >
                            <option value="">Sin cuenta principal</option>
                            {mainAccountId && !hasListedMainAccount && (
                                <option value={mainAccountId}>{mainAccountId}</option>
                            )}
                            {availableAccounts?.map(function renderAccount({ id, username }) {
                                return (
                                    <option key={id} value={id}>
                                        {username}
                                    </option>
                                );
                            })}
                        </select>
                        <ApiFeedback error={error} field="main_account_id" />
                    </div>
                    <label className="user-checkbox">
                        <input type="checkbox" name="active" defaultChecked={user?.active ?? true} />
                        Cuenta activa
                    </label>
                    <ApiFeedback error={error} field="active" />
                </>
            )}
            {canAssignRoles && (
                <fieldset className="user-permissions" disabled={isSubmitting}>
                    <legend>Roles</legend>
                    {availableRoles.map(function renderRole(role) {
                        return (
                            <label className="user-checkbox" key={role}>
                                <input
                                    type="checkbox"
                                    checked={roles.includes(role)}
                                    disabled={role === admin && hasProtectedScope}
                                    onChange={function changeRoles({ currentTarget: { checked } }) {
                                        setRoles((current) => toggleRole(current, role, checked));
                                    }}
                                />
                                {role}
                            </label>
                        );
                    })}
                    <ApiFeedback error={error} field="roles" />
                </fieldset>
            )}
            {isSuperAdmin && hasAdminRole && (
                <fieldset className="user-permissions" disabled={isSubmitting}>
                    <legend>Ámbito de administración</legend>
                    {ROLES.map(function renderScope(role) {
                        return (
                            <label className="user-checkbox" key={role}>
                                <input
                                    type="checkbox"
                                    checked={scope.includes(role)}
                                    disabled={role === admin && hasProtectedScope}
                                    onChange={function changeScope({ currentTarget: { checked } }) {
                                        setScope((current) => toggleRole(current, role, checked));
                                    }}
                                />
                                {role}
                            </label>
                        );
                    })}
                    <ApiFeedback error={error} field="scope" />
                </fieldset>
            )}
            <ApiFeedback error={error} fields={USER_FIELDS} />
            {account && (
                <p className="form-notice" role="status">
                    {notice}
                </p>
            )}
            <div className="form-actions">
                <button className="form-action" type="submit" disabled={isSubmitting}>
                    {account ? "Guardar permisos" : "Guardar usuario"}
                </button>
                {management && (
                    <button className="form-action-secondary" type="button" onClick={onCancel} disabled={isSubmitting}>
                        Cancelar
                    </button>
                )}
            </div>
        </form>
    );
}
