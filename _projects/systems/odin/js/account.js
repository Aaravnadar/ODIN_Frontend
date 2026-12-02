// The header's account part: who is signed in. It asks the backend for the signed-in account
// (GET /api/id, with the login cookie) and shows one of two parts the layout holds:
//   [data-account="signed-out"]  the login link, shown until the backend says otherwise
//   [data-account="signed-in"]   the account's name, which opens its own small menu
// The name goes into [data-account-name] as text. [data-account-admin], the menu's link to the
// admin page, shows only when the backend says the account is an Admin.
//
// The login link names the page it was clicked on (returnTo), so logging in always comes back to
// that page, where the header then shows the name. [data-account-logout] signs out here, with no
// page of its own in between, and the page shows again signed out.

export async function showAccount({ root, client, location }) {
  for (const link of root.querySelectorAll('[data-account-login]')) addReturn(link, location);
  for (const button of root.querySelectorAll('[data-account-logout]')) {
    button.addEventListener('click', async () => {
      button.disabled = true;
      await client.remove('/api/authenticate');
      location.reload();
    });
  }

  const { status, body } = await client.get('/api/id');
  const account = status === 200 && body && typeof body === 'object' && (body.name || body.uid) ? body : null;
  for (const part of root.querySelectorAll('[data-account]')) {
    part.hidden = part.getAttribute('data-account') !== (account ? 'signed-in' : 'signed-out');
  }
  if (account) {
    for (const name of root.querySelectorAll('[data-account-name]')) name.textContent = account.name || account.uid;
  }
  // The link to the admin page shows for an Admin only. It is a way to the page, not its guard:
  // the backend answers the page's data to an Admin and to no one else.
  for (const link of root.querySelectorAll('[data-account-admin]')) link.hidden = account?.is_admin !== true;
  return account;
}

// The login link's address with this page as the place to come back to. On the login page itself
// it is left alone: that page keeps the destination it was opened with.
export function addReturn(link, location) {
  const login = new URL(link.getAttribute('href'), location.href);
  if (login.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')) return;
  if (login.searchParams.has('returnTo')) return;
  login.searchParams.set('returnTo', location.pathname + location.search + location.hash);
  link.setAttribute('href', login.pathname + login.search);
}

// The name's menu is a <details>. It closes when the visitor clicks anywhere else or presses Escape.
export function closeOnOutside(document) {
  const close = (keep) => {
    for (const menu of document.querySelectorAll('[data-account-menu]')) {
      if (menu !== keep && menu.open) menu.open = false;
    }
  };
  document.addEventListener('click', (event) => close(event.target.closest?.('[data-account-menu]')));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close(null);
  });
}
