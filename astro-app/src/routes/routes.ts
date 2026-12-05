export interface Route {
  path: string;
  label: string;
  icon?: string;
}

export const routes: Route[] = [
  {
    path: '/',
    label: 'Home',
  },
  {
    path: '/artisti',
    label: 'Artisti',
  },
  // {
  //   path: 'https://animanoireshop.com/',
  //   label: 'Shop',
  // },
  {
    path: '/gallery',
    label: 'Gallery',
  },
  {
    path: '/contatti',
    label: 'Contatti',
  },
];

export default routes;
