// Load only the selected application, including its own stylesheet.
const isAdmin = /^\/admin(?:\/|$)/.test(window.location.pathname);
if (isAdmin) {
  document.title = 'TNSF Coimbatore | Admin Dashboard';
  import('./admin/main.jsx');
} else {
  import('./public/main.jsx');
}
