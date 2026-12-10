// Extensions for the description editor, limited to what Phoebus renders too:
// CommonMark, GFM tables and image sizes
import { Extension, InputRule } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { Paragraph } from "@tiptap/extension-paragraph";
import { TableCell, TableHeader, TableKit } from "@tiptap/extension-table";
import { FileHandler } from "@tiptap/extension-file-handler";
import { Marked } from "marked";
import { LinkBubbleMenuHandler } from "mui-tiptap";
import { parseImageAttributes } from "components/shared/CommonMark/markdownDialect";

const IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/bmp",
  "image/avif",
  "image/svg+xml",
  "image/heic",
  "image/heif"
];

// Bare URLs stay text, as in both renderers. ~~ stays text as in Phoebus,
// though the read view strikes it through. One per MarkdownManager.
export const createMarked = ({ breaks = false } = {}) =>
  new Marked({
    gfm: true,
    breaks,
    tokenizer: {
      url: () => undefined,
      del: () => undefined
    }
  });

// Tiptap doesn't escape what starts a block at the start of a line, and
// two spaces alone on a line (a line break right after another) would end
// the paragraph. A bare "-" stays: it is how an empty list item loads.
const escapeLineStarts = (text) =>
  text
    .replace(/\n {2}(?=\n)/g, "\n\\")
    .replace(/^[ \t]+/gm, "")
    .replace(/^(#{1,6}(?=\s|$)|[-+](?=[ \t]+\S)|(?:-{2,}|=+)[ \t]*$)/gm, "\\$1")
    .replace(/^(\d{1,9})(?=[.)](?:\s|$))/gm, "$1\\");

// An empty paragraph is a blank line. Tiptap writes the first of a run as
// nothing, which the read view doesn't show.
const BlankLineParagraph = Paragraph.extend({
  renderMarkdown(node, helpers, context) {
    return !node.content?.length && context.parentType === "doc"
      ? "&nbsp;"
      : escapeLineStarts(this.parent(node, helpers, context));
  }
});

const isBlankParagraph = (node) =>
  node?.type.name === "paragraph" && !node.childCount;

// At most one blank line in a row, and no line breaks at either end of a
// paragraph. The paragraph holding the cursor keeps its own, so there is
// somewhere to type.
const BlankLineLimit = Extension.create({
  name: "blankLineLimit",
  priority: 1001,
  addKeyboardShortcuts() {
    return {
      // Otherwise an Enter that adds nothing would still be an undo step
      Enter: () => {
        const { $from, empty } = this.editor.state.selection;
        return (
          empty &&
          $from.depth === 1 &&
          $from.parent.type.name === "paragraph" &&
          !$from.parentOffset &&
          isBlankParagraph($from.doc.resolve($from.before()).nodeBefore)
        );
      }
    };
  },
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey(this.name),
        appendTransaction: (transactions, _oldState, state) => {
          if (!transactions.some((tr) => tr.docChanged || tr.selectionSet)) {
            return null;
          }
          const { $from } = state.selection;
          const tr = state.tr;
          const remove = (pos, node) =>
            tr.delete(tr.mapping.map(pos), tr.mapping.map(pos + node.nodeSize));
          let afterBlank = false;
          state.doc.forEach((node, pos) => {
            const blank = isBlankParagraph(node);
            if (blank && afterBlank && node !== $from.parent) {
              remove(pos, node);
            }
            afterBlank = blank;
          });
          state.doc.descendants((node, pos) => {
            if (!node.isTextblock) {
              return true;
            }
            const isBreak = [];
            node.forEach((child) =>
              isBreak.push(child.type.name === "hardBreak")
            );
            const first = isBreak.indexOf(false);
            const last = isBreak.lastIndexOf(false);
            let run = 0;
            node.forEach((child, offset, index) => {
              run = isBreak[index] ? run + 1 : 0;
              const atAnEnd =
                node !== $from.parent && (index < first || index > last);
              if (run > 2 || (isBreak[index] && atAnEnd)) {
                remove(pos + 1 + offset, child);
              }
            });
            return false;
          });
          return tr.docChanged ? tr : null;
        }
      })
    ];
  }
});

// Reads {width=… height=…} after an image, as the read view does
const ImageAttributesMarkdown = Extension.create({
  name: "imageAttributesMarkdown",
  markdownTokenizer: {
    name: "imageAttributes",
    level: "inline",
    start: (src) => src.indexOf("{"),
    tokenize: (src, tokens) => {
      const image = tokens[tokens.length - 1];
      const block = /^\{([^}\n]*)\}/.exec(src);
      const attributes =
        image?.type === "image" && block && parseImageAttributes(block[1]);
      if (!attributes) {
        return undefined;
      }
      Object.assign(image, attributes);
      return { type: "imageAttributes", raw: block[0] };
    }
  }
});

const imageSizeMarkdown = ({ width, height }) => {
  const size = [
    width != null && `width=${width}`,
    height != null && `height=${height}`
  ].filter(Boolean);
  return size.length > 0 ? `{${size.join(" ")}}` : "";
};

// Inline, resizable image. Shows attachment/<id> through resolveSrc, and keeps
// the stored src in data-src for copy and paste.
const createImage = (resolveSrc) =>
  Image.extend({
    addAttributes() {
      return {
        ...this.parent?.(),
        src: {
          default: null,
          parseHTML: (element) =>
            element.dataset.src ?? element.getAttribute("src"),
          renderHTML: ({ src }) => ({ src: resolveSrc(src), "data-src": src })
        }
      };
    },

    parseMarkdown(token, helpers) {
      const node = this.parent(token, helpers);
      const { width = null, height = null } = token;
      return { ...node, attrs: { ...node.attrs, width, height } };
    },

    renderMarkdown(node, helpers, context) {
      return (
        this.parent(node, helpers, context) + imageSizeMarkdown(node.attrs)
      );
    }
  }).configure({
    inline: true,
    resize: {
      enabled: true,
      directions: ["bottom-right"],
      alwaysPreserveAspectRatio: true
    }
  });

// GFM cells hold a single line
const singleLineCell = { content: "paragraph" };

const isInTableCell = ({ selection }) => {
  for (let depth = selection.$from.depth; depth > 0; depth -= 1) {
    if (selection.$from.node(depth).type.spec.tableRole?.endsWith("cell")) {
      return true;
    }
  }
  return false;
};

// No line breaks in table cells
const TableCellKeys = Extension.create({
  name: "tableCellKeys",
  // Before HardBreak's shortcuts
  priority: 1000,
  addKeyboardShortcuts() {
    const inCell = () => isInTableCell(this.editor.state);
    return { "Shift-Enter": inCell, "Mod-Enter": inCell };
  }
});

const LOG_URL = /^(https|http):\/\/([^/]+)\/logs\/(\d+)$/;

// A pasted entry URL links the selected text, or else the entry id
const logLinkFromPaste = (pasted, selectedText) => {
  const match = LOG_URL.exec(pasted?.trim() ?? "");
  return match ? { href: match[0], text: selectedText || match[3] } : null;
};

const LogLinkPaste = Extension.create({
  name: "logLinkPaste",
  // Before Link's paste handler, which only links a selection
  priority: 1001,
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey(this.name),
        props: {
          handlePaste: (view, event) => {
            const { state } = view;
            const { from, to, $from } = state.selection;
            if ($from.parent.type.spec.code) {
              return false;
            }
            const link = logLinkFromPaste(
              event.clipboardData?.getData("text/plain"),
              state.doc.textBetween(from, to, " ")
            );
            if (!link) {
              return false;
            }
            const mark = state.schema.marks.link.create({ href: link.href });
            view.dispatch(
              state.tr.replaceSelectionWith(
                state.schema.text(link.text, [mark]),
                false
              )
            );
            return true;
          }
        }
      })
    ];
  }
});

// Typing [text](url) makes a link; ![alt](url) stays text
const LinkInputRule = Extension.create({
  name: "linkInputRule",
  addInputRules() {
    return [
      new InputRule({
        find: /(^|[^!])\[([^\]\n]+)\]\((\S+)\)$/,
        handler: ({ state, range, match }) => {
          const [, before, text, href] = match;
          const mark = state.schema.marks.link.create({ href });
          state.tr.replaceWith(
            range.from + before.length,
            range.to,
            state.schema.text(text, [mark])
          );
        }
      })
    ];
  }
});

export const createEditorExtensions = ({
  resolveSrc = (src) => src,
  onImageFiles = () => {}
} = {}) => [
  StarterKit.configure({
    paragraph: false,
    strike: false,
    underline: false,
    // Would add a paragraph after a final table, rewriting unedited entries
    trailingNode: false,
    link: { autolink: false, openOnClick: false, linkOnPaste: true }
  }),
  BlankLineParagraph,
  BlankLineLimit,
  createImage(resolveSrc),
  ImageAttributesMarkdown,
  TableKit.configure({
    table: { resizable: false },
    tableCell: false,
    tableHeader: false
  }),
  TableCell.extend(singleLineCell),
  TableHeader.extend(singleLineCell),
  TableCellKeys,
  FileHandler.configure({
    allowedMimeTypes: IMAGE_MIME_TYPES,
    // Otherwise a web image's HTML also pastes a hotlinked copy
    consumePasteEvent: true,
    onPaste: (_editor, files) => onImageFiles(files),
    onDrop: (editor, files, pos) => {
      editor.commands.setTextSelection(pos);
      onImageFiles(files);
    }
  }),
  LogLinkPaste,
  LinkInputRule,
  LinkBubbleMenuHandler
];
