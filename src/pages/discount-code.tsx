import { Helmet } from 'react-helmet-async';

import { DiscountCodeView } from 'src/sections/discountCode/view';

// ----------------------------------------------------------------------

export default function DiscountCodePage() {
  return (
    <>
      <Helmet>
        <title> Discount Codes | Miki Jewel Admin </title>
      </Helmet>

      <DiscountCodeView />
    </>
  );
}
