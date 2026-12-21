// Returns the id of the entry's "Log Entry Group" property, or null
export function getLogEntryGroupId(properties) {
  if (!properties || properties.length === 0) {
    return null;
  }
  for (let i = 0; i < properties.length; i++) {
    if (properties[i].name === "Log Entry Group") {
      if (!properties[i].attributes || properties[i].attributes.length === 0) {
        return null;
      }
      for (let j = 0; j < properties[i].attributes.length; j++) {
        if (properties[i].attributes[j].name === "id") {
          return properties[i].attributes[j].value;
        }
      }
    }
  }
  return null;
}
