import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AppDialog from "./app-dialog";
import type { ClipboardEvent, KeyboardEvent } from "react";
import type { ForumMessageEditorProps, ForumMessageModeSnapshot } from "../types/forum/forum-message";
import type { ForumPendingImage } from "../types/forum/forum-image";
import ForumMessageUtils from "../utils/forum-message-utils";
import "../styles/components/forum-message.css";

const FORMAT_OPTIONS = [
    { label: "Negrita", symbol: "N", command: "bold", shortcut: "B" },
    { label: "Cursiva", symbol: "C", command: "italic", shortcut: "I" },
    { label: "Subrayado", symbol: "S", command: "underline", shortcut: "U" },
    { label: "Tachado", symbol: "T", command: "strikeThrough", shortcut: "" },
    { label: "Código", symbol: "</>", command: "fontName", shortcut: "" }
] as const;
const EMOJIS = ["😀", "😂", "🙂", "😉", "😍", "🤔", "😢", "😡", "👍", "👏", "❤️", "🔥", "🎉", "🐱"] as const;

export default function ForumMessageEditor(props: ForumMessageEditorProps) {
    const { label, rows, value, defaultValue = "", onChange } = props;
    const id = useId();
    const editor = useRef<HTMLDivElement>(null);
    const imageInput = useRef<HTMLInputElement>(null);
    const [images, setImages] = useState<readonly ForumPendingImage[]>([]);
    const markdownInput = useRef<HTMLTextAreaElement>(null);
    const modeSnapshot = useRef<ForumMessageModeSnapshot | null>(null);
    const selection = useRef<Range | null>(null);
    const linkSelection = useRef<Range | null>(null);
    const toolbarAnchor = useRef<HTMLSpanElement>(null);
    const toolbarTrack = useRef<HTMLDivElement>(null);
    const [isToolbarFloating, setIsToolbarFloating] = useState<boolean>(false);
    const markdownSelection = useRef<readonly [number, number] | null>(null);
    const [linkTarget, setLinkTarget] = useState<HTMLElement | null>(null);
    const [linkText, setLinkText] = useState<string>("");
    const [linkError, setLinkError] = useState<string>("");
    const lastContent = useRef<string | null>(null);
    const [localContent, setLocalContent] = useState<string>(defaultValue);
    const [isMarkdown, setIsMarkdown] = useState<boolean>(
        () => ForumMessageUtils.readMarkdown(value ?? defaultValue) !== undefined
    );
    const [showEmojis, setShowEmojis] = useState<boolean>(false);
    const [activeFormats, setActiveFormats] = useState<readonly string[]>([]);
    const content = value ?? localContent;
    const markdownSource = ForumMessageUtils.readMarkdown(content) ?? "";

    useEffect(() => {
        const form = imageInput.current?.form;
        function clearImages() {
            setImages([]);
        }

        form?.addEventListener("reset", clearImages);
        return () => form?.removeEventListener("reset", clearImages);
    }, []);

    useEffect(() => {
        const anchor = toolbarAnchor.current;
        const track = toolbarTrack.current;
        if (!anchor || !track) {
            return undefined;
        }

        const offset = Number.parseFloat(window.getComputedStyle(track).insetBlockStart);
        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsToolbarFloating(entry.boundingClientRect.top < (entry.rootBounds?.top ?? offset));
            },
            { rootMargin: `-${offset}px 0px 0px 0px`, threshold: 0 }
        );
        observer.observe(anchor);
        return () => observer.disconnect();
    }, []);

    useLayoutEffect(() => {
        const element = editor.current;
        if (isMarkdown || !element || lastContent.current === content) {
            return;
        }

        const document = element.ownerDocument;
        const fragments = ForumMessageUtils.read(content).map(function createSegment({ text, tags, href }) {
            const segment = tags.reduceRight<Node>(function wrap(child, tag) {
                const node = document.createElement(tag);
                node.append(child);
                return node;
            }, document.createTextNode(text));
            if (!href) {
                return segment;
            }

            const anchor = document.createElement("a");
            anchor.href = href;
            anchor.append(segment);
            return anchor;
        });
        element.replaceChildren(...fragments);
        lastContent.current = content;
        selection.current = null;
    }, [content, isMarkdown]);

    function syncSelection() {
        const element = editor.current;
        const selected = element?.ownerDocument.getSelection();
        if (!element || !selected?.rangeCount || !element.contains(selected.getRangeAt(0).commonAncestorContainer)) {
            return;
        }

        selection.current = selected.getRangeAt(0).cloneRange();
        const document = element.ownerDocument;
        const active = FORMAT_OPTIONS.filter(function isActive({ command }) {
            return command === "fontName"
                ? document.queryCommandValue(command).includes("monospace")
                : document.queryCommandState(command);
        });
        setActiveFormats(active.map(({ command }) => command));
    }

    function updateContent(nextContent: string) {
        if (value === undefined) {
            setLocalContent(nextContent);
        }

        onChange?.(nextContent);
    }

    function toggleMode() {
        lastContent.current = null;
        selection.current = null;
        setActiveFormats([]);
        if (isMarkdown) {
            const snapshot = modeSnapshot.current;
            updateContent(
                snapshot?.source === markdownSource ? snapshot.visual : ForumMessageUtils.writePlainText(markdownSource)
            );
        } else {
            const source = ForumMessageUtils.toMarkdown(content);
            modeSnapshot.current = { visual: content, source };
            updateContent(ForumMessageUtils.writeMarkdown(source));
        }

        setIsMarkdown(!isMarkdown);
    }

    function insertEmoji(emoji: string) {
        const input = markdownInput.current;
        if (input) {
            input.setRangeText(emoji, input.selectionStart, input.selectionEnd, "end");
            updateContent(ForumMessageUtils.writeMarkdown(input.value));
            input.focus();
        } else {
            runCommand("insertText", emoji);
        }

        setShowEmojis(false);
    }

    function syncContent() {
        const element = editor.current;
        if (!element) {
            return;
        }

        const nextContent = ForumMessageUtils.serialize(element);
        if (nextContent !== lastContent.current) {
            lastContent.current = nextContent;
            updateContent(nextContent);
        }

        syncSelection();
    }

    function runCommand(command: string, commandValue?: string) {
        const element = editor.current;
        if (!element) {
            return;
        }

        const document = element.ownerDocument;
        const wasFocused = document.activeElement === element;
        element.focus();
        const current = document.getSelection();
        if (
            !wasFocused &&
            current &&
            selection.current &&
            element.contains(selection.current.commonAncestorContainer)
        ) {
            current.removeAllRanges();
            current.addRange(selection.current);
        }

        document.execCommand(command, false, commandValue);
        syncContent();
    }

    function insertLink(href: string, text: string) {
        const input = markdownInput.current;
        if (input) {
            const [start, end] = markdownSelection.current ?? [input.selectionStart, input.selectionEnd];
            const caption = text.replaceAll("\\", "\\\\").replaceAll("[", "\\[").replaceAll("]", "\\]");
            input.setRangeText(`[${caption}](<${href}>)`, start, end, "end");
            updateContent(ForumMessageUtils.writeMarkdown(input.value));
            input.focus();
            return;
        }

        const element = editor.current;
        if (!element) {
            return;
        }

        const document = element.ownerDocument;
        const anchor = document.createElement("a");
        anchor.href = href;
        anchor.textContent = text;
        const savedRange = linkSelection.current;
        const range =
            savedRange && element.contains(savedRange.commonAncestorContainer)
                ? savedRange.cloneRange()
                : document.createRange();
        if (!savedRange || !element.contains(savedRange.commonAncestorContainer)) {
            range.selectNodeContents(element);
            range.collapse(false);
        }

        element.focus();
        range.deleteContents();
        range.insertNode(anchor);
        range.setStartAfter(anchor);
        range.collapse(true);
        const selected = document.getSelection();
        selected?.removeAllRanges();
        selected?.addRange(range);
        syncContent();
    }

    function applyFormat(command: string) {
        runCommand(
            command,
            command === "fontName" ? (activeFormats.includes(command) ? "sans-serif" : "monospace") : undefined
        );
    }

    function handleShortcut(event: KeyboardEvent<HTMLDivElement>) {
        const { ctrlKey, metaKey, altKey, shiftKey, key } = event;
        if ((!ctrlKey && !metaKey) || altKey || shiftKey) {
            return;
        }

        const option = FORMAT_OPTIONS.find(({ shortcut }) => shortcut === key.toUpperCase());
        if (option) {
            event.preventDefault();
            applyFormat(option.command);
        }
    }

    function paste(event: ClipboardEvent<HTMLDivElement>) {
        event.preventDefault();
        runCommand("insertText", event.clipboardData.getData("text/plain"));
    }

    return (
        <div className="form-field forum-message-editor">
            <span id={`${id}-label`} className="forum-message-label">
                {label}
            </span>
            <span className="forum-message-toolbar-anchor" ref={toolbarAnchor} aria-hidden="true" />
            <div
                className="forum-message-toolbar-track"
                ref={toolbarTrack}
                data-floating={isToolbarFloating || undefined}
            >
                <div className="forum-message-toolbar">
                    <div className="forum-message-tools" role="group" aria-label="Formato del mensaje">
                        <button
                            className="form-action-secondary forum-message-tool"
                            type="button"
                            aria-label="Markdown"
                            aria-pressed={isMarkdown}
                            title="Markdown"
                            onClick={toggleMode}
                        >
                            M↓
                        </button>
                        {FORMAT_OPTIONS.map(function renderFormat({ label: formatLabel, symbol, command, shortcut }) {
                            return (
                                <button
                                    key={command}
                                    type="button"
                                    className="form-action-secondary forum-message-tool"
                                    data-format={command}
                                    aria-label={formatLabel}
                                    aria-pressed={!isMarkdown && activeFormats.includes(command)}
                                    disabled={isMarkdown}
                                    aria-keyshortcuts={shortcut ? `Control+${shortcut} Meta+${shortcut}` : undefined}
                                    title={formatLabel}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => applyFormat(command)}
                                >
                                    {symbol}
                                </button>
                            );
                        })}
                        <button
                            className="form-action-secondary forum-message-tool"
                            type="button"
                            aria-label="Emojis"
                            aria-expanded={showEmojis}
                            aria-controls={`${id}-emojis`}
                            title="Emojis"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => setShowEmojis(!showEmojis)}
                        >
                            <span aria-hidden="true">😊</span>
                        </button>
                        <button
                            className="form-action-secondary forum-message-tool"
                            type="button"
                            aria-label="Añadir enlace"
                            title="Añadir enlace"
                            aria-haspopup="dialog"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={({ currentTarget }) => {
                                syncSelection();
                                linkSelection.current = selection.current?.cloneRange() ?? null;
                                const input = markdownInput.current;
                                markdownSelection.current = input ? [input.selectionStart, input.selectionEnd] : null;
                                setLinkText(
                                    input
                                        ? input.value.slice(input.selectionStart, input.selectionEnd)
                                        : (selection.current?.toString() ?? "")
                                );
                                setLinkError("");
                                setLinkTarget(currentTarget.closest<HTMLElement>(".app-shell"));
                            }}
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
                                <path d="m10 13 4-4m-5 7-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" />
                            </svg>
                        </button>
                        <button
                            className="form-action-secondary forum-message-tool"
                            type="button"
                            aria-label="Añadir imagen"
                            title="Añadir imagen (JPEG, PNG o WebP, hasta 5 MiB por archivo)"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => imageInput.current?.click()}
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
                                <rect x="3" y="4" width="18" height="16" rx="2" />
                                <circle cx="8.5" cy="9" r="1.5" />
                                <path d="m3 17 4-4 3 3 4-5 7 6" />
                            </svg>
                        </button>
                    </div>
                    <div id={`${id}-emojis`} hidden={!showEmojis}>
                        <div className="forum-message-tools" role="group" aria-label="Elegir emoji">
                            {EMOJIS.map(function renderEmoji(emoji) {
                                return (
                                    <button
                                        key={emoji}
                                        className="form-action-secondary forum-message-tool"
                                        type="button"
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => insertEmoji(emoji)}
                                    >
                                        {emoji}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
            {isMarkdown ? (
                <textarea
                    ref={markdownInput}
                    className="forum-message-input forum-markdown-input"
                    rows={rows}
                    value={markdownSource}
                    required
                    aria-labelledby={`${id}-label`}
                    onChange={({ currentTarget: { value: source } }) => {
                        updateContent(ForumMessageUtils.writeMarkdown(source));
                    }}
                />
            ) : (
                <div
                    ref={editor}
                    className="forum-message-input"
                    style={{ minBlockSize: `calc(${rows}lh + 1.15rem)` }}
                    contentEditable
                    role="textbox"
                    aria-multiline="true"
                    aria-labelledby={`${id}-label`}
                    onSelect={syncSelection}
                    onFocus={syncSelection}
                    onBlur={syncSelection}
                    onInput={syncContent}
                    onKeyDown={handleShortcut}
                    onPaste={paste}
                    onDrop={(event) => event.preventDefault()}
                />
            )}
            <input
                ref={imageInput}
                type="file"
                name="images"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={({ currentTarget }) => {
                    const added = Array.from(currentTarget.files ?? [], (file) => ({ file, key: crypto.randomUUID() }));
                    const selected = [...images, ...added];
                    const transfer = new DataTransfer();
                    for (const { file } of selected) {
                        transfer.items.add(file);
                    }

                    currentTarget.files = transfer.files;
                    setImages(selected);
                    insertEmoji(added.map(({ key }) => `[image:pending:${key}]`).join(" "));
                }}
            />
            {images.map(function renderImageKey({ key }) {
                return <input key={key} type="hidden" name="imageKeys" value={key} />;
            })}
            {images.length > 0 && (
                <p className="form-notice" role="status">
                    Imágenes seleccionadas: {images.map(({ file: { name } }) => name).join(", ")}
                </p>
            )}
            {linkTarget &&
                createPortal(
                    <AppDialog title="Añadir enlace" onCancel={() => setLinkTarget(null)}>
                        <form
                            className="form-field"
                            onSubmit={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                const form = event.currentTarget;
                                const data = new FormData(form);
                                const href = ForumMessageUtils.readLinkUrl(String(data.get("url") ?? "").trim());
                                if (!href) {
                                    setLinkError("Introduce una URL que empiece por https:// o http://.");
                                    return;
                                }

                                const text = String(data.get("text") ?? "").trim() || href;
                                form.closest("dialog")?.close();
                                setLinkTarget(null);
                                insertLink(href, text);
                            }}
                        >
                            <div className="form-field">
                                <label htmlFor={`${id}-link-url`}>URL</label>
                                <input
                                    id={`${id}-link-url`}
                                    name="url"
                                    type="url"
                                    placeholder="https://"
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="form-field">
                                <label htmlFor={`${id}-link-text`}>Texto a mostrar</label>
                                <input id={`${id}-link-text`} name="text" defaultValue={linkText} />
                            </div>
                            {linkError && (
                                <p className="form-error" role="alert">
                                    {linkError}
                                </p>
                            )}
                            <div className="form-actions">
                                <button type="submit" className="form-action">
                                    Insertar enlace
                                </button>
                                <button
                                    type="button"
                                    className="form-action-secondary"
                                    onClick={() => setLinkTarget(null)}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </AppDialog>,
                    linkTarget
                )}
            <input type="hidden" name="content" value={isMarkdown && !markdownSource.trim() ? "" : content} />
        </div>
    );
}
