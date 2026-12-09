// Keep the homepage and contact page local. Open about and work on the reference site.
(() => {
  const reference = 'https://kaleido-studio.framer.website';
  const site = new URL('.', document.baseURI);
  const contact = new URL('contact/', site);
  const isReferenceRoute = (path) => /^(?:about|work(?:\/[^/]+)?)\/?$/.test(path);

  function linkDestination(link) {
    if (!link) return;
    const url = new URL(link.href);
    if (url.origin !== site.origin || !url.pathname.startsWith(site.pathname)) return;
    const path = url.pathname.slice(site.pathname.length);
    if (/^contact\/?$/.test(path)) return contact.href + url.search + url.hash;
    if (isReferenceRoute(path)) return new URL('/' + path + url.search + url.hash, reference).href;
  }

  window.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (link?.hash && link.closest('footer [data-framer-name="Explore"]')) {
      // Let the browser follow the section link and handle the fragment scroll.
      event.stopImmediatePropagation();
      return;
    }
    const url = linkDestination(link);
    if (!url) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      window.open(url, '_blank', 'noopener');
    } else {
      location.assign(url);
    }
  }, { capture: true });

  // Give native browser actions the same destination as a regular click.
  for (const type of ['contextmenu', 'auxclick']) {
    window.addEventListener(type, (event) => {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      const url = linkDestination(link);
      if (url) link.href = url;
    }, { capture: true });
  }

  const initialSection = location.hash.slice(1);
  if (['top', 'studio', 'work', 'services', 'contact'].includes(initialSection) &&
      document.getElementById(initialSection)) {
    // Keep a direct section link aligned as the homepage switches to its responsive layout.
    const observer = new ResizeObserver(() => {
      document.getElementById(initialSection)?.scrollIntoView({ behavior: 'instant' });
    });
    const listeners = new AbortController();
    const stop = () => {
      observer.disconnect();
      listeners.abort();
    };
    observer.observe(document.getElementById('main'));
    for (const type of ['pointerdown', 'wheel', 'keydown', 'hashchange']) {
      window.addEventListener(type, stop, { signal: listeners.signal, passive: true });
    }
    setTimeout(stop, 1500);
  }
})();

// Load the local site modules with the same branding as the page markup.
(async () => {
  const entry = new URL(document.currentScript.dataset.entry, document.baseURI);
  const filenames = [
    'shared-lib.Cw-THfZJ.mjs',
    'pIRCNBmMm.BRR4uZa-.mjs',
    'augiA20Il.DD9yfRmU.mjs',
    'FHcJ-S6cZku2ty3W6FoZJJAESAZA2cKIDa-Iur5msoY.CXlVCAci.mjs',
    'LA0a_rbbeF2gMkr7_BPybqx7Lsx7h_tf9Imai1aB0Do.C7Zi0gC0.mjs',
    entry.pathname.split('/').pop(),
  ];
  const footerLetters = { K: 'I', A: 'T', L: 'S', E: 'W', I: 'E', D: 'B', O: 'L' };
  const footerSizes = { '340px': '290px', '226px': '194px', '106px': '90px' };

  function updateBrand(source) {
    return source
      .replaceAll('Kaleido®', 'Itswebly')
      .replaceAll('Kaleido', 'Itswebly')
      .replaceAll('children:`hello@kaleido.studio`', 'children:`Email us`');
  }

  function updateFooter(source) {
    const start = source.indexOf('`Big Wordmark`');
    const end = source.indexOf('`Bottom Bar`', start);
    if (start < 0 || end < 0) throw new Error('Could not find the animated footer wordmark.');
    const wordmark = source.slice(start, end)
      .replace(/(children:`|Letter )([KALEIDO])`/g, (_, prefix, letter) => prefix + footerLetters[letter] + '`')
      .replace(/("--framer-font-size":`)(340px|226px|106px)/g, (_, prefix, size) => prefix + footerSizes[size]);

    // Reuse the final letter's motion component for Y, with its own layout identity.
    const lastLetterStart = wordmark.lastIndexOf('/*#__PURE__*/ s(P,');
    const lastLetterEnd = wordmark.lastIndexOf(']}),');
    const lastLetter = wordmark.slice(lastLetterStart, lastLetterEnd);
    if (lastLetterStart < 0 || lastLetterEnd <= lastLetterStart || !lastLetter.includes('`Letter L`')) {
      throw new Error('Could not find the final animated footer letter.');
    }
    const letterY = lastLetter
      .replaceAll('children:`L`', 'children:`Y`')
      .replace('`Letter L`', '`Letter Y`')
      .replaceAll('--token-F6AL_iG8_', '--token-uPkh_SZJg')
      .replace('layoutId:`iMQEJiVRv`', 'layoutId:`footerLetterY`');
    return source.slice(0, start) + wordmark.slice(0, lastLetterEnd) + ',' + letterY
      + wordmark.slice(lastLetterEnd) + source.slice(end);
  }

  const sources = await Promise.all(filenames.map(async (filename) => {
    const url = new URL(filename, entry);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not load ${filename} (${response.status}).`);
    return { url, source: await response.text() };
  }));

  // Resolve imports against their original directory before loading local module copies.
  const modules = new Map();
  for (const { url, source } of sources) {
    let content = updateBrand(source);
    if (/\/(?:pIRCNBmMm|shared-lib)\./.test(url.pathname)) {
      content = content.replaceAll('children:`®`', 'children:``');
    }
    if (url.pathname.includes('/pIRCNBmMm.')) content = updateFooter(content);
    if (url.pathname.includes('/augiA20Il.')) {
      content = content.replace(/socialImage:`[^`]*`,/, '');
    }
    if (url.href === entry.href) {
      const site = new URL('.', document.baseURI);
      const pagePath = '/' + location.pathname.slice(site.pathname.length).replace(/(?:\/|index\.html)+$/, '');
      content = content
        .replace(/siteCanonicalURL:`[^`]*`/, `siteCanonicalURL:${JSON.stringify(site.href)}`)
        .replace('decodeURIComponent(location.pathname)', `decodeURIComponent(${JSON.stringify(pagePath)})`);
    }
    content = content.replace(/((?:\bfrom|\bimport\()\s*)(["'`])(\.\/[\w.-]+\.mjs)\2/g, (_, syntax, quote, relative) => {
      const target = new URL(relative, url).href;
      return syntax + quote + (modules.get(target) ?? target) + quote;
    });
    modules.set(url.href, URL.createObjectURL(new Blob([content], { type: 'text/javascript' })));
  }
  await import(modules.get(entry.href));
})().catch((error) => console.error('Could not start the Itswebly site.', error));
