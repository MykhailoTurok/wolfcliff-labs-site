/**
 * A card is a plain link to the page of its project. With a script the same page opens in a window
 * over the home page: the address changes, so it can be shared, and Back closes the window.
 */
export function startProjects(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-project-dialog]');
  const body = dialog?.querySelector<HTMLElement>('[data-project-body]');
  if (!dialog || !body || typeof dialog.showModal !== 'function') return;

  const homeTitle = document.title;
  const homePath = location.pathname;
  const links = [...document.querySelectorAll<HTMLAnchorElement>('a[data-project]')];
  const pages = new Map<string, Promise<Document>>();
  let wanted = '';

  const load = (path: string): Promise<Document> => {
    let page = pages.get(path);
    if (!page) {
      page = fetch(path).then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        return new DOMParser().parseFromString(await response.text(), 'text/html');
      });
      page.catch(() => pages.delete(path));
      pages.set(path, page);
    }
    return page;
  };

  const show = async (path: string, push: boolean): Promise<void> => {
    wanted = path;
    try {
      const page = await load(path);
      const details = page.querySelector('[data-project-details]');
      if (!details) throw new Error('no project on the page');
      if (wanted !== path) return; // Another card was pressed, or the window was closed, while this one loaded.
      body.replaceChildren(document.importNode(details, true));
      if (push) history.pushState(null, '', path);
      document.title = page.title;
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    } catch {
      if (wanted === path) location.assign(path);
    }
  };

  for (const link of links) {
    const prepare = (): void => void load(link.pathname).catch(() => undefined);
    link.addEventListener('pointerenter', prepare);
    link.addEventListener('focus', prepare);
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // Safari does not focus a pressed link, and the window returns the focus to whatever had it.
      link.focus({ preventScroll: true });
      void show(link.pathname, true);
    });
  }

  // Every way of closing goes through the history, so the address and the window never disagree.
  const close = (): void => history.back();
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.querySelector('[data-project-close]')?.addEventListener('click', close);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  addEventListener('popstate', () => {
    if (links.some((link) => link.pathname === location.pathname)) {
      void show(location.pathname, false);
    } else if (location.pathname === homePath) {
      wanted = '';
      document.title = homeTitle;
      dialog.close();
    }
  });
}
