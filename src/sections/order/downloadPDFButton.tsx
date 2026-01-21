import type { Order } from 'src/types/order';

import React from 'react';
import { Font, Page, Text, View, Document, StyleSheet, PDFDownloadLink, Image } from '@react-pdf/renderer';

import { convertAmountToDisplay, formatAddress, formatCurrencyAmount } from 'src/utils/function';


const BaseUrl = "data:image/jpeg;base64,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"


// Register Font
Font.register({
  family: 'Roboto',
  src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf',
});
// Define styles for PDF
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
    fontFamily: 'Roboto',
  },
  header: {
    marginBottom: 20,
    borderBottom: 1,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 30,
    marginRight: 15,
    marginLeft: 15,
  },
  companyInfo: {
    flexDirection: 'column',
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#05424A',
    letterSpacing: 2,
    marginBottom: 2,
  },
  companyTagline: {
    fontSize: 10,
    color: '#666',
    fontStyle: 'italic',
  },
  footer: {
    marginTop: 30,
    paddingTop: 15,
    borderTop: 1,
    borderColor: '#ddd',
    textAlign: 'center',
  },
  footerText: {
    fontSize: 10,
    color: '#666',
    marginBottom: 3,
  },
  title: {
    fontSize: 20,
    marginBottom: 10,
  },
  section: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    width: 120,
    fontWeight: 'bold',
  },
  value: {
    flex: 1,
  },
  productHeader: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    padding: 5,
    marginBottom: 10,
  },
  productRow: {
    flexDirection: 'row',
    borderBottom: 1,
    paddingVertical: 5,
  },
  col1: { width: '40%' },
  col2: { width: '20%' },
  col3: { width: '20%' },
  col4: { width: '20%' },
  totals: {
    marginTop: 20,
    borderTop: 1,
    paddingTop: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 5,
  },
  totalLabel: {
    width: 100,
    textAlign: 'right',
    marginRight: 10,
  },
  totalValue: {
    width: 100,
    textAlign: 'right',
  },
  orderInfo: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
  },
  orderStatus: {
    backgroundColor: '#e6f7e6',
    padding: 5,
    borderRadius: 3,
    marginLeft: 5,
    color: '#2e7d32',
  },
});
// PDF Document component
const OrderPDF: React.FC<{ order: Order }> = ({ order }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.companyInfo}>
            <Image style={styles.logo} src={BaseUrl} />
          </View>
        </View>
        <View>
          <Text style={styles.title}>Order Invoice</Text>
        </View>
      </View>

      <View style={styles.orderInfo}>
        <View style={styles.row}>
          <Text style={styles.label}>Order ID:</Text>
          <Text style={styles.value}>{order.orderId}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Date:</Text>
          <Text style={styles.value}>{new Date(order.createdAt).toLocaleDateString()}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Status:</Text>
          <Text>{order.status.toUpperCase()}</Text>
        </View>
        {order.shipmentId && (
          <View style={styles.row}>
            <Text style={styles.label}>Shipment ID:</Text>
            <Text style={styles.value}>{order.shipmentId}</Text>
          </View>
        )}
      </View>

      {/* Customer Details */}
      <View style={styles.section}>
        <Text style={{ fontSize: 16, marginBottom: 10 }}>Customer Details</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>
            {order.userId.firstName} {order.userId.lastName}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{order.userId.email}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Phone:</Text>
          <Text style={styles.value}>{order.shippingAddress.mobile}</Text>
        </View>
      </View>

      {/* Addresses */}
      <View style={styles.section}>
        <Text style={{ fontSize: 16, marginBottom: 10 }}>Shipping Address</Text>
        <Text>{formatAddress(order.shippingAddress)}</Text>
      </View>

      {/* Products */}
      <View style={styles.section}>
        <Text style={{ fontSize: 16, marginBottom: 10 }}>Products</Text>
        <View style={styles.productHeader}>
          <Text style={styles.col1}>Product</Text>
          <Text style={styles.col2}>Quantity</Text>
          <Text style={styles.col3}>Unit Price</Text>
          <Text style={styles.col4}>Total</Text>
        </View>
        {order.cart.map((product) => (
          <View key={product.id} style={styles.productRow}>
            <Text style={styles.col1}>{product.name}</Text>
            <Text style={styles.col2}>{product.quantity}</Text>
            <Text style={styles.col3}>{formatCurrencyAmount(order.currency, product.price)}</Text>
            <Text style={styles.col4}>
              {formatCurrencyAmount(order.currency, product.totalPrice)}
            </Text>
          </View>
        ))}
      </View>

      {/* Totals */}
      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal:</Text>
          <Text style={styles.totalValue}>
            {formatCurrencyAmount(order.currency, convertAmountToDisplay(order.amount))}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tax:</Text>
          <Text style={styles.totalValue}>
            {formatCurrencyAmount(order.currency, order.tax || 0)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Shipping:</Text>
          <Text style={styles.totalValue}>
            {formatCurrencyAmount(order.currency, order.shippingCharge || 0)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalValue}>
            {formatCurrencyAmount(order.currency, convertAmountToDisplay(order.amount))}
          </Text>
        </View>
      </View>

      {/* Payment Info */}
      <View style={styles.section}>
        <Text style={{ fontSize: 16, marginBottom: 10 }}>Payment Information</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Payment Method:</Text>
          <Text style={styles.value}>{order.paymentInfo.method}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Payment Status:</Text>
          <Text style={styles.value}>{order.paymentInfo.status}</Text>
        </View>
        {order.paymentInfo.razorpayPaymentId && (
          <View style={styles.row}>
            <Text style={styles.label}>Payment ID:</Text>
            <Text style={styles.value}>{order.paymentInfo.razorpayPaymentId}</Text>
          </View>
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Thank you for choosing Miki Jewel!</Text>
        <Text style={styles.footerText}>For any queries, please contact us at: info@mikijewel.com</Text>
      </View>
    </Page>
  </Document>
);

// Download Button Component
interface DownloadPDFButtonProps {
  order: Order;
}

const DownloadPDFButton: React.FC<DownloadPDFButtonProps> = ({ order }) => (
  <PDFDownloadLink
    document={<OrderPDF order={order} />}
    fileName={`${order.orderId}.pdf`}
    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 inline-flex items-center mx-2"
  >
    <>
      <svg
        className="w-5 h-5 mr-2"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
        />
      </svg>
      Download Invoice
    </>
  </PDFDownloadLink>
);

export default DownloadPDFButton;
