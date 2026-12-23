import { Stack } from "@mui/material";
import { TextChip } from "./TextChip";
import { EntryPill } from "@/components/EntryPill";
import { useEnhancedSearchParams } from "@/features/search/hooks/useEnhancedSearchParams";

const ChipList = ({ items, onDelete, kind }) => {
  return (
    <>
      {items.map((item) => (
        <EntryPill
          key={item}
          kind={kind}
          onDelete={() => onDelete(items.filter((it) => it !== item))}
        >
          {item}
        </EntryPill>
      ))}
    </>
  );
};

export const SearchParamsBadges = () => {
  const { searchParams, setSearchParams } = useEnhancedSearchParams();

  const {
    title,
    level,
    desc,
    properties,
    owner,
    attachments,
    start,
    end,
    tags,
    logbooks
  } = searchParams;

  // The owner filter is shown as "author"
  const textChips = [
    ["title", title],
    ["desc", desc],
    ["properties", properties],
    ["author", owner],
    ["attachments", attachments],
    ["start", start],
    ["end", end]
  ];
  const listChips = [
    ["level", level, "type"],
    ["tags", tags, "tag"],
    ["logbooks", logbooks, "logbook"]
  ];

  const handleDelete = (name) => {
    let nameCopy = name;

    if (nameCopy === "author") {
      nameCopy = "owner";
    }
    setSearchParams({
      ...searchParams,
      [nameCopy]: ""
    });
  };

  const handleDeleteList = (key, items) => {
    setSearchParams({
      ...searchParams,
      [key]: items
    });
  };

  return (
    <Stack
      sx={{
        flexDirection: "row",
        gap: 0.5,
        flexWrap: "wrap",
        padding: 0.5
      }}
    >
      {textChips.map(([name, value]) =>
        value ? (
          <TextChip
            key={name}
            name={name}
            value={value}
            onDelete={handleDelete}
          />
        ) : null
      )}
      {listChips.map(([key, items, kind]) =>
        items ? (
          <ChipList
            key={key}
            items={items}
            onDelete={(rest) => handleDeleteList(key, rest)}
            kind={kind}
          />
        ) : null
      )}
    </Stack>
  );
};
