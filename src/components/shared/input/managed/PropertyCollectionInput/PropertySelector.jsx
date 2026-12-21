import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

const PropertySelector = ({
  selectedProperties,
  availableProperties,
  addProperty
}) => {
  const isAlreadySelected = (propertyName) => {
    return (
      selectedProperties.filter((prop) => prop.name === propertyName).length > 0
    );
  };

  const rows = availableProperties
    .filter((property) => !isAlreadySelected(property.name))
    .map((property) => (
      <Paper
        key={property.name}
        component={Stack}
        variant="outlined"
        padding={1}
        flexDirection="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box>
          <Typography>{property.name}</Typography>
          <Stack
            flexDirection="row"
            gap={0.5}
          >
            {property?.attributes?.map((attr) => (
              <Chip
                key={attr.name}
                label={attr.name}
                size="small"
              />
            ))}
          </Stack>
        </Box>
        <Button
          variant="contained"
          onClick={() => addProperty(property)}
          aria-label={`Add ${property.name}`}
          startIcon={<AddIcon />}
        >
          Add
        </Button>
      </Paper>
    ));

  return <Stack gap={1}>{rows}</Stack>;
};

export default PropertySelector;
