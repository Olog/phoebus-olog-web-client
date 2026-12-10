import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { styled } from "@mui/material";
import GridOff from "@mui/icons-material/GridOff";
import { createDocument } from "@tiptap/core";
import { EditorState, Selection } from "@tiptap/pm/state";
import { useEditor } from "@tiptap/react";
import {
  LinkBubbleMenu,
  MenuButton,
  MenuButtonAddTable,
  MenuButtonBlockquote,
  MenuButtonBold,
  MenuButtonBulletedList,
  MenuButtonCode,
  MenuButtonCodeBlock,
  MenuButtonEditLink,
  MenuButtonHorizontalRule,
  MenuButtonItalic,
  MenuButtonOrderedList,
  MenuButtonRedo,
  MenuButtonUndo,
  MenuControlsContainer,
  MenuDivider,
  MenuSelectHeading,
  RichTextEditorProvider,
  RichTextField,
  useRichTextEditorContext
} from "mui-tiptap";
import {
  DeleteColumn,
  DeleteRow,
  InsertColumnLeft,
  InsertColumnRight,
  InsertRowBottom,
  InsertRowTop
} from "mui-tiptap/icons";
import { useController } from "react-hook-form";
import { createEditorExtensions } from "./editorExtensions";
import { roundTripChangesRendering } from "./markdownFidelity";
import { htmlContentStyles } from "components/shared/CommonMark/HtmlContent";

const editorProps = {
  attributes: {
    role: "textbox",
    "aria-label": "Description",
    "aria-multiline": "true"
  }
};

// Styled like the read view; cells hold a paragraph here, so drop its margin
const DescriptionField = styled(RichTextField)(
  (props) => `
    && .ProseMirror {
      min-height: ${props.theme.spacing(20)};
      ${htmlContentStyles(props)}
      td > p, th > p {
        padding: 0;
        margin: 0;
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

// Table controls, limited to what GFM tables can store
const TableControls = () => {
  const editor = useRichTextEditorContext();
  if (!editor?.isActive("table")) {
    return null;
  }
  const inHeader = editor.isActive("tableHeader");
  const run = (command) => () => editor.chain().focus()[command]().run();
  const buttons = [
    ["Insert row above", InsertRowTop, "addRowBefore", inHeader],
    ["Insert row below", InsertRowBottom, "addRowAfter", false],
    ["Delete row", DeleteRow, "deleteRow", inHeader],
    ["Insert column before", InsertColumnLeft, "addColumnBefore", false],
    ["Insert column after", InsertColumnRight, "addColumnAfter", false],
    ["Delete column", DeleteColumn, "deleteColumn", false],
    ["Delete table", GridOff, "deleteTable", false]
  ];
  return buttons.map(([label, Icon, command, disabled]) => (
    <MenuButton
      key={command}
      tooltipLabel={label}
      IconComponent={Icon}
      onClick={run(command)}
      disabled={disabled || !editor.can()[command]()}
    />
  ));
};

const Controls = () => (
  <MenuControlsContainer>
    <MenuSelectHeading />
    <MenuDivider />
    <MenuButtonBold />
    <MenuButtonItalic />
    <MenuButtonCode />
    <MenuButtonEditLink />
    <MenuDivider />
    <MenuButtonBulletedList />
    <MenuButtonOrderedList />
    <MenuButtonBlockquote />
    <MenuButtonCodeBlock />
    <MenuButtonHorizontalRule />
    <MenuDivider />
    <MenuButtonAddTable />
    <TableControls />
    <MenuDivider />
    <MenuButtonUndo />
    <MenuButtonRedo />
  </MenuControlsContainer>
);

// Writes nothing until the user edits. Reports Markdown it can't keep.
const RichDescriptionEditor = ({
  control,
  editorRef,
  resolveSrc,
  onImageFiles,
  onUnsupportedMarkdown,
  fallback
}) => {
  const { field } = useController({
    name: "description",
    control,
    defaultValue: ""
  });
  const value = field.value ?? "";

  // The last loaded Markdown with its document, and the last value written
  const loaded = useRef({ markdown: value, doc: null });
  const lastEmitted = useRef(value);

  const callbacks = useRef();
  callbacks.current = { resolveSrc, onImageFiles, onUnsupportedMarkdown };

  const [extensions] = useState(() =>
    createEditorExtensions({
      resolveSrc: (src) => callbacks.current.resolveSrc(src),
      onImageFiles: (files) => callbacks.current.onImageFiles(files)
    })
  );
  const [initialValue] = useState(value);

  const editor = useEditor({
    extensions,
    content: initialValue,
    contentType: "markdown",
    editorProps,
    // When lazy-loaded, an editor created while rendering can be destroyed
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) => {
      // Back at the loaded document (e.g. undo): keep its exact Markdown.
      // Trim the blank lines written around tables.
      const markdown = loaded.current.doc?.eq(editor.state.doc)
        ? loaded.current.markdown
        : editor.getMarkdown().replace(/^\n+|\n+$/g, "");
      if (markdown !== lastEmitted.current) {
        lastEmitted.current = markdown;
        field.onChange(markdown);
      }
    },
    onBlur: () => field.onBlur()
  });

  const afterLoad = (markdown) => {
    loaded.current = { markdown, doc: editor.state.doc };
    lastEmitted.current = markdown;
    // Images embed at the end until the cursor moves, as in Markdown mode
    editor.commands.command(({ tr }) => {
      tr.setSelection(Selection.atEnd(tr.doc));
      return true;
    });
    if (roundTripChangesRendering(markdown, editor)) {
      callbacks.current.onUnsupportedMarkdown(markdown);
    }
  };

  // Before paint, so unsupported Markdown never shows
  useLayoutEffect(() => {
    if (editor) {
      afterLoad(initialValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  // Outside changes (reset, draft, removed image) load as a fresh state,
  // without the undo history
  useEffect(() => {
    if (!editor || value === lastEmitted.current) {
      return;
    }
    const doc = createDocument(editor.markdown.parse(value), editor.schema);
    editor.view.updateState(
      EditorState.create({ doc, plugins: editor.state.plugins })
    );
    afterLoad(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, value]);

  // Null until the editor exists; images go to the Markdown until then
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
            .run()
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
        controls={<Controls />}
      />
      <LinkBubbleMenu />
    </RichTextEditorProvider>
  );
};

export default RichDescriptionEditor;
