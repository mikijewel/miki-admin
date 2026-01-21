import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { ReturnOrderView } from 'src/sections/order/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Return orders - ${CONFIG.appName}`}</title>
      </Helmet>

      <ReturnOrderView />
    </>
  );
}
