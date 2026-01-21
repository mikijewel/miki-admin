import { Helmet } from 'react-helmet-async';

import { InquiryView } from 'src/sections/inquiry';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Inquiry | Miki Jewel Admin</title>
      </Helmet>

      <InquiryView />
    </>
  );
}
