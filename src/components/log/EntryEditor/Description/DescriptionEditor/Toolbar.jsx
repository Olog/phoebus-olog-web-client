import GridOff from "@mui/icons-material/GridOff";
import {
  MenuButton,
  MenuButtonAddImage,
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

// Table controls, limited to what GFM tables can store
const TableControls = () => {
  const editor = useRichTextEditorContext();
  if (!editor?.isActive("table")) {
    return null;
  }
  const inHeader = editor.isActive("tableHeader");
  const run = (command) => () => editor.chain().focus()[command]().run();
  const buttons = [
    {
      label: "Insert row above",
      Icon: InsertRowTop,
      command: "addRowBefore",
      disabled: inHeader
    },
    {
      label: "Insert row below",
      Icon: InsertRowBottom,
      command: "addRowAfter"
    },
    {
      label: "Delete row",
      Icon: DeleteRow,
      command: "deleteRow",
      disabled: inHeader
    },
    {
      label: "Insert column before",
      Icon: InsertColumnLeft,
      command: "addColumnBefore"
    },
    {
      label: "Insert column after",
      Icon: InsertColumnRight,
      command: "addColumnAfter"
    },
    { label: "Delete column", Icon: DeleteColumn, command: "deleteColumn" },
    { label: "Delete table", Icon: GridOff, command: "deleteTable" }
  ];
  return buttons.map(({ label, Icon, command, disabled }) => (
    <MenuButton
      key={command}
      tooltipLabel={label}
      IconComponent={Icon}
      onClick={run(command)}
      disabled={disabled || !editor.can()[command]()}
    />
  ));
};

const Toolbar = ({ onEmbedImage }) => (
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
    <MenuButtonAddImage
      tooltipLabel={
        onEmbedImage
          ? "Embed image"
          : "Embedding images is disabled when editing an entry"
      }
      onClick={onEmbedImage}
      {...(!onEmbedImage && { disabled: true })}
    />
    <MenuButtonAddTable />
    <TableControls />
    <MenuDivider />
    <MenuButtonUndo />
    <MenuButtonRedo />
  </MenuControlsContainer>
);

export default Toolbar;
