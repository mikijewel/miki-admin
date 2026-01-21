import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { HomeBannerView } from 'src/sections/homeBanner/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Home Banner - ${CONFIG.appName}`}</title>
      </Helmet>

      <HomeBannerView />
    </>
  );
}
