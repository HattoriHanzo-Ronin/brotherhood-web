import { useState } from "react";
import ApiFeedback from "../components/api-feedback";
import ForumGroupPanel from "../components/forum-group-panel";
import ForumStructureForm from "../components/forum-structure-form";
import { useOperationContext } from "../components/operation-provider";
import USER_ROLE from "../config/auth/user-role";
import useForumStructure from "../hooks/use-forum-structure";
import "../styles/pages/forum-page.css";

export default function ForumPage() {
    const { user, isAdministrationMode } = useOperationContext();
    const canManage = isAdministrationMode && (user?.roles.includes(USER_ROLE.admin) ?? false);
    const { result, refresh } = useForumStructure();
    const [isCreating, setIsCreating] = useState<boolean>(false);

    if (!result) {
        return <p role="status">Cargando foro…</p>;
    }

    if (!result.success) {
        return <ApiFeedback error={result.error} />;
    }

    const { groups, categories } = result.data;
    return (
        <div className="forum-page">
            {canManage && (
                <div className="forum-actions">
                    <button
                        type="button"
                        className="form-action form-action-add"
                        aria-label="Añadir grupo"
                        title="Añadir grupo"
                        aria-expanded={isCreating}
                        onClick={() => setIsCreating(!isCreating)}
                    >
                        <span aria-hidden="true">+</span>
                    </button>
                </div>
            )}
            {canManage && isCreating && (
                <section className="forum-panel">
                    <header className="forum-heading forum-group-heading">
                        <h2>Nuevo grupo</h2>
                        <div className="forum-actions">
                            <button
                                type="button"
                                className="form-action-secondary"
                                onClick={() => setIsCreating(false)}
                            >
                                Cancelar
                            </button>
                        </div>
                    </header>
                    <ForumStructureForm onChanged={refresh} onSaved={() => setIsCreating(false)} />
                </section>
            )}
            {groups.length === 0 && <p>Todavía no hay grupos.</p>}
            {groups.map(function renderGroup(group) {
                return (
                    <ForumGroupPanel
                        key={group.id}
                        group={group}
                        categories={categories.filter(({ group_id }) => group_id === group.id)}
                        canManage={canManage}
                        refresh={refresh}
                    />
                );
            })}
        </div>
    );
}
