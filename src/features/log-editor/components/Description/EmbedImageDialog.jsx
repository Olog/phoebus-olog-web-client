import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  CircularProgress,
  ImageList,
  ImageListItem,
  Stack
} from "@mui/material";
import { Modal } from "@/components/Modal";
import { TextInput } from "@/components/form/TextInput";
import { DroppableFileUploadInput } from "@/components/form/DroppableFileUploadInput";
import { useFileUtils } from "@/features/log-editor/hooks/useFileUtils";

export const EmbedImageDialog = ({
  addEmbeddedImage,
  initialImage = null,
  setInitialImage,
  showEmbedImageDialog,
  setShowEmbedImageDialog,
  maxFileSizeMb
}) => {
  const {
    control,
    setValue,
    watch,
    getValues,
    reset: resetForm
  } = useForm({
    mode: "all",
    defaultValues: { imageWidth: 0, imageHeight: 0, scalingFactor: 1.0 }
  });
  const [imageAttachment, setImageAttachment] = useState(null);
  const [originalImageWidth, setOriginalImageWidth] = useState(0);
  const [originalImageHeight, setOriginalImageHeight] = useState(0);
  const scalingFactor = watch("scalingFactor");

  const { convertHeicToJpeg, isConvertingFile } = useFileUtils();

  // If provided with an initial image, then use it
  useEffect(() => {
    if (initialImage) {
      convertHeicToJpeg(initialImage)
        .then(setImageAttachment)
        .catch((error) => console.error("Failed to load image:", error));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialImage]);

  const onFileChanged = async (files) => {
    if (files) {
      const convertedFile = await convertHeicToJpeg(files[0]);
      setImageAttachment(convertedFile);
      checkImageSize(convertedFile, setSize);
    }
  };

  const setSize = (w, h) => {
    setValue("scalingFactor", "1.0");
    setOriginalImageWidth(w);
    setOriginalImageHeight(h);
    setValue("imageWidth", w);
    setValue("imageHeight", h);
  };

  const checkImageSize = (file, setSize) => {
    //check whether browser fully supports all File API
    if (
      file &&
      window.File &&
      window.FileReader &&
      window.FileList &&
      window.Blob
    ) {
      const fileReader = new FileReader();
      fileReader.onloadend = function () {
        // file is loaded
        const img = new Image();
        img.onload = function () {
          // image is loaded; sizes are available
          setSize(img.width || 0, img.height || 0);
        };
        img.src = fileReader.result; // is the data URL because called with readAsDataURL
      };
      fileReader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (imageAttachment) {
      checkImageSize(imageAttachment, setSize);
    }
    // eslint-disable-next-line
  }, [imageAttachment]);

  const scalingFactorIsValid = (value) => {
    return parseFloat(value) > 0 && parseFloat(value) <= 1;
  };

  const dimensionIsValid = (value) => {
    return parseInt(value, 10) > 0;
  };

  useEffect(() => {
    const newImageWidth = Math.round(scalingFactor * originalImageWidth);
    const newImageHeight = Math.round(scalingFactor * originalImageHeight);
    setValue("imageWidth", newImageWidth);
    setValue("imageHeight", newImageHeight);
    // eslint-disable-next-line
  }, [scalingFactor]);

  const handleClose = () => {
    setShowEmbedImageDialog(false);
    setImageAttachment(null);
    setInitialImage(null);
    setOriginalImageHeight(0);
    setOriginalImageWidth(0);
    resetForm();
  };

  const handleSubmit = () => {
    addEmbeddedImage(
      imageAttachment,
      getValues("imageWidth"),
      getValues("imageHeight")
    );
    handleClose();
  };

  return (
    <Modal
      open={showEmbedImageDialog}
      onClose={handleClose}
      title="Add Embedded Image"
      content={
        <Stack
          component="form"
          onSubmit={handleSubmit}
          sx={{ gap: 2 }}
        >
          {imageAttachment ? (
            <ImageList cols={1}>
              <ImageListItem key={imageAttachment.name}>
                <img
                  src={URL.createObjectURL(imageAttachment)}
                  alt={`preview of ${imageAttachment.name}`}
                />
              </ImageListItem>
            </ImageList>
          ) : (
            <Stack
              sx={{
                alignItems: "center",
                my: 1
              }}
            >
              {isConvertingFile ? (
                <CircularProgress />
              ) : (
                <DroppableFileUploadInput
                  onFileChanged={onFileChanged}
                  id="embed-image-upload"
                  dragLabel="Drag image here"
                  browseLabel="Choose file(s)"
                  maxFileSizeMb={maxFileSizeMb}
                />
              )}
            </Stack>
          )}
          <TextInput
            name="scalingFactor"
            label="Scaling Factor"
            control={control}
            defaultValue="1.0"
            rules={{
              validate: {
                isCorrectRange: (val) =>
                  scalingFactorIsValid(val) ||
                  "Scaling factor must be between 0 and 1"
              }
            }}
          />
          <TextInput
            name="imageWidth"
            label="Width"
            control={control}
            defaultValue="0.0"
            rules={{
              validate: {
                isPositive: (val) =>
                  dimensionIsValid(val) || "Width must be a positive number"
              }
            }}
          />
          <TextInput
            name="imageHeight"
            label="Height"
            control={control}
            defaultValue="0.0"
            rules={{
              validate: {
                isPositive: (val) =>
                  dimensionIsValid(val) || "Height must be a positive number"
              }
            }}
          />
        </Stack>
      }
      actions={
        <>
          <Button
            variant="outlined"
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button
            color="primary"
            variant="contained"
            disabled={imageAttachment === null}
            onClick={handleSubmit}
          >
            Confirm Embed
          </Button>
        </>
      }
    />
  );
};
