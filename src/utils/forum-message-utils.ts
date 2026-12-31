import FORUM_MESSAGE_FORMAT from "../config/forum-message-format";
import type { ForumMessageSegment, ForumMessageTag } from "../types/forum/forum-message";

/**
 * Forum message formatting and serialization
 *
 * @author HattoriHanzo-Ronin
 */
export default class ForumMessageUtils {
    private static readonly RICH_PREFIX = "[rich]";
    private static readonly MARKDOWN_PREFIX = "[markdown]";
    private static readonly MARKDOWN_MARKERS = Object.freeze({
        strong: "**",
        em: "*",
        u: "",
        del: "~~",
        code: "`"
    } as const);
    private static readonly TAG_PATTERN = /\[(\/?)(strong|em|u|del|code|link)(?:=([^\]]*))?\]/g;
    private static readonly LEGACY_PATTERN = /(\x60)([^\x60\n]+)\1|(\*{1,3}|~~)(?=\S)([\s\S]+?)(?<=\S)\3(?![~*])/g;

    /**
     * Reads plain text, legacy Markdown and the forum's inline formatting
     *
     * @param content Stored message
     * @returns Text segments with their permitted formatting
     */
    static read(content: string): ForumMessageSegment[] {
        return content.startsWith(ForumMessageUtils.RICH_PREFIX)
            ? ForumMessageUtils.readRichText(content.slice(ForumMessageUtils.RICH_PREFIX.length))
            : ForumMessageUtils.readLegacyText(content);
    }

    /**
     * Returns the source of a message composed in Markdown
     *
     * @param content Stored message
     * @returns Markdown source when the message uses that format
     */
    static readMarkdown(content: string): string | undefined {
        return content.startsWith(ForumMessageUtils.MARKDOWN_PREFIX)
            ? content.slice(ForumMessageUtils.MARKDOWN_PREFIX.length)
            : undefined;
    }

    /**
     * Stores Markdown source in the forum's text field
     *
     * @param source Markdown source
     * @returns Serialized message
     */
    static writeMarkdown(source: string): string {
        return source ? ForumMessageUtils.MARKDOWN_PREFIX + source : "";
    }

    /**
     * Stores literal text when switching from Markdown to visual editing
     *
     * @param text Editable source
     * @returns Literal message without interpreting the source
     */
    static writePlainText(text: string): string {
        return text ? ForumMessageUtils.RICH_PREFIX + ForumMessageUtils.escapeText(text) : "";
    }

    /**
     * Converts a visual draft to editable Markdown
     *
     * @param content Stored visual message
     * @returns Markdown source
     */
    static toMarkdown(content: string): string {
        if (!content.startsWith(ForumMessageUtils.RICH_PREFIX)) {
            return content;
        }

        return ForumMessageUtils.read(content)
            .map(function convert({ text, tags, href }) {
                if (!text.trim()) {
                    return text;
                }

                const formatted = tags.reduceRight(function wrap(value, tag) {
                    const marker = ForumMessageUtils.MARKDOWN_MARKERS[tag];
                    return marker + value + marker;
                }, text);
                return href ? `[${formatted.replaceAll("[", "\\[").replaceAll("]", "\\]")}](<${href}>)` : formatted;
            })
            .join("");
    }

    /**
     * Returns a safe external URL for a message link
     *
     * @param value Link destination
     * @returns Normalized HTTP or HTTPS URL when supported
     */
    static readLinkUrl(value: string): string | undefined {
        try {
            const url = new URL(value);
            return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
        } catch {
            return undefined;
        }
    }

    /**
     * Writes an editor's formatted text to the forum message field
     *
     * @param editor Editable message field
     * @returns Serialized message
     */
    static serialize(editor: HTMLElement): string {
        const plainText = editor.innerText;
        if (!plainText.trim()) {
            return "";
        }

        const formatted = ForumMessageUtils.serializeChildren(editor);
        if (
            formatted === ForumMessageUtils.escapeText(plainText) &&
            !plainText.startsWith(ForumMessageUtils.RICH_PREFIX) &&
            !plainText.startsWith(ForumMessageUtils.MARKDOWN_PREFIX) &&
            ![...plainText.matchAll(ForumMessageUtils.LEGACY_PATTERN)].length
        ) {
            return plainText;
        }

        return ForumMessageUtils.RICH_PREFIX + formatted;
    }

    /**
     * Returns formatted segments from stored rich text
     *
     * @param content Stored rich text without its format prefix
     * @returns Text segments and active formatting tags
     */
    private static readRichText(content: string): ForumMessageSegment[] {
        const segments: ForumMessageSegment[] = [];
        const tags = new Map<ForumMessageTag, number>();
        const links: (string | undefined)[] = [];
        let cursor = 0;
        for (const { index, 0: marker, 1: closing, 2: name, 3: destination } of content.matchAll(
            ForumMessageUtils.TAG_PATTERN
        )) {
            if (index > cursor) {
                segments.push({
                    text: ForumMessageUtils.unescapeText(content.slice(cursor, index)),
                    tags: [...tags.keys()],
                    href: links.at(-1)
                });
            }

            cursor = index + marker.length;
            if (name === "link") {
                if (closing) {
                    links.pop();
                } else {
                    let href: string | undefined;
                    try {
                        href = ForumMessageUtils.readLinkUrl(decodeURIComponent(destination ?? ""));
                    } catch {
                        href = undefined;
                    }

                    links.push(href);
                }

                continue;
            }

            const tag = FORUM_MESSAGE_FORMAT[name as ForumMessageTag];
            const depth = tags.get(tag) ?? 0;
            if (!closing) {
                tags.set(tag, depth + 1);
                continue;
            }

            if (depth > 1) {
                tags.set(tag, depth - 1);
                continue;
            }

            tags.delete(tag);
        }

        segments.push({
            text: ForumMessageUtils.unescapeText(content.slice(cursor)),
            tags: [...tags.keys()],
            href: links.at(-1)
        });
        return segments;
    }

    /**
     * Returns segments from legacy inline Markdown
     *
     * @param content Stored legacy message
     * @returns Text segments and recognized formatting tags
     */
    private static readLegacyText(content: string): ForumMessageSegment[] {
        const segments: ForumMessageSegment[] = [];
        let cursor = 0;
        for (const { index, 0: markup, 2: code, 3: emphasis, 4: text } of content.matchAll(
            ForumMessageUtils.LEGACY_PATTERN
        )) {
            const tags: ForumMessageTag[] = [];
            if (code !== undefined) {
                tags.push("code");
            }

            if (emphasis === "**" || emphasis === "***") {
                tags.push("strong");
            }

            if (emphasis === "*" || emphasis === "***") {
                tags.push("em");
            }

            if (emphasis === "~~") {
                tags.push("del");
            }

            segments.push({ text: content.slice(cursor, index), tags: [] }, { text: code ?? text, tags });
            cursor = index + markup.length;
        }

        segments.push({ text: content.slice(cursor), tags: [] });
        return segments;
    }

    /**
     * Returns serialized inline formatting and line breaks
     *
     * @param parent Element whose child nodes form the message
     * @returns Stored message body
     */
    private static serializeChildren(parent: HTMLElement): string {
        let content = "";
        for (const child of parent.childNodes) {
            if (child instanceof Text) {
                content += ForumMessageUtils.escapeText(child.data);
                continue;
            }

            if (!(child instanceof HTMLElement)) {
                continue;
            }

            if (child.tagName === "BR") {
                if (parent.childNodes.length > 1) {
                    content += "\n";
                }

                continue;
            }

            const isLine = child.matches("div, p");
            if (isLine && child.previousSibling) {
                content += "\n";
            }

            let text = ForumMessageUtils.serializeChildren(child);
            const { style } = child;
            const tags: ForumMessageTag[] = [];
            if (child.matches("b, strong") || style.fontWeight === "bold" || Number(style.fontWeight) >= 600) {
                tags.push("strong");
            }

            if (child.matches("i, em") || style.fontStyle === "italic") {
                tags.push("em");
            }

            if (child.matches("u") || style.textDecorationLine.includes("underline")) {
                tags.push("u");
            }

            if (child.matches("s, strike, del") || style.textDecorationLine.includes("line-through")) {
                tags.push("del");
            }

            const fontFamily = style.fontFamily || child.getAttribute("face");
            if (child.tagName === "CODE" || fontFamily?.includes("monospace")) {
                tags.push("code");
            }

            for (const tag of tags.toReversed()) {
                text = text ? `[${tag}]${text}[/${tag}]` : text;
            }

            const href =
                child.tagName === "A" ? ForumMessageUtils.readLinkUrl(child.getAttribute("href") ?? "") : undefined;
            if (href && text) {
                text = `[link=${encodeURIComponent(href)}]${text}[/link]`;
            }

            content += text;
        }

        return content;
    }

    private static escapeText(text: string): string {
        return text.replaceAll("&", "&amp;").replaceAll("[", "&#91;");
    }

    private static unescapeText(text: string): string {
        return text.replaceAll("&#91;", "[").replaceAll("&amp;", "&");
    }
}
