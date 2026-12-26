import { useState } from "react";
import { Link, useOutletContext } from "react-router";
import USER_ROLE from "../config/auth/user-role";
import CvzClanEditor from "../components/cvz-clan-editor";
import CvzClanSection from "../components/cvz-clan-section";
import type { CvzClanMember } from "../types/users/cvz-clan-member";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import SOCKET_ENTITY from "../config/socket/socket-entity";
import useApiList from "../hooks/use-api-list";
import type { UserRecord } from "../types/users/user-record";
import type { UserEdit, UsersManagementProps } from "../types/users/users-management";
import type ApiUtils from "../utils/api-utils";
import NameSearch from "../components/name-search";
import ApiFeedback from "../components/api-feedback";
import DeleteDialog from "../components/delete-dialog";
import { useOperationContext } from "../components/operation-provider";
import UserEditor from "../components/user-editor";
import "../styles/pages/admin-users-page.css";

function getUsers(api: ApiUtils) {
    return api.getUsers();
}

function getUsername({ username }: UserRecord): string {
    return username;
}

function UsersManagement(props: UsersManagementProps) {
    const { admin } = props;
    const { id: adminId } = admin;
    const { admin: adminRole, cvz } = USER_ROLE;
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const { executeApiRequest, authManager } = useOperationContext();
    const { result, updateItems, refreshItems } = useApiList(SOCKET_ENTITY.users, getUsers);
    const [deletingUser, setDeletingUser] = useState<UserRecord | null>(null);
    const [clanEditorId, setClanEditorId] = useState<string | null>(null);
    const [editor, setEditor] = useState<UserEdit | null>(null);
    const [notice, setNotice] = useState<string>("");
    const [users, setUsers] = useState<readonly UserRecord[]>([]);
    const isBusy = !!editor;
    const canEditClan = admin.roles.includes(adminRole) && admin.roles.includes(cvz);
    const clanUser = result?.success ? result.data.find(({ id }) => id === clanEditorId) : undefined;

    function selectEditor(selection: UserEdit) {
        setNotice("");
        setEditor(selection);
        if (selection.kind === "edit" && canEditClan) {
            setClanEditorId(selection.user.id);
        }
    }

    function saveUser(user: UserRecord) {
        const isEditing = editor?.kind === "edit";
        updateItems((items) => {
            const updated = items.filter(({ id }) => id !== user.id);
            const previous = items.find(({ id }) => id === user.id);
            updated.push({ ...previous, ...user });
            return updated.toSorted((left, right) => left.username.localeCompare(right.username));
        });
        setNotice(isEditing ? "Usuario actualizado." : "Usuario creado.");
        setEditor(null);
    }

    function saveClan({ user_id, ...clan }: CvzClanMember) {
        updateItems((items) => items.map((user) => (user.id === user_id ? { ...user, cvz_clan_data: clan } : user)));
        setNotice("Datos del clan actualizados.");
        setClanEditorId(null);
    }

    async function deleteUser({ id, username }: UserRecord) {
        const isOwnAccount = id === adminId;
        setNotice("");
        const response = await executeApiRequest((api) => api.deleteUser({ id }));
        if (response.success) {
            if (isOwnAccount) {
                await authManager.closeDeletedAccount();
            } else {
                updateItems((items) => items.filter(({ id: itemId }) => itemId !== response.data.id));
                setNotice(`Usuario ${username} eliminado.`);
            }
        }

        return response;
    }

    if (!result) {
        return (
            <>
                <NameSearch getName={getUsername} onResultsChange={setUsers} target={searchTarget} />
                <p role="status">Cargando usuarios…</p>
            </>
        );
    }

    if (!result.success) {
        return <ApiFeedback error={result.error} />;
    }

    const { path, label } = NAVIGATION_ROUTES.SETTINGS;
    const usernames = new Map(result.data.map(({ id, username }) => [id, username]));
    return (
        <>
            <NameSearch items={result.data} getName={getUsername} onResultsChange={setUsers} target={searchTarget} />
            <button
                className="form-action form-action-add"
                type="button"
                aria-label="Crear usuario"
                title="Crear usuario"
                onClick={() => selectEditor({ kind: "create" })}
                disabled={isBusy}
            >
                <span aria-hidden="true">+</span>
            </button>
            <p className="form-notice" role="status">
                {notice}
            </p>
            {deletingUser && (
                <DeleteDialog
                    title="Eliminar usuario"
                    description={
                        deletingUser.id === adminId
                            ? `¿Eliminar tu cuenta ${deletingUser.username} definitivamente? Se cerrará tu sesión.`
                            : `¿Eliminar definitivamente el usuario ${deletingUser.username}?`
                    }
                    onCancel={() => setDeletingUser(null)}
                    onConfirm={() => deleteUser(deletingUser)}
                />
            )}
            <div className="admin-user-editors">
                {editor && (
                    <UserEditor
                        key={editor.kind === "edit" ? editor.user.id : "create"}
                        user={editor.kind === "edit" ? editor.user : undefined}
                        users={result.data}
                        administrator={admin}
                        onSaved={saveUser}
                        onCancel={() => setEditor(null)}
                    />
                )}
                {canEditClan && clanUser && (
                    <CvzClanEditor
                        key={`${clanUser.id}:${Boolean(clanUser.cvz_clan_data)}`}
                        user={clanUser}
                        onSaved={saveClan}
                        onRefresh={refreshItems}
                        onCancel={() => setClanEditorId(null)}
                    />
                )}
            </div>
            {users.length ? (
                <ul className="admin-users-list" role="list">
                    {users.map(function renderUser(user) {
                        const {
                            id,
                            username,
                            active,
                            roles,
                            scope: userScope,
                            main_account_id,
                            secondary_account_id
                        } = user;
                        return (
                            <li key={id} className="admin-user">
                                <h2>{username}</h2>
                                <section className="admin-user-general" aria-label={`Datos generales de ${username}`}>
                                    <h3>Datos generales</h3>
                                    <p>{active ? "Activa" : "Inactiva"}</p>
                                    {roles && <p>Roles: {roles.join(", ")}</p>}
                                    {userScope?.length ? <p>Ámbito: {userScope.join(", ")}</p> : null}
                                    {main_account_id && (
                                        <p>
                                            Cuenta principal:{" "}
                                            {usernames.get(main_account_id) ?? "Fuera del ámbito disponible"}
                                        </p>
                                    )}
                                    {secondary_account_id && (
                                        <p>
                                            Segunda cuenta:{" "}
                                            {usernames.get(secondary_account_id) ?? "Fuera del ámbito disponible"}
                                        </p>
                                    )}
                                </section>
                                <div className="form-actions admin-user-actions">
                                    {id === adminId ? (
                                        <Link to={path}>{label}</Link>
                                    ) : (
                                        <button
                                            className="form-action-secondary"
                                            type="button"
                                            onClick={() => selectEditor({ kind: "edit", user })}
                                            disabled={isBusy}
                                            aria-label={`Editar ${username}`}
                                        >
                                            Editar
                                        </button>
                                    )}
                                    <button
                                        className="form-action-secondary form-action-danger"
                                        type="button"
                                        onClick={() => setDeletingUser(user)}
                                        disabled={isBusy}
                                        aria-label={`Eliminar ${username}`}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                                <CvzClanSection
                                    user={user}
                                    canEdit={canEditClan}
                                    onEdit={() => {
                                        setNotice("");
                                        setClanEditorId(id);
                                    }}
                                />
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p role="status">
                    {result.data.length
                        ? "No hay usuarios que coincidan."
                        : "No hay usuarios en tu ámbito de administración."}
                </p>
            )}
        </>
    );
}

export default function AdminUsersPage() {
    const { user } = useOperationContext();

    if (!user) {
        return null;
    }

    return (
        <section className="admin-users-page">
            <h1>{NAVIGATION_ROUTES.ADMIN_USERS.label}</h1>
            <UsersManagement admin={user} key={`${user.id}:${user.scope?.join(",") ?? ""}`} />
        </section>
    );
}
