// Extensions for the description editor, limited to what Phoebus renders too:
// CommonMark, GFM tables and image sizes
import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { TableCell, TableHeader, TableKit } from "@tiptap/extension-table";
import { FileHandler } from "@tiptap/extension-file-handler";
import { Markdown } from "@tiptap/markdown";
import { Marked } from "marked";
import { LinkBubbleMenuHandler } from "mui-tiptap";
import { parseImageAttributes } from "components/shared/CommonMark/markdownDialect";
import { urlFormatRegex } from "src/hooks/parseUrlToMarkdown";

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

// Parses like the read view: bare URLs and ~~ stay text. One per editor.
const createMarked = () =>
  new Marked({
    gfm: true,
    breaks: false,
    tokenizer: {
      url: () => undefined,
      del: () => undefined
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

// A pasted entry URL links the selected text, or else the entry id
const logLinkFromPaste = (pasted, selectedText) => {
  const match = urlFormatRegex.exec(pasted?.trim() ?? "");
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

export const createEditorExtensions = ({
  resolveSrc = (src) => src,
  onImageFiles = () => {}
} = {}) => [
  StarterKit.configure({
    strike: false,
    underline: false,
    // Would add a paragraph after a final table, rewriting unedited entries
    trailingNode: false,
    link: { autolink: false, openOnClick: false, linkOnPaste: true }
  }),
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
  Markdown.configure({ marked: createMarked() }),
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
  LinkBubbleMenuHandler
];
