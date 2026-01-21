import {
  FaHome,
  FaUser,
  FaFolder,
  FaCartPlus,
  FaBloggerB,
  FaPercent,
  FaShieldAlt,
  FaShoppingBag,
  FaExchangeAlt,
  FaTicketAlt,
  FaTachometerAlt,
  FaEnvelopeOpenText,
  FaStar,
} from 'react-icons/fa';

export const navData = [
  {
    title: 'Dashboard',
    path: '/',
    icon: <FaTachometerAlt size={18} />,
  },
  {
    title: 'Sub Category',
    path: '/sub-category',
    icon: <FaFolder size={18} />,
  },
  {
    title: 'Discount Codes',
    path: '/discount-codes',
    icon: <FaTicketAlt size={18} />,
  },
  {
    title: 'Global Discount',
    path: '/global-discount',
    icon: <FaPercent size={18} />,
  },
  {
    title: 'Order',
    path: '/order',
    icon: <FaShoppingBag size={18} />,
  },
  {
    title: 'Return Order',
    path: '/return-order',
    icon: <FaExchangeAlt size={18} />,
  },
  {
    title: 'Product List',
    path: '/products',
    icon: <FaCartPlus size={18} />,
  },
  {
    title: 'Reviews',
    path: '/reviews',
    icon: <FaStar size={18} />,
  },
  {
    title: 'Home Banner',
    path: '/home-banner',
    icon: <FaHome size={18} />,
  },
  {
    title: 'Featured Products',
    path: '/featured-products',
    icon: <FaShieldAlt size={18} />,
  },
  {
    title: 'Best Sellers',
    path: '/best-sellers',
    icon: <FaBloggerB size={18} />,
  },
  {
    title: 'User',
    path: '/user',
    icon: <FaUser size={18} />,
  },
  {
    title: 'Inquiry',
    path: '/inquiry',
    icon: <FaEnvelopeOpenText size={18} />,
  },
];
