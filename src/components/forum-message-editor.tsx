import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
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

    useLayoutEffect(() => {
        const element = editor.current;
        if (isMarkdown || !element || lastContent.current === content) {
            return;
        }

        const document = element.ownerDocument;
        const fragments = ForumMessageUtils.read(content).map(function createSegment({ text, tags }) {
            return tags.reduceRight<Node>(function wrap(child, tag) {
                const node = document.createElement(tag);
                node.append(child);
                return node;
            }, document.createTextNode(text));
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
            <input type="hidden" name="content" value={isMarkdown && !markdownSource.trim() ? "" : content} />
        </div>
    );
}
