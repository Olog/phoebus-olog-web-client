import { Tooltip, styled } from "@mui/material";
import { useAdvancedSearch } from "@/features/search/stores/advancedSearchSlice";

export const useTitleCentre = () => {
  const { condensedEntries } = useAdvancedSearch();
  return condensedEntries ? 33.6 : 32;
};

export const TimelineLine = styled("span")({
  position: "absolute",
  top: 0,
  bottom: 0,
  left: "50%",
  width: 2,
  transform: "translateX(-50%)",
  backgroundColor: "#C9D1D8"
});

const Dot = styled("span")({
  position: "absolute",
  left: "50%",
  transform: "translate(-50%, -50%)",
  borderRadius: "50%"
});

export const TimelineMarker = ({ isOriginal, isLast }) => {
  const dotCentre = useTitleCentre() - 1;
  return (
    <>
      <TimelineLine
        aria-hidden
        sx={isLast ? { bottom: "auto", height: dotCentre } : undefined}
      />
      {isOriginal ? (
        <Tooltip title="Original entry">
          <Dot
            role="img"
            aria-label="Original entry"
            sx={{
              top: dotCentre,
              width: 10,
              height: 10,
              backgroundColor: "grey.700"
            }}
          />
        </Tooltip>
      ) : (
        <Dot
          aria-hidden
          sx={{
            top: dotCentre,
            width: 8,
            height: 8,
            backgroundColor: "#8FA3B3"
          }}
        />
      )}
    </>
  );
};
