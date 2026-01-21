import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { EditProductView } from 'src/sections/product/view';

export default function EditProductPage() {
  return (
    <>
      <Helmet>
        <title>{`Edit Product - ${CONFIG.appName}`}</title>
      </Helmet>
      <EditProductView />
    </>
  );
}
