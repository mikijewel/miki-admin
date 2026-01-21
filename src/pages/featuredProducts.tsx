import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { FeaturedProductsView } from 'src/sections/featureProduct/view';

export default function FeaturedProductsPage() {
  return (
    <>
      <Helmet>
        <title> {`Featured Products - ${CONFIG.appName}`}</title>
      </Helmet>

      <FeaturedProductsView />
    </>
  );
}
