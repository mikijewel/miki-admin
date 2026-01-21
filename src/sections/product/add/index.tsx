import { useFormik } from 'formik';
import React, { memo, useState, useEffect } from 'react';

import {
  Card,
  Stack,
  Radio,
  Button,
  Select,
  Checkbox,
  MenuItem,
  FormGroup,
  Typography,
  RadioGroup,
  FormControl,
  FormHelperText,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
} from '@mui/material';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { getErrorMessage } from 'src/utils/error';
import { snakeCaseToWords } from 'src/utils/function';

import { useGetAllSubCategoriesQuery } from 'src/redux/subCategory/subCategoryApi';
import { useEditProductMutation, useCreateProductMutation } from 'src/redux/products/productsApi';

import CustomSnackbar from 'src/components/snackbar';
import { ColorPicker } from 'src/components/color-utils';
import { FormField, FormLabel } from 'src/components/formField';
import { Iconify } from 'src/components/iconify';

import {
  SIZE_OPTIONS,
  COLOR_OPTIONS,
  STATUS_OPTIONS,
  CATEGORY_OPTIONS,
  CARAT_OPTIONS,
  BEST_SELLER_OPTIONS,
  NEW_ARRIVAL_OPTIONS,
} from './constant';

export interface ColorImage {
  key?: string;
  url: string;
  isDefault?: boolean;
  type?: 'image' | 'video';
}

export interface ColorImageSet {
  color: string;
  images: ColorImage[];
}

interface ProductFormValues {
  name: string;
  description: string;
  category: string;
  subCategory: string;
  sku: string;
  colors: string[];
  tags: string;
  sizes: Array<{
    size: string;
    caratOptions: Array<{
      carat: string;
      netWeight: number;
      fixedCost: number;
    }>;
  }>;
  stock: number;
  status: number;
  isBestSeller: boolean;
  isFeatured: boolean;
  new_arrival: boolean;
  materials: Array<{ key: string; value: string }>;
  detailedDescriptions: Array<{ key: string; value: string }>;
  colorImages: ColorImageSet[];
}

interface Props {
  onClose: () => void;
  selectedItem?: any;
  refetch?: () => void;
}

// SortableImage component
const SortableImage = memo(
  ({
    id,
    file,
    index,
    color,
    onRemove,
  }: {
    id: string;
    file: ColorImage;
    index: number;
    color: string;
    onRemove: () => void;
  }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    const renderPreview = () => {
      if (file.type === 'video') {
        return (
          <video src={file.url} className="w-full h-32 object-contain" controls>
            <track kind="captions" src="path_to_captions.vtt" srcLang="en" default />
          </video>
        );
      }
      return (
        <img src={file.url} alt={`${color} ${index + 1}`} className="w-full h-32 object-contain" />
      );
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className="relative group border border-gray-300 rounded-lg overflow-hidden"
      >
        {/* Drag Handle */}
        <Box
          {...attributes}
          {...listeners}
          sx={{
            position: 'absolute',
            top: 4,
            left: 4,
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            borderRadius: '4px',
            cursor: 'grab',
            opacity: 0,
            transition: 'opacity 0.2s',
            zIndex: 10,
            '&:hover': {
              opacity: 1,
            },
            '&:active': {
              cursor: 'grabbing',
            },
            '.group:hover &': {
              opacity: 1,
            }
          }}
        >
          <Iconify icon="mdi:drag" sx={{ color: 'white', fontSize: 20 }} />
        </Box>

        {/* Order Badge */}
        <Box
          sx={{
            position: 'absolute',
            top: 4,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'primary.main',
            color: 'white',
            borderRadius: '12px',
            padding: '2px 8px',
            fontSize: '12px',
            fontWeight: 'bold',
            zIndex: 10,
          }}
        >
          {index + 1}
        </Box>

        {/* Remove Button */}
        <Button
          variant="contained"
          size="small"
          color="error"
          onClick={onRemove}
          sx={{
            position: 'absolute',
            top: 4,
            right: 4,
            minWidth: 'auto',
            width: 24,
            height: 24,
            padding: 0,
            borderRadius: '50%',
            opacity: 0,
            transition: 'opacity 0.2s',
            zIndex: 10,
            '&:hover': {
              opacity: 1,
            },
            '.group:hover &': {
              opacity: 1,
            }
          }}
        >
          X
        </Button>

        {/* Media Preview */}
        {renderPreview()}
      </div>
    );
  }
);

// ColorMediaUploader component with sorting
const ColorMediaUploader = memo(
  ({
    color,
    media,
    onMediaChange,
    onRemoveMedia,
  }: {
    color: string;
    media: any;
    onMediaChange: (color: string, media: ColorImage[]) => void;
    onRemoveMedia: (color: string, index: number) => void;
  }) => {
    const sensors = useSensors(
      useSensor(PointerSensor, {
        activationConstraint: {
          distance: 8,
        },
      }),
      useSensor(KeyboardSensor, {
        coordinateGetter: sortableKeyboardCoordinates,
      })
    );

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      const newMedia: ColorImage[] = [];

      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          newMedia.push({
            url: result,
            type: file.type.startsWith('video/') ? 'video' : 'image',
          });

          if (newMedia.length === files.length) {
            onMediaChange(color, [...media, ...newMedia]);
          }
        };
        reader.readAsDataURL(file);
      });
    };

    const handleDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;

      if (over && active.id !== over.id) {
        const oldIndex = media.findIndex((_: any, i: number) => `${color}-${i}` === active.id);
        const newIndex = media.findIndex((_: any, i: number) => `${color}-${i}` === over.id);

        if (oldIndex !== -1 && newIndex !== -1) {
          const reorderedMedia = arrayMove(media, oldIndex, newIndex) as ColorImage[];
          onMediaChange(color, reorderedMedia);
        }
      }
    };

    const items = media.map((_: any, index: number) => `${color}-${index}`);

    return (
      <div className="border p-4 rounded-lg">
        <Typography variant="subtitle2" className="mb-2">
          Media for {color}
        </Typography>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`dropzone-file-${color}`}
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
          >
            <div className="flex flex-col items-center justify-center py-2">
              <p className="text-sm text-gray-500">Click to upload images or videos for {color}</p>
              <p className="text-xs text-gray-500">Supported formats: PNG, JPG, WEBP, MP4, MOV</p>
            </div>
            <input
              id={`dropzone-file-${color}`}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept="image/png,image/jpeg,image/jpg,image/webp,video/mp4,video/quicktime"
              multiple
            />
          </label>

          {media.length > 0 && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={items} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                  {media.map((file: any, index: number) => (
                    <SortableImage
                      key={`${color}-${index}`}
                      id={`${color}-${index}`}
                      file={file}
                      index={index}
                      color={color}
                      onRemove={() => onRemoveMedia(color, index)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>
    );
  }
);

const RenderOptions = memo(
  ({
    label,
    options,
    values,
    fieldName,
    setFieldValue,
    error,
    direction = 'row',
    isCheckbox = false,
  }: any) => (
    <Stack spacing={1}>
      <FormLabel label={label} error={error} />
      {isCheckbox ? (
        <FormGroup sx={{ flexDirection: direction, gap: 2 }}>
          {options.map((option: any) => (
            <FormControlLabel
              key={option.value || option}
              control={
                <Checkbox
                  checked={values[fieldName].includes(option.value || option)}
                  onChange={() => {
                    const checked = values[fieldName].includes(option.value || option)
                      ? values[fieldName].filter(
                        (value: string) => value !== (option.value || option)
                      )
                      : [...values[fieldName], option.value || option];
                    setFieldValue(fieldName, checked);
                  }}
                />
              }
              label={option.label || option}
            />
          ))}
        </FormGroup>
      ) : (
        <RadioGroup sx={{ flexDirection: direction, gap: 2 }}>
          {options.map((option: any) => (
            <FormControlLabel
              key={option.value}
              value={option.value}
              control={
                <Radio
                  checked={values[fieldName] === option.value}
                  onChange={() => setFieldValue(fieldName, option.value)}
                />
              }
              label={option.label}
            />
          ))}
        </RadioGroup>
      )}
    </Stack>
  )
);

const RenderColors = memo(({ values, setFieldValue, errors }: any) => (
  <Stack spacing={1}>
    <Stack direction="row" alignItems="center" spacing={1}>
      <Typography variant="subtitle2">Colors</Typography>
      {errors.colors && (
        <Typography variant="caption" color="error">
          {errors.colors}
        </Typography>
      )}
    </Stack>
    <ColorPicker
      selected={values.colors}
      onSelectColor={(colors) => setFieldValue('colors', colors as string[])}
      colors={COLOR_OPTIONS}
    />
  </Stack>
));

// Add this new component for handling dynamic key-value pairs
const DynamicKeyValuePairs = memo(
  ({
    label,
    values,
    fieldName,
    setFieldValue,
    error,
  }: {
    label: string;
    values: any;
    fieldName: string;
    setFieldValue: (field: string, value: any) => void;
    error?: string;
  }) => {
    const handleAdd = () => {
      setFieldValue(fieldName, [...values[fieldName], { key: '', value: '' }]);
    };

    const handleRemove = (index: number) => {
      const newValues = values[fieldName].filter((_: any, i: number) => i !== index);
      setFieldValue(fieldName, newValues);
    };

    const handleChange = (index: number, field: 'key' | 'value', newValue: string) => {
      const newValues = [...values[fieldName]];
      newValues[index][field] = newValue;
      setFieldValue(fieldName, newValues);
    };

    return (
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <FormLabel label={label} error={error} />
          <Button variant="contained" size="small" onClick={handleAdd}>
            Add New
          </Button>
        </Stack>

        {values[fieldName].map((item: any, index: number) => (
          <Stack
            key={index}
            direction="row"
            justifyContent="space-between"
            spacing={2}
            alignItems="center"
          >
            <FormField
              fullWidth
              placeholder="Key"
              value={item.key}
              onChange={(e: any) => handleChange(index, 'key', e.target.value)}
            />
            <FormField
              fullWidth
              placeholder="Value"
              value={item.value}
              onChange={(e: any) => handleChange(index, 'value', e.target.value)}
            />
            <Button variant="outlined" color="error" onClick={() => handleRemove(index)}>
              Remove
            </Button>
          </Stack>
        ))}
      </Stack>
    );
  }
);

const DynamicSizesWithWeights = memo(
  ({
    values,
    setFieldValue,
    errors,
    subCategories,
  }: {
    values: any;
    setFieldValue: (field: string, value: any) => void;
    errors: any;
    subCategories: any;
  }) => {
    // Determine product type based on selected subcategory
    const getProductTypeFromSubCategory = (subCategoryId: string) => {
      if (!subCategoryId || !subCategories?.data) return null;

      const selectedSubCategory = subCategories.data.find((sub: any) => sub._id === subCategoryId);
      if (!selectedSubCategory) return null;

      const subCategoryName = selectedSubCategory.name.toLowerCase();

      if (subCategoryName.startsWith('bracelet')) return 'bracelet';
      if (subCategoryName.startsWith('necklace')) return 'necklace';
      if (subCategoryName.startsWith('ring')) return 'ring';
      if (subCategoryName.startsWith('bangle')) return 'bangle';
      if (subCategoryName.startsWith('pendant')) return 'pendant';
      if (subCategoryName.startsWith('earring')) return 'earring';
      return null;
    };

    const productType = getProductTypeFromSubCategory(values.subCategory);
    const availableSizes = productType ? SIZE_OPTIONS[productType] : [];

    // Clear sizes when subcategory changes and sizes are incompatible
    useEffect(() => {
      // Skip if subcategories are not loaded yet
      if (!subCategories?.data) return;

      if (productType && values.sizes.length > 0) {
        const availableSizeValues = SIZE_OPTIONS[productType].map((option: any) => option.value);
        const filteredSizes = values.sizes.filter((sizeItem: any) =>
          availableSizeValues.includes(sizeItem.size)
        );

        if (filteredSizes.length !== values.sizes.length) {
          setFieldValue('sizes', filteredSizes);
        }
      } else if (!productType && values.subCategory) {
        // Clear sizes if no matching product type but subcategory is selected
        setFieldValue('sizes', []);
      }
    }, [values.subCategory, productType, subCategories?.data]);

    // Handle size checkbox toggle
    const handleSizeToggle = (sizeOption: any) => {
      const currentSizes = values.sizes;
      const sizeExists = currentSizes.some((s: any) => s.size === sizeOption.value);

      if (sizeExists) {
        // Remove size if already exists
        setFieldValue(
          'sizes',
          currentSizes.filter((s: any) => s.size !== sizeOption.value)
        );
      } else {
        // Add new size with default carat options
        setFieldValue('sizes', [
          ...currentSizes,
          {
            size: sizeOption.value,
            caratOptions: [
              { carat: '10k', netWeight: 0, fixedCost: 0 },
              { carat: '14k', netWeight: 0, fixedCost: 0 },
              { carat: '18k', netWeight: 0, fixedCost: 0 },
            ],
          },
        ]);
      }
    };

    // Update carat option values for a specific size
    const handleCaratOptionChange = (sizeIndex: number, caratIndex: number, field: string, value: any) => {
      const updatedSizes = values.sizes.map((size: any, idx: number) => {
        if (idx !== sizeIndex) return size;

        // Create a new size object with updated caratOptions
        return {
          ...size,
          caratOptions: size.caratOptions.map((carat: any, cIdx: number) => {
            if (cIdx !== caratIndex) return carat;

            // Create a new carat option object with the updated field
            return {
              ...carat,
              [field]: value === '' ? '' : Number(value)
            };
          })
        };
      });

      setFieldValue('sizes', updatedSizes);
    };

    return (
      <Stack spacing={2}>
        {/* Show sizes only if subcategory is selected and product type is determined */}
        {productType && availableSizes.length > 0 ? (
          <>
            {/* Size Selection Checkboxes */}
            <Stack spacing={1}>
              <Typography variant="subtitle2">
                Available Sizes for {snakeCaseToWords(productType)}
              </Typography>
              <FormGroup row>
                {availableSizes.map((sizeOption) => (
                  <FormControlLabel
                    key={sizeOption.value}
                    control={
                      <Checkbox
                        checked={values.sizes.some((s: any) => s.size === sizeOption.value)}
                        onChange={() => handleSizeToggle(sizeOption)}
                      />
                    }
                    label={sizeOption.label}
                  />
                ))}
              </FormGroup>
            </Stack>

            {/* Detailed Size and Carat Options */}
            {values.sizes.length > 0 && (
              <Stack spacing={2}>
                <Typography variant="subtitle2">Size Details</Typography>
                <TableContainer component={Paper} sx={{ mt: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell rowSpan={2} sx={{ fontWeight: 'bold', borderRight: '1px solid rgba(224, 224, 224, 1)' }}>
                          Size
                        </TableCell>
                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', borderRight: '1px solid rgba(224, 224, 224, 1)' }}>
                          10k
                        </TableCell>
                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', borderRight: '1px solid rgba(224, 224, 224, 1)' }}>
                          14k
                        </TableCell>
                        <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold' }}>
                          18k
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontSize: '0.75rem', p: 1 }}>Net Weight (g)</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', p: 1, borderRight: '1px solid rgba(224, 224, 224, 1)' }}>Fixed Cost</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', p: 1 }}>Net Weight (g)</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', p: 1, borderRight: '1px solid rgba(224, 224, 224, 1)' }}>Fixed Cost</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', p: 1 }}>Net Weight (g)</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', p: 1 }}>Fixed Cost</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {values.sizes.map((sizeItem: any, sizeIndex: number) => {
                        const sizeOption = availableSizes.find((opt: any) => opt.value === sizeItem.size);

                        return (
                          <TableRow key={sizeItem.size} hover>
                            <TableCell sx={{ fontWeight: 500, borderRight: '1px solid rgba(224, 224, 224, 1)' }}>
                              {sizeOption?.label || `Size ${sizeItem.size}`}
                            </TableCell>
                            {sizeItem.caratOptions.map((caratOption: any, caratIndex: number) => (
                              <React.Fragment key={caratOption.carat}>
                                <TableCell sx={{ p: 0.5 }}>
                                  <FormField
                                    type="number"
                                    value={caratOption.netWeight}
                                    onChange={(e: any) =>
                                      handleCaratOptionChange(sizeIndex, caratIndex, 'netWeight', e.target.value)
                                    }
                                    error={errors?.sizes?.[sizeIndex]?.caratOptions?.[caratIndex]?.netWeight}
                                    sx={{
                                      '& .MuiInputBase-input': {
                                        padding: '6px 8px',
                                        fontSize: '0.875rem'
                                      },
                                      '& .MuiFormLabel-root': {
                                        display: 'none'
                                      }
                                    }}
                                  />
                                </TableCell>
                                <TableCell sx={{
                                  p: 0.5,
                                  borderRight: caratIndex < sizeItem.caratOptions.length - 1 ? '1px solid rgba(224, 224, 224, 1)' : 'none'
                                }}>
                                  <FormField
                                    type="number"
                                    value={caratOption.fixedCost}
                                    onChange={(e: any) =>
                                      handleCaratOptionChange(sizeIndex, caratIndex, 'fixedCost', e.target.value)
                                    }
                                    error={errors?.sizes?.[sizeIndex]?.caratOptions?.[caratIndex]?.fixedCost}
                                    sx={{
                                      '& .MuiInputBase-input': {
                                        padding: '6px 8px',
                                        fontSize: '0.875rem'
                                      },
                                      '& .MuiFormLabel-root': {
                                        display: 'none'
                                      }
                                    }}
                                  />
                                </TableCell>
                              </React.Fragment>
                            ))}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Stack>
            )}
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {values.subCategory
              ? "No sizes available for the selected subcategory"
              : "Please select a subcategory to view available sizes"
            }
          </Typography>
        )}
      </Stack>
    );
  }
);

function AddProduct({ onClose, selectedItem, refetch }: Props) {
  const { data: subCategories } = useGetAllSubCategoriesQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const [createProduct] = useCreateProductMutation();
  const [editProduct] = useEditProductMutation();
  const [colorImagesMap, setColorImagesMap] = useState<Record<string, ColorImage[]>>({});
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });
  const handleSnackbarClose = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const validate = (values: ProductFormValues) => {
    const errors: any = {};
    if (!values.name) errors.name = 'Name is required';
    if (!values.description) errors.description = 'Description is required';
    if (!values.category) errors.category = 'Category is required';
    if (!values.subCategory || values.subCategory === '')
      errors.subCategory = 'Sub Category is required';
    if (!values.colors?.length) errors.colors = 'Color is required';

    // Validate sizes and carat options
    values.sizes.forEach((sizeItem, sizeIndex) => {
      if (!sizeItem.caratOptions || sizeItem.caratOptions.length === 0) {
        errors.sizes = errors.sizes || {};
        errors.sizes[sizeIndex] = 'Carat options are required for each size';
      } else {
        sizeItem.caratOptions.forEach((caratOption, caratIndex) => {
          if (caratOption.netWeight < 0) {
            errors.sizes = errors.sizes || {};
            errors.sizes[sizeIndex] = errors.sizes[sizeIndex] || {};
            errors.sizes[sizeIndex].caratOptions = errors.sizes[sizeIndex].caratOptions || {};
            errors.sizes[sizeIndex].caratOptions[caratIndex] = {
              ...(errors.sizes[sizeIndex].caratOptions[caratIndex] || {}),
              netWeight: 'Net weight cannot be negative',
            };
          }
          if (caratOption.fixedCost < 0) {
            errors.sizes = errors.sizes || {};
            errors.sizes[sizeIndex] = errors.sizes[sizeIndex] || {};
            errors.sizes[sizeIndex].caratOptions = errors.sizes[sizeIndex].caratOptions || {};
            errors.sizes[sizeIndex].caratOptions[caratIndex] = {
              ...(errors.sizes[sizeIndex].caratOptions[caratIndex] || {}),
              fixedCost: 'Fixed cost cannot be negative',
            };
          }
        });
      }
    });

    // Ensure at least one size is selected only if a subcategory is selected
    if (values.subCategory && values.sizes.length === 0) {
      errors.sizes = 'Please select at least one size';
    }

    return errors;
  };

  const formik = useFormik<ProductFormValues>({
    initialValues: {
      name: '',
      description: '',
      category: CATEGORY_OPTIONS[0].value,
      subCategory: '',
      colors: [COLOR_OPTIONS[0].value],
      sizes: [],
      sku: '',
      tags: '',
      stock: 0,
      status: STATUS_OPTIONS[0].value,
      isBestSeller: BEST_SELLER_OPTIONS[1].value,
      isFeatured: false,
      new_arrival: NEW_ARRIVAL_OPTIONS[1].value,
      materials: [],
      detailedDescriptions: [],
      colorImages: [],
    },
    validate,
    onSubmit: async (values) => {
      try {
        // Transform colorImagesMap to the format expected by the API

        const colorMedia = Object.entries(colorImagesMap).map(([color, images]) => ({
          color,
          images: images.map((m) => ({
            key: m.key ?? '',
            url: m.url,
            type: m.type,
          })),
        }));

        const productData = {
          ...values,
          colorImages: colorMedia,
        };

        const response = selectedItem?._id
          ? await editProduct({ id: selectedItem._id, data: productData }).unwrap()
          : await createProduct(productData).unwrap();

        setSnackbar({ open: true, message: response?.message, severity: 'success' });
        formik.resetForm();
        refetch?.();
        setColorImagesMap({});
        onClose();
      } catch (err) {
        setSnackbar({ open: true, message: getErrorMessage(err), severity: 'error' });
      }
    },
  });

  useEffect(() => {
    if (selectedItem) {
      const initialColorImages: Record<string, ColorImage[]> = {};
      selectedItem.colorImages?.forEach((colorSet: ColorImageSet) => {
        initialColorImages[colorSet.color] = colorSet.images;
      });
      setColorImagesMap(initialColorImages);
      // Handle subCategory - extract ID if it's a populated object
      const subCategoryValue = typeof selectedItem.subCategory === 'object' && selectedItem.subCategory !== null
        ? selectedItem.subCategory._id
        : selectedItem.subCategory;

      // Ensure sizes have proper structure with caratOptions
      const formattedSizes = selectedItem.sizes?.map((size: any) => {
        // Ensure each size has caratOptions array
        if (!size.caratOptions || size.caratOptions.length === 0) {
          return {
            ...size,
            caratOptions: [
              { carat: '10k', netWeight: 0, fixedCost: 0 },
              { carat: '14k', netWeight: 0, fixedCost: 0 },
              { carat: '18k', netWeight: 0, fixedCost: 0 },
            ],
          };
        }
        return size;
      }) || [];

      formik.setValues({
        ...selectedItem,
        subCategory: subCategoryValue,
        colorImages: selectedItem.colorImages || [],
        sizes: formattedSizes,
      });
    }
  }, [selectedItem]);

  const handleColorImagesChange = (color: string, images: ColorImage[]) => {
    setColorImagesMap((prev) => ({
      ...prev,
      [color]: images,
    }));
  };

  const handleRemoveColorImage = (color: string, index: number) => {
    setColorImagesMap((prev) => ({
      ...prev,
      [color]: prev[color].filter((_, i) => i !== index),
    }));
  };

  return (
    <>
      <CustomSnackbar
        open={snackbar.open}
        onClose={handleSnackbarClose}
        message={snackbar.message}
        severity={snackbar.severity}
      />
      <Card sx={{ p: 3 }}>
        <Typography variant="h4" mb={4}>
          {selectedItem?._id ? 'Edit Product' : 'Add Product'}
        </Typography>

        <form key={selectedItem?._id || 'new'} onSubmit={formik.handleSubmit}>
          <div className="w-full max-w-11/12 flex flex-col gap-4">
            {/* Keep existing form fields */}

            <div className="w-full max-w-11/12 flex flex-col gap-2">
              <FormField
                label="Product Name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                placeholder="Name"
                error={!!formik.errors.name}
                helperText={formik.errors.name}
              />

              <FormField
                label="Description"
                name="description"
                value={formik.values.description}
                onChange={formik.handleChange}
                placeholder="Description"
                error={!!formik.errors.description}
                helperText={formik.errors.description}
              />

              <RenderOptions
                label="Category"
                options={CATEGORY_OPTIONS}
                values={formik.values}
                fieldName="category"
                setFieldValue={formik.setFieldValue}
                error={formik.errors.category}
              />

              <div className="flex flex-col gap-2">
                <Typography variant="subtitle2">Sub Category</Typography>
                <FormControl sx={{ minWidth: 120 }} error={!!formik.errors.subCategory}>
                  <Select
                    name="subCategory"
                    displayEmpty
                    value={formik.values.subCategory}
                    onChange={formik.handleChange}
                    sx={{
                      '& .MuiSelect-select': {
                        padding: '12px',
                      },
                    }}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {subCategories?.data?.map((subCategory: any) => (
                      <MenuItem key={subCategory._id} value={subCategory._id}>
                        {snakeCaseToWords(subCategory.name)}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{formik.errors.subCategory}</FormHelperText>
                </FormControl>
              </div>

              <DynamicSizesWithWeights
                key={`${formik.values.subCategory}-${selectedItem?._id || 'new'}`}
                values={formik.values}
                setFieldValue={formik.setFieldValue}
                errors={formik.errors}
                subCategories={subCategories}
              />

              <RenderColors
                values={formik.values}
                setFieldValue={formik.setFieldValue}
                errors={formik.errors}
              />

              <div className="mt-4">
                <FormLabel
                  label="Color Images"
                // error={formik.errors.colorImages as string}
                />
                <div className="grid gap-4">
                  {formik.values.colors.map((color) => (
                    <ColorMediaUploader
                      key={color}
                      color={color}
                      media={colorImagesMap[color] || []}
                      onMediaChange={handleColorImagesChange}
                      onRemoveMedia={handleRemoveColorImage}
                    />
                  ))}
                </div>
              </div>

              <FormField
                label="SKU"
                name="sku"
                value={formik.values.sku}
                onChange={formik.handleChange}
                placeholder="SKU"
              />

              <FormField
                label="Tag"
                name="tags"
                value={formik.values.tags}
                onChange={formik.handleChange}
                placeholder="Tag name"
              />

              <FormField
                label="Stock (qty)"
                name="stock"
                type="number"
                value={formik.values.stock}
                onChange={formik.handleChange}
                placeholder="Stock"
                error={!!formik.errors.stock}
                helperText={formik.errors.stock}
              />

              <RenderOptions
                label="Best Seller"
                options={BEST_SELLER_OPTIONS}
                values={formik.values}
                fieldName="isBestSeller"
                setFieldValue={formik.setFieldValue}
              />
              <RenderOptions
                label="Feature Product"
                options={BEST_SELLER_OPTIONS}
                values={formik.values}
                fieldName="isFeatured"
                setFieldValue={formik.setFieldValue}
              />

              <RenderOptions
                label="New Arrival"
                options={NEW_ARRIVAL_OPTIONS}
                values={formik.values}
                fieldName="new_arrival"
                setFieldValue={formik.setFieldValue}
              />

              <RenderOptions
                label="Product Visibility Status"
                options={STATUS_OPTIONS}
                values={formik.values}
                fieldName="status"
                setFieldValue={formik.setFieldValue}
                error={formik.errors.status}
              />

              <DynamicKeyValuePairs
                label="Materials"
                values={formik.values}
                fieldName="materials"
                setFieldValue={formik.setFieldValue}
                error={formik.errors.materials as string}
              />

              <DynamicKeyValuePairs
                label="Detailed Descriptions"
                values={formik.values}
                fieldName="detailedDescriptions"
                setFieldValue={formik.setFieldValue}
                error={formik.errors.detailedDescriptions as string}
              />
            </div>

            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button variant="outlined" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="contained"
                type="submit"
                disabled={!formik.isValid || formik.isSubmitting}
              >
                {selectedItem?._id ? 'Update' : 'Create'}
              </Button>
            </Stack>
          </div>
        </form>
      </Card>
    </>
  );
}

export default AddProduct;
