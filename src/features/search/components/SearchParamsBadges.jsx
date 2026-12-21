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
      flexDirection="row"
      gap={0.5}
      flexWrap="wrap"
      padding={0.5}
    >
      {title ? (
        <TextChip
          name="title"
          value={title}
          onDelete={handleDelete}
        />
      ) : null}
      {desc ? (
        <TextChip
          name="desc"
          value={desc}
          onDelete={handleDelete}
        />
      ) : null}
      {properties ? (
        <TextChip
          name="properties"
          value={properties}
          onDelete={handleDelete}
        />
      ) : null}
      {owner ? (
        <TextChip
          name="author"
          value={owner}
          onDelete={handleDelete}
        />
      ) : null}
      {attachments ? (
        <TextChip
          name="attachments"
          value={attachments}
          onDelete={handleDelete}
        />
      ) : null}
      {start ? (
        <TextChip
          name="start"
          value={start}
          onDelete={handleDelete}
        />
      ) : null}
      {end ? (
        <TextChip
          name="end"
          value={end}
          onDelete={handleDelete}
        />
      ) : null}
      {level ? (
        <ChipList
          items={level}
          onDelete={(items) => handleDeleteList("level", items)}
          kind="type"
        />
      ) : null}
      {tags ? (
        <ChipList
          items={tags}
          onDelete={(items) => handleDeleteList("tags", items)}
          kind="tag"
        />
      ) : null}
      {logbooks ? (
        <ChipList
          items={logbooks}
          onDelete={(items) => handleDeleteList("logbooks", items)}
          kind="logbook"
        />
      ) : null}
    </Stack>
  );
};
