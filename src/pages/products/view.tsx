import type { ColorImage, ColorImageSet } from 'src/sections/product/add';

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import {
  Box,
  Card,
  Grid,
  Chip,
  Stack,
  Button,
  Divider,
  Typography,
  IconButton,
} from '@mui/material';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetProductQuery } from 'src/redux/products/productsApi';

import { Iconify } from 'src/components/iconify';
import { ColorPreview } from 'src/components/color-utils';

// Helper function to safely render values
const safeRender = (value: any): React.ReactNode => {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'object') {
    // If it's an object, try to extract meaningful data or stringify
    if (value.name) return value.name;
    if (value.title) return value.title;
    if (value.toString) return value.toString();
    return JSON.stringify(value);
  }
  return value;
};

// Helper function specifically for labels (must return string)
const safeRenderString = (value: any): string => {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return value.toString();
  if (typeof value === 'object') {
    // If it's an object, try to extract meaningful data or stringify
    if (value.name && typeof value.name === 'string') return value.name;
    if (value.title && typeof value.title === 'string') return value.title;
    return JSON.stringify(value);
  }
  return String(value);
};

const DetailRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Stack direction="row" sx={{ py: 2 }}>
    <Typography variant="subtitle2" sx={{ width: 200, flexShrink: 0, color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography variant="body2">{value}</Typography>
  </Stack>
);

const DetailCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card sx={{ p: 3, mb: 3 }}>
    <Typography variant="h6" sx={{ mb: 2 }}>
      {title}
    </Typography>
    {children}
  </Card>
);

export default function ProductView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data, isLoading, error } = useGetProductQuery(id,{
    refetchOnMountOrArgChange: true,
  });
  const product = data?.data || {};

  const handleBack = () => {
    navigate('/products');
  };

  const handleEdit = () => {
    navigate(`/products/edit/${id}`);
  };

  if (isLoading) {
    return (
      <DashboardContent>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <Typography>Loading...</Typography>
        </Box>
      </DashboardContent>
    );
  }

  if (error || !product) {
    return (
      <DashboardContent>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <Typography color="error">Error loading product details</Typography>
        </Box>
      </DashboardContent>
    );
  }

  const renderPreview = (file: ColorImage, index: number) => {
    if (file.type === 'video') {
      return (
        <video src={file.url} className="w-full h-32 object-contain" controls>
          <track kind="captions" src="path_to_captions.vtt" srcLang="en" default />
        </video>
      );
    }
    return <img src={file.url} alt={`${index + 1}`} className="w-full h-32 object-contain" />;
  };

  return (
    <DashboardContent>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <IconButton onClick={handleBack}>
            <Iconify icon="eva:arrow-ios-back-fill" />
          </IconButton>
          <Typography variant="h4">Product Details</Typography>
        </Stack>

        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="eva:edit-2-fill" />}
          onClick={handleEdit}
        >
          Edit Product
        </Button>
      </Stack>

      {/* Product Images */}
      <DetailCard title="Product Images">
        <Box sx={{ mt: 1 }}>
          {product.colorImages && Array.isArray(product.colorImages) ? (
            product.colorImages.map((colorGroup: ColorImageSet, colorIndex: number) => (
              <Box
                key={colorIndex}
                sx={{
                  mb: 4,
                  '&:not(:last-child)': {
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    pb: 3,
                  },
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    mb: 2,
                    textTransform: 'capitalize',
                    color: 'text.primary',
                    fontWeight: 'bold',
                  }}
                >
                  {safeRender(colorGroup.color)}
                </Typography>

                <Grid container spacing={2}>
                  {colorGroup.images && Array.isArray(colorGroup.images) ? (
                    colorGroup.images.map((image: ColorImage, imageIndex: number) => (
                      <Grid item xs={12} sm={4} md={3} key={imageIndex}>
                        {renderPreview(image, imageIndex)}
                      </Grid>
                    ))
                  ) : (
                    <Grid item xs={12}>
                      <Typography variant="body2">No images available</Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>
            ))
          ) : (
            <Typography variant="body2">No images available</Typography>
          )}
        </Box>
      </DetailCard>

      <Grid container spacing={3}>
        {/* Basic Information */}
        <Grid item xs={12} md={6}>
          <DetailCard title="Basic Information">
            <DetailRow label="Product ID" value={safeRender(product.productId)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow label="Name" value={safeRender(product.name)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow label="Category" value={safeRender(product.category)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow label="Sub Category" value={safeRender(product.subCategory?.name || product.subCategory)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow label="SKU" value={safeRender(product.sku)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow 
              label="Carat Costs" 
              value={
                product.caratCosts && product.caratCosts.length > 0 ? (
                  <Stack spacing={0.5}>
                    {product.caratCosts.map((caratCost: any) => (
                      <Typography key={caratCost.carat} variant="body2">
                        {caratCost.carat}: ${caratCost.cost}
                      </Typography>
                    ))}
                  </Stack>
                ) : (
                  'No carat costs defined'
                )
              } 
            />
            <Divider sx={{ my: 1 }} />
            <DetailRow
              label="Status"
              value={
                <Chip
                  label={product.status === 1 ? 'Active' : 'Inactive'}
                  color={product.status === 1 ? 'success' : 'error'}
                  size="small"
                />
              }
            />
          </DetailCard>
        </Grid>

        {/* Inventory Information */}
        <Grid item xs={12} md={6}>
          <DetailCard title="Inventory Information">
            <DetailRow label="Stock" value={safeRender(product.stock)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow label="Sold" value={safeRender(product.sold)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow
              label="Availability"
              value={
                <Chip
                  label={product.sold_out ? 'Sold Out' : 'In Stock'}
                  color={product.sold_out ? 'error' : 'success'}
                  size="small"
                />
              }
            />
            <Divider sx={{ my: 1 }} />
            <DetailRow label="Colors" value={<ColorPreview colors={product.colors} />} />
            <Divider sx={{ my: 1 }} />
            <DetailRow
              label="Sizes & Weights"
              value={
                <Stack spacing={1}>
                  {product.sizes?.map((size: any) => (
                    <Box key={size?.size || Math.random()}>
                      <Typography variant="body2">
                        Size: {safeRender(size?.size)} | Net Weight: {safeRender(size?.netWeight)}g | Gross Weight:{' '}
                        {safeRender(size?.grossWeight)}g
                      </Typography>
                    </Box>
                  )) || <Typography variant="body2">-</Typography>}
                </Stack>
              }
            />
          </DetailCard>
        </Grid>

        {/* Additional Information */}
        <Grid item xs={12}>
          <DetailCard title="Additional Information">
            <DetailRow label="Description" value={safeRender(product.description)} />
            <Divider sx={{ my: 1 }} />
            <DetailRow
              label="Tags"
              value={
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {product.tags && typeof product.tags === 'string'
                    ? product.tags
                        .split(',')
                        .map((tag: string) => <Chip key={tag} label={tag.trim()} size="small" />)
                    : <Typography variant="body2">-</Typography>}
                </Box>
              }
            />
            <Divider sx={{ my: 1 }} />
            <DetailRow
              label="Features"
              value={
                <Stack direction="row" spacing={1}>
                  {product.isBestSeller && (
                    <Chip label="Best Seller" color="primary" size="small" />
                  )}
                  {product.isFeatured && <Chip label="Featured" color="secondary" size="small" />}
                  {product.new_arrival && <Chip label="New Arrival" color="info" size="small" />}
                </Stack>
              }
            />
          </DetailCard>
        </Grid>

        {/* Materials */}
        {product.materials && Array.isArray(product.materials) && product.materials.length > 0 && (
          <Grid item xs={12} md={6}>
            <DetailCard title="Materials">
              {product.materials.map((material: any, index: number) => (
                <React.Fragment key={material?.key || index}>
                  <DetailRow 
                    label={safeRenderString(material?.key) || `Material ${index + 1}`} 
                    value={safeRender(material?.value)} 
                  />
                  <Divider sx={{ my: 1 }} />
                </React.Fragment>
              ))}
            </DetailCard>
          </Grid>
        )}

        {/* Detailed Descriptions */}
        {product.detailedDescriptions && Array.isArray(product.detailedDescriptions) && product.detailedDescriptions.length > 0 && (
          <Grid item xs={12} md={6}>
            <DetailCard title="Detailed Descriptions">
              {product.detailedDescriptions.map((desc: any, index: number) => (
                <React.Fragment key={desc?.key || index}>
                  <DetailRow 
                    label={safeRenderString(desc?.key) || `Description ${index + 1}`} 
                    value={safeRender(desc?.value)} 
                  />
                  <Divider sx={{ my: 1 }} />
                </React.Fragment>
              ))}
            </DetailCard>
          </Grid>
        )}
      </Grid>
    </DashboardContent>
  );
}
