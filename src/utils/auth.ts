import Cookies from 'js-cookie';

export const IsLoggedIn = (): boolean => {
  const token = Cookies.get('admin_token');
  return !!token;
};
