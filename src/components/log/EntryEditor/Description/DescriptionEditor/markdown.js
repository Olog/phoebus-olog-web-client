// The editor's Markdown: how a description loads, saves and pastes
import { getSchema } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import { Marked } from "marked";
import { createEditorExtensions } from "./extensions";
import { renderMarkdown } from "components/shared/CommonMark/markdownDialect";

// Bare URLs stay text, as in both renderers. ~~ stays text as in Phoebus,
// though the read view strikes it through. One per MarkdownManager.
const createMarked = ({ breaks = false } = {}) =>
  new Marked({
    gfm: true,
    breaks,
    tokenizer: {
      url: () => undefined,
      del: () => undefined
    }
  });

const extensions = createEditorExtensions();
const schema = getSchema(extensions);
const manager = new MarkdownManager({ marked: createMarked(), extensions });
const pasteManager = new MarkdownManager({
  marked: createMarked({ breaks: true }),
  extensions
});

// Extra blank lines between blocks don't show in the read view, so they
// don't become empty paragraphs here
const collapseBlankLines = (markdown) =>
  manager.instance
    .lexer(markdown)
    .map((token) =>
      token.type === "space"
        ? "\n\n"
        : token.raw.replace(/\n[^\S\n]*(?:\n[^\S\n]*)+$/, "\n\n")
    )
    .join("")
    .replace(/^\n+|\n+$/g, "");

// A single line break is a space in the read view
const joinSoftBreaks = (node) =>
  node.type === "codeBlock"
    ? node
    : {
        ...node,
        ...(node.text != null && {
          text: node.text.replace(/[^\S\n]*\n[^\S\n]*/g, " ")
        }),
        ...(node.content && { content: node.content.map(joinSoftBreaks) })
      };

const isBlank = (node) => node?.type === "paragraph" && !node.content?.length;
const isBreak = (node) => node?.type === "hardBreak";
const hasText = (nodes) => nodes.some((node) => !isBreak(node));

// At most one blank line in a row, from empty paragraphs or from line breaks,
// and no line breaks at either end of a paragraph
const capBlankLines = (node, top = true) => {
  if (!node.content) {
    return node;
  }
  const content = node.content
    .filter(
      (child, index, all) =>
        !isBreak(child) ||
        (hasText(all.slice(0, index)) &&
          hasText(all.slice(index + 1)) &&
          !(isBreak(all[index - 1]) && isBreak(all[index - 2])))
    )
    .map((child) => capBlankLines(child, false));
  return {
    ...node,
    content: top
      ? content.filter(
          (child, index, all) => !(isBlank(child) && isBlank(all[index - 1]))
        )
      : content
  };
};

export const parseMarkdown = (markdown) => {
  const doc = joinSoftBreaks(
    capBlankLines(manager.parse(collapseBlankLines(markdown)))
  );
  // An empty description still needs a paragraph to type in
  return doc.content?.length
    ? doc
    : { ...doc, content: [{ type: "paragraph" }] };
};

// Pasted text keeps its line breaks
export const parsePastedText = (text) => pasteManager.parse(text);

// Without the blank lines at either end
export const serializeMarkdown = (doc) =>
  manager
    .serialize(capBlankLines(doc))
    .replace(/^(?:&nbsp;|\n)+|(?:&nbsp;|\n)+$/g, "");

const BLOCK_TAG =
  / ?(<\/?(?:p|ul|ol|li|h[1-6]|blockquote|table|thead|tbody|tr|td|th|hr|br)(?: [^>]*)?>) ?/g;

// Drops what nobody can see: whitespace around blocks, empty paragraphs and
// the spacing of list items, which the editor always shows compact
const visibleHtml = (html) =>
  html
    .split(/(<pre[\s\S]*?<\/pre>)/)
    .map((part, index) =>
      index % 2 === 1
        ? part
        : part
            .replace(/\s+/g, " ")
            .trim()
            .replace(BLOCK_TAG, "$1")
            .replace(/<p><\/p>/g, "")
            .replace(/<li><p>/g, "<li>")
            .replace(/<\/p>(<\/li>|<[uo]l)/g, "$1")
    )
    .join("");

// Whether saving from the editor would change how the Markdown looks.
// Rewrites that look the same, like _em_ to *em*, don't count.
export const changesRendering = (markdown) => {
  try {
    const doc = schema.nodeFromJSON(parseMarkdown(markdown));
    return (
      visibleHtml(renderMarkdown(markdown)) !==
      visibleHtml(renderMarkdown(serializeMarkdown(doc.toJSON())))
    );
  } catch {
    return true;
  }
};
