import { useState } from "react";
import type { CvzClanSectionProps } from "../types/users/cvz-clan-member";

function formatClanCount(value: string | number): string {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export default function CvzClanSection(props: CvzClanSectionProps) {
    const { user, canEdit, onEdit } = props;
    const { username, cvz_clan_data: clan } = user;
    const [copyNotice, setCopyNotice] = useState<string>("");

    async function copyMarkdown() {
        if (!clan) {
            return;
        }

        const name = username.replace(/([\\`*_[\]<>#|])/g, "\\$1").replace(/[\r\n]+/g, " ");
        const markdown = [
            "## Clan Cat vs Zombies",
            "",
            `### ${name}`,
            "",
            `- **Última actualización** ${clan.last_updated}`,
            `- **Experiencia aportada** ${formatClanCount(clan.experience_contributed)}`,
            `- **Cargo** ${clan.is_officer ? "Oficial" : "Miembro"}`,
            `- **Última baja como oficial** ${clan.last_officer_date ?? "Sin registro"}`,
            `- **Oleada máxima** ${formatClanCount(clan.max_wave)}`,
            `- **Poder máximo** ${formatClanCount(clan.max_power)}`
        ].join("\n");
        try {
            await navigator.clipboard.writeText(markdown);
            setCopyNotice("Información del clan copiada.");
        } catch {
            setCopyNotice("No se pudo copiar. Comprueba el permiso del portapapeles.");
        }
    }

    return (
        <section className="admin-user-clan" aria-label={`Clan Cat vs Zombies de ${username}`}>
            <header className="admin-user-section-heading">
                <h3>Clan Cat vs Zombies</h3>
                {clan && (
                    <button
                        className="form-action-secondary clan-copy"
                        type="button"
                        aria-label={`Copiar clan CVZ de ${username} como Markdown`}
                        title="Copiar como Markdown"
                        onClick={() => void copyMarkdown()}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect x="8" y="4" width="8" height="4" rx="1" />
                            <path d="M8 6H5v15h14V6h-3M9 12h6m-6 4h6" />
                        </svg>
                    </button>
                )}
            </header>
            {clan ? (
                <dl className="admin-user-clan-data">
                    <div>
                        <dt>Última actualización</dt>
                        <dd>{clan.last_updated}</dd>
                    </div>
                    <div>
                        <dt>Experiencia aportada</dt>
                        <dd>{formatClanCount(clan.experience_contributed)}</dd>
                    </div>
                    <div>
                        <dt>Cargo</dt>
                        <dd>{clan.is_officer ? "Oficial" : "Miembro"}</dd>
                    </div>
                    <div>
                        <dt>Última baja como oficial</dt>
                        <dd>{clan.last_officer_date ?? "Sin registro"}</dd>
                    </div>
                    <div>
                        <dt>Oleada máxima</dt>
                        <dd>{formatClanCount(clan.max_wave)}</dd>
                    </div>
                    <div>
                        <dt>Poder máximo</dt>
                        <dd>{formatClanCount(clan.max_power)}</dd>
                    </div>
                </dl>
            ) : (
                <p>Sin membresía en el clan.</p>
            )}
            {canEdit && (
                <button
                    className="form-action-secondary"
                    type="button"
                    onClick={onEdit}
                    aria-label={`${clan ? "Editar" : "Añadir"} clan CVZ de ${username}`}
                >
                    {clan ? "Editar clan CVZ" : "Añadir al clan CVZ"}
                </button>
            )}
            {copyNotice && (
                <p className="form-notice" role="status">
                    {copyNotice}
                </p>
            )}
        </section>
    );
}
