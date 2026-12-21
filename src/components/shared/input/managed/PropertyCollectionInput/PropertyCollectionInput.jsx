import { Button, FormControl, Grid, Paper, Stack } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useFieldArray } from "react-hook-form";
import AddIcon from "@mui/icons-material/Add";
import PropertyInput from "./PropertyInput";
import PropertySelector from "./PropertySelector";
import Modal from "components/shared/Modal";
import { ologApi } from "api/ologApi";

const PropertyCollectionInput = ({ control, className }) => {
  const [showAddProperty, setShowAddProperty] = useState(false);
  const { data: availableProperties } =
    ologApi.endpoints.getProperties.useQuery();

  const {
    fields: properties,
    remove: removeProperty,
    append: appendProperty,
    update: updateProperty
  } = useFieldArray({
    control,
    name: "properties",
    keyName: "reactHookFormId" // default is 'id', which would override OlogAttachment#id
  });

  const allPropertiesSelected = useMemo(() => {
    return (
      availableProperties?.filter((it) => it.name !== "Log Entry Group")
        ?.length ===
      properties?.filter((it) => it.name !== "Log Entry Group")?.length
    );
  }, [availableProperties, properties]);

  // Close the Properties dialog if there are none left to select
  useEffect(() => {
    if (allPropertiesSelected) {
      setShowAddProperty(false);
    }
  }, [allPropertiesSelected, setShowAddProperty]);

  return (
    <FormControl className={className}>
      <Paper
        variant="outlined"
        component={Stack}
        padding={1.5}
      >
        <Button
          variant="outlined"
          disabled={allPropertiesSelected}
          onClick={() => {
            setShowAddProperty(true);
          }}
          startIcon={<AddIcon />}
        >
          Add Property
        </Button>
        {properties.length > 0 && (
          <Grid
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 2
            }}
            mt={2}
          >
            {properties.map((property, index) => {
              return (
                <PropertyInput
                  key={index}
                  index={index}
                  control={control}
                  property={property}
                  removeProperty={removeProperty}
                  updateProperty={updateProperty}
                  hidden={property.name === "Log Entry Group"}
                />
              );
            })}
          </Grid>
        )}
      </Paper>
      <Modal
        open={showAddProperty}
        onClose={() => setShowAddProperty(false)}
        title="Add Property"
        content={
          <PropertySelector
            availableProperties={availableProperties}
            selectedProperties={properties}
            addProperty={appendProperty}
          />
        }
      />
    </FormControl>
  );
};

export default PropertyCollectionInput;
