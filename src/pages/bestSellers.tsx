import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { BestSellerView } from 'src/sections/bestSeller/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Best Sellers - ${CONFIG.appName}`}</title>
      </Helmet>
      <BestSellerView />
    </>
  );
}
