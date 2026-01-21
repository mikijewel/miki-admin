import type { Product } from 'src/types/order';

import React, { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { formatAmount } from 'src/utils/function';

import ReviewModal from 'src/components/review-modal';

interface ProductDetailsProps {
  products: Product[];
  subtotal: number;
  tax: number;
  shippingCharge: number;
  total: number;
  currency: string;
  orderStatus?: string;
  orderId?: string;
  userId?: string;
  refetchOrder?: () => void;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({
  products,
  subtotal,
  tax,
  shippingCharge,
  total,
  currency,
  orderStatus,
  orderId,
  userId,
  refetchOrder
}) => {
  const [reviewModal, setReviewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleReviewClick = (product: Product) => {
    setSelectedProduct(product);
    setReviewModal(true);
  };

  return (
    <>
      <Card className="bg-white rounded-lg shadow-lg p-6">
        <Typography variant="h6" className="mb-6">
          Product Details
        </Typography>
        <Box className="space-y-6">
          {products.map((product) => (
            <Box
              key={product.id}
              className="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-4 pb-6 border-b"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-24 h-24 object-cover rounded-lg"
              />
              <Box className="flex-1">
                <Typography variant="subtitle1">{product.name}</Typography>
                <Box className="mt-2 text-sm text-gray-600 space-y-1">
                  <Typography>Product ID: {product.productId}</Typography>
                  <Typography>Quantity: {product.quantity}</Typography>
                  {product.color && (
                    <Typography className="flex items-center">
                      Color:
                      <Chip
                        label={product.color}
                        size="small"
                        style={{
                          marginLeft: '8px',
                          backgroundColor: product.color === 'gold' ? '#FFD700' : product.color,
                          color: product.color === 'gold' ? '#000' : '#fff',
                        }}
                      />
                    </Typography>
                  )}
                  {product.size && (
                    <Typography>
                      Size: {product.size.size} (Net: {product.size.netWeight}g, Gross:{' '}
                      {product.size.grossWeight}g)
                    </Typography>
                  )}
                </Box>
                
                {/* Review Button - Show only for delivered orders */}
                {orderId && userId && (
                  <Box mt={2}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleReviewClick(product)}
                    >
                      Write Review
                    </Button>
                  </Box>
                )}
              </Box>
              <Box className="text-right">
                <Typography variant="body2" color="textSecondary">
                  Unit Price
                </Typography>
                <Typography variant="body1">{formatAmount(currency, product.price)}</Typography>
                <Typography variant="subtitle1" className="font-semibold mt-2">
                  {formatAmount(currency, product.totalPrice)}
                </Typography>
              </Box>
            </Box>
          ))}
          <Box className="space-y-3 pt-4">
            <Box className="flex justify-between text-sm">
              <Typography>Subtotal</Typography>
              <Typography>{formatAmount(currency, subtotal)}</Typography>
            </Box>
            <Box className="flex justify-between text-sm">
              <Typography>Tax</Typography>
              <Typography>{formatAmount(currency, tax)}</Typography>
            </Box>
            <Box className="flex justify-between text-sm">
              <Typography>Shipping</Typography>
              <Typography>{formatAmount(currency, shippingCharge)}</Typography>
            </Box>
            <Box className="flex justify-between font-semibold text-lg pt-4 border-t">
              <Typography>Total</Typography>
              <Typography>{formatAmount(currency, total)}</Typography>
            </Box>
          </Box>
        </Box>
      </Card>

      {/* Review Modal */}
      {selectedProduct && (
        <ReviewModal
          open={reviewModal}
          onClose={() => {
            setReviewModal(false);
            setSelectedProduct(null);
          }}
          product={{
            id: selectedProduct.id,
            name: selectedProduct.name,
            productId: selectedProduct.productId,
            image: selectedProduct.image,
          }}
          orderId={orderId!}
          userId={userId!}
          onReviewSubmitted={() => refetchOrder && refetchOrder()}
        />
      )}
    </>
  );
};
export default ProductDetails;
