import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { OrderDetailsView } from 'src/sections/order/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Order Details - ${CONFIG.appName}`}</title>
      </Helmet>

      <OrderDetailsView />
    </>
  );
}
