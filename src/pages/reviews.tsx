import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { ReviewView } from 'src/sections/review/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Reviews - ${CONFIG.appName}`}</title>
      </Helmet>

      <ReviewView />
    </>
  );
}
