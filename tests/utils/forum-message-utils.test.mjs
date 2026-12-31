import assert from "node:assert/strict";
import { after, test } from "node:test";
import { URL, fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import react from "@vitejs/plugin-react";
import { createServer } from "vite";

const SERVER = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)),
    configFile: false,
    plugins: [react()],
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
    appType: "custom"
});
after(() => SERVER.close());
const { default: ForumMessageUtils } = await SERVER.ssrLoadModule("/src/utils/forum-message-utils.ts");
const { default: ForumMessageContent } = await SERVER.ssrLoadModule("/src/components/forum-message-content.tsx");

test("rich links preserve destinations, captions and nested formatting when displayed and converted to Markdown", () => {
    const href = "https://example.com/guide?q=1&mode=full";
    const content = `[rich]Read [link=${encodeURIComponent(href)}][strong]the guide[/strong][/link] now`;
    const segments = ForumMessageUtils.read(content).filter(({ text }) => text);
    assert.deepEqual(
        segments.map(({ text, href, tags }) => [text, href, tags]),
        [
            ["Read ", undefined, []],
            ["the guide", href, ["strong"]],
            [" now", undefined, []]
        ]
    );
    const rendered = renderToStaticMarkup(createElement(ForumMessageContent, { content }));
    assert.match(rendered, /href="https:\/\/example.com\/guide\?q=1&amp;mode=full"/);
    assert.match(rendered, /rel="noopener noreferrer"><strong>the guide<\/strong><\/a>/);
    assert.equal(ForumMessageUtils.toMarkdown(content), `Read [**the guide**](<${href}>) now`);
});

test("unsupported or malformed stored link destinations remain harmless text", () => {
    for (const destination of ["javascript:alert(1)", "data:text/html,test", "/relative", "file:///tmp/test"]) {
        assert.equal(ForumMessageUtils.readLinkUrl(destination), undefined);
        const content = `[rich][link=${encodeURIComponent(destination)}]Caption[/link]`;
        assert.equal(renderToStaticMarkup(createElement(ForumMessageContent, { content })), "Caption");
    }

    assert.equal(ForumMessageUtils.read("[rich][link=%invalid]Caption[/link]")[0].href, undefined);
});

test("literal escaped link syntax remains text and Markdown captions escape brackets", () => {
    const literal = ForumMessageUtils.writePlainText("[link=https://example.com]literal[/link]");
    assert.equal(
        renderToStaticMarkup(createElement(ForumMessageContent, { content: literal })),
        "[link=https://example.com]literal[/link]"
    );
    const content = `[rich][link=${encodeURIComponent("https://example.com/")}]A &#91;caption][/link]`;
    assert.equal(ForumMessageUtils.toMarkdown(content), "[A \\[caption\\]](<https://example.com/>)");
});
