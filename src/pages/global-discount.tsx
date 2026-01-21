import { Helmet } from 'react-helmet-async';

import { GlobalDiscountView } from 'src/sections/globalDiscount/view';

// ----------------------------------------------------------------------

export default function GlobalDiscountPage() {
  return (
    <>
      <Helmet>
        <title> Global Discount | Miki Jewel Admin </title>
      </Helmet>

      <GlobalDiscountView />
    </>
  );
}
