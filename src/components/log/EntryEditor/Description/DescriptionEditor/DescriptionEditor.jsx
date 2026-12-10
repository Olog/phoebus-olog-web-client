import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Typography, styled } from "@mui/material";
import { createDocument } from "@tiptap/core";
import { Slice } from "@tiptap/pm/model";
import { EditorState, Selection } from "@tiptap/pm/state";
import { useEditor } from "@tiptap/react";
import {
  LinkBubbleMenu,
  RichTextEditorProvider,
  RichTextField,
  richTextFieldClasses
} from "mui-tiptap";
import Toolbar from "./Toolbar";
import { createEditorExtensions } from "./extensions";
import {
  changesRendering,
  parseMarkdown,
  parsePastedText,
  serializeMarkdown
} from "./markdown";
import { htmlContentStyles } from "components/shared/CommonMark/HtmlContent";

const editorProps = {
  attributes: {
    role: "textbox",
    "aria-label": "Description",
    "aria-multiline": "true"
  },
  // Plain text pastes as Markdown, unless pasted without formatting
  clipboardTextParser: (text, _context, plain, view) => {
    if (plain) {
      return null;
    }
    try {
      const doc = view.state.schema.nodeFromJSON(parsePastedText(text));
      return Slice.maxOpen(doc.content);
    } catch {
      return null;
    }
  }
};

// Looks like the read view. Grows to a limit and then scrolls; the browser's
// handle drags it taller.
const DescriptionField = styled(RichTextField)(
  (props) => `
    .${richTextFieldClasses.content} {
      display: flex;
      min-height: ${props.theme.spacing(23)};
      overflow-y: auto;
      resize: vertical;
    }
    /* Dragging sets a height, which lifts the limit */
    .${richTextFieldClasses.content}:not([style*="height"]) {
      max-height: ${props.theme.spacing(54)};
    }
    .ProseMirror {
      flex: 1;
      min-width: 0;
      outline: none;
      ${htmlContentStyles(props)}
      /* List items and cells hold a paragraph here; show it as their text */
      li > p {
        display: inline;
        padding: 0;
      }
      td > p, th > p {
        padding: 0;
        margin: 0;
      }
      /* The header row sits in the body here, which shifts the stripes */
      table tr:nth-of-type(even):not(:hover) {
        background-color: transparent;
      }
      table tr:nth-of-type(odd):not(:first-of-type, :hover) {
        background-color: ${props.theme.palette.grey[200]};
      }
      .selectedCell {
        outline: 2px solid ${props.theme.palette.primary.light};
        outline-offset: -2px;
      }
      /* Keep the ratio when max-width shrinks a resized image */
      [data-resize-wrapper] img {
        height: auto !important;
      }
      [data-resize-handle] {
        width: ${props.theme.spacing(1.5)};
        height: ${props.theme.spacing(1.5)};
        background: ${props.theme.palette.primary.main};
        cursor: nwse-resize;
      }
      [data-resize-container]:not(:hover, .ProseMirror-selectednode, [data-resize-state="true"])
        [data-resize-handle] {
        display: none;
      }
    }
  `
);

// The description as rich text, stored as Markdown. Writes nothing until the
// user edits.
const DescriptionEditor = ({
  value,
  onChange,
  onBlur,
  editorRef,
  resolveSrc,
  onImageFiles,
  onEmbedImage,
  fallback
}) => {
  // The last loaded Markdown with its document, and the last value written
  const loaded = useRef({ markdown: value, doc: null });
  const lastEmitted = useRef(value);
  const [reformats, setReformats] = useState(() => changesRendering(value));

  // The extensions are created once, so they reach these through a ref
  const callbacks = useRef();
  callbacks.current = { resolveSrc, onImageFiles };

  const [extensions] = useState(() =>
    createEditorExtensions({
      resolveSrc: (src) => callbacks.current.resolveSrc(src),
      onImageFiles: (files) => callbacks.current.onImageFiles(files)
    })
  );
  const [initial] = useState(() => ({
    markdown: value,
    content: parseMarkdown(value)
  }));

  const markLoaded = (editor, markdown) => {
    loaded.current = { markdown, doc: editor.state.doc };
    lastEmitted.current = markdown;
    // Images embed at the end until the cursor moves
    editor.commands.command(({ tr }) => {
      tr.setSelection(Selection.atEnd(tr.doc));
      return true;
    });
  };

  const editor = useEditor({
    extensions,
    content: initial.content,
    editorProps,
    // When lazy-loaded, an editor created while rendering can be destroyed
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    // As the editor is created, before any outside change loads
    onMount: ({ editor }) => markLoaded(editor, initial.markdown),
    onUpdate: ({ editor }) => {
      // Back at the loaded document (e.g. undo): keep its exact Markdown
      const markdown = loaded.current.doc?.eq(editor.state.doc)
        ? loaded.current.markdown
        : serializeMarkdown(editor.getJSON());
      if (markdown !== lastEmitted.current) {
        lastEmitted.current = markdown;
        onChange(markdown);
      }
    },
    onBlur: () => onBlur()
  });

  // Outside changes (reset, draft, removed image) load as a fresh state,
  // without the undo history
  useEffect(() => {
    if (!editor || value === lastEmitted.current) {
      return;
    }
    const doc = createDocument(parseMarkdown(value), editor.schema);
    editor.view.updateState(
      EditorState.create({ doc, plugins: editor.state.plugins })
    );
    markLoaded(editor, value);
    setReformats(changesRendering(value));
  }, [editor, value]);

  // Null until the editor exists
  useImperativeHandle(
    editorRef,
    () =>
      editor && {
        insertImage: ({ id, width, height }) =>
          editor
            .chain()
            .focus()
            .insertContent({
              type: "image",
              attrs: { src: `attachment/${id}`, width, height }
            })
            .run(),
        // False when the description holds no such image
        removeImage: (id) =>
          editor.commands.command(({ tr }) => {
            const found = [];
            tr.doc.descendants((node, pos) => {
              if (
                node.type.name === "image" &&
                node.attrs.src === `attachment/${id}`
              ) {
                found.push(pos);
              }
            });
            found.reverse().forEach((pos) => tr.delete(pos, pos + 1));
            return found.length > 0;
          })
      },
    [editor]
  );

  if (!editor) {
    return fallback;
  }

  return (
    <RichTextEditorProvider editor={editor}>
      <DescriptionField
        variant="outlined"
        controls={<Toolbar onEmbedImage={onEmbedImage} />}
        RichTextContentProps={{ disableDefaultStyles: true }}
      />
      <LinkBubbleMenu />
      {reformats && (
        <Typography
          variant="caption"
          color="text.secondary"
        >
          Some formatting may change the first time this entry is saved.
        </Typography>
      )}
    </RichTextEditorProvider>
  );
};

export default DescriptionEditor;
