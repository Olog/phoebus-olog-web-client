import { EntryPill } from "@/components/EntryPill";

export const TextChip = ({ name, value, onDelete, ...props }) => {
  return (
    <EntryPill
      kind="type"
      aria-label={`has ${name}: ${value}`}
      onDelete={() => onDelete(name)}
      {...props}
    >
      {`${name}: ${value}`}
    </EntryPill>
  );
};
