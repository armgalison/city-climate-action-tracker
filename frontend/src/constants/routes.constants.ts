export const ROUTES = {
  home: '/',
  city: '/cities/:slug',
  login: '/login',
  adminCities: '/admin/cities',
  // Not below /admin/cities, where it would hide a city whose slug is "new".
  adminNewCity: '/admin/new-city',
  adminEditCity: '/admin/cities/:slug/edit',
  adminCity: '/admin/cities/:slug',
} as const;
