import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { SubCategoryView } from 'src/sections/subCategory/view';


export default function Page() {
  return (
    <>
      <Helmet>
        <title> {`Sub Category - ${CONFIG.appName}`}</title>
      </Helmet>
      <SubCategoryView />
    </>
  );
}
