/* Browser-only demo adapter. The local Express app still uses its original API. */
(() => {
  const storageKey = 'ethereal-sofas:cart:v1';
  const json = value => new Response(JSON.stringify(value), { headers: { 'Content-Type': 'application/json' } });
  const badRequest = message => new Response(message, { status: 400 });
  let catalogPromise;
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch {}

  async function catalog() {
    catalogPromise ||= fetch('./catalog.json').then(response => {
      if (!response.ok) throw new Error('Catalog unavailable');
      return response.json();
    }).catch(error => {
      catalogPromise = undefined;
      throw error;
    });
    return catalogPromise;
  }

  window.storeFetch = async (input, options = {}) => {
    const url = new URL(input, window.location.origin);
    switch (url.pathname) {
      case '/all': return json(await catalog());
      case '/category':
      case '/product': {
        const filter = url.pathname === '/category'
          ? key => key.split('/')[1] === url.searchParams.get('color')
          : key => key.split('/')[2] === url.searchParams.get('product_name');
        return json(Object.fromEntries(Object.entries(await catalog()).filter(([key]) => filter(key))));
      }
      case '/faq': return fetch('./faq.json');
      case '/cart': return json(cart);
      case '/addCart':
      case '/removeCart': {
        const name = options.body.get('product_name');
        if (!Object.keys(await catalog()).some(key => key.endsWith('/' + name))) return badRequest('Unknown product.');
        const count = cart[name] || 0;
        if (url.pathname === '/addCart') cart[name] = count + 1;
        else if (count > 1) cart[name] = count - 1;
        else if (count === 1) delete cart[name];
        else return badRequest('This item is not in the cart.');
        try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch {}
        return new Response(url.pathname === '/addCart' ? 'Added item to cart!' : 'Removed item from cart!');
      }
      case '/loyal':
      case '/feedback':
        return new Response('Demo complete. Your information was not sent or saved.');
      default: return new Response('Not found', { status: 404 });
    }
  };
})();
