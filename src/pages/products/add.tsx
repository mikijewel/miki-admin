import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { AddProductView } from 'src/sections/product/view';

export default function AddProductPage() {
  return (
    <>
      <Helmet>
        <title>{`Add Product - ${CONFIG.appName}`}</title>
      </Helmet>
      <AddProductView />
    </>
  );
}
