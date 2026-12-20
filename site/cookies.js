(() => {
  const STORAGE_KEY = 'serge-cookie-choice-v4';
  const SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;
  const copy = {
    en: {
      title: 'Your privacy matters', intro: 'We use necessary browser storage for language and accessibility settings. With your permission, we use Google Analytics to understand visits and Meta Pixel to measure visits and selected interactions for advertising and ad personalization. You can decline or choose each purpose separately.',
      accept: 'Accept optional', reject: 'Reject optional', customize: 'Customize', essential: 'Necessary storage', essentialNote: 'Always on — saves your essential preferences.',
      analytics: 'Optional analytics', analyticsNote: 'Google Analytics measures page visits and usage only if you accept.',
      advertising: 'Optional advertising', advertisingNote: 'Meta Pixel measures visits and selected offer or outbound-link interactions for advertising and may help personalize ads. It is off unless you accept.',
      save: 'Save preferences', back: 'Back', policy: 'Privacy Policy', manage: 'Cookie preferences'
    },
    fr: {
      title: 'Votre vie privée compte', intro: 'Nous utilisons un stockage nécessaire pour la langue et l’accessibilité. Avec votre accord, Google Analytics mesure les visites et le pixel Meta mesure les visites et certaines interactions à des fins publicitaires et de personnalisation des annonces. Vous pouvez refuser ou choisir chaque finalité séparément.',
      accept: 'Tout accepter', reject: 'Tout refuser', customize: 'Personnaliser', essential: 'Stockage nécessaire', essentialNote: 'Toujours actif — mémorise vos préférences essentielles.',
      analytics: 'Statistiques facultatives', analyticsNote: 'Google Analytics mesure les visites et l’utilisation du site uniquement si vous acceptez.',
      advertising: 'Publicité facultative', advertisingNote: 'Le pixel Meta mesure les visites et certaines interactions avec les offres ou les liens externes à des fins publicitaires et peut personnaliser les annonces. Il est désactivé sans votre accord.',
      save: 'Enregistrer mes choix', back: 'Retour', policy: 'Confidentialité', manage: 'Préférences cookies'
    },
    es: {
      title: 'Tu privacidad importa', intro: 'Utilizamos almacenamiento necesario para el idioma y la accesibilidad. Con tu permiso, Google Analytics mide las visitas y el píxel de Meta mide las visitas y ciertas interacciones con fines publicitarios y de personalización de anuncios. Puedes rechazar o elegir cada finalidad por separado.',
      accept: 'Aceptar opcionales', reject: 'Rechazar opcionales', customize: 'Personalizar', essential: 'Almacenamiento necesario', essentialNote: 'Siempre activo: guarda las preferencias esenciales.',
      analytics: 'Estadísticas opcionales', analyticsNote: 'Google Analytics mide las visitas y el uso del sitio solo si aceptas.',
      advertising: 'Publicidad opcional', advertisingNote: 'El píxel de Meta mide las visitas y ciertas interacciones con ofertas o enlaces externos con fines publicitarios y puede personalizar anuncios. Está desactivado sin tu permiso.',
      save: 'Guardar preferencias', back: 'Volver', policy: 'Política de privacidad', manage: 'Preferencias de cookies'
    },
    ar: {
      title: 'خصوصيتك مهمة', intro: 'نستخدم التخزين الضروري لحفظ اللغة وإعدادات سهولة الوصول. بموافقتك، نستخدم Google Analytics لفهم زيارات الموقع وبكسل Meta لقياس الزيارات وبعض التفاعلات لأغراض إعلانية وتخصيص الإعلانات. يمكنك الرفض أو اختيار كل غرض على حدة.',
      accept: 'قبول الاختياري', reject: 'رفض الاختياري', customize: 'تخصيص', essential: 'التخزين الضروري', essentialNote: 'نشط دائماً لحفظ تفضيلاتك الأساسية.',
      analytics: 'تحليلات اختيارية', analyticsNote: 'يقيس Google Analytics الزيارات واستخدام الموقع فقط إذا وافقت.',
      advertising: 'إعلانات اختيارية', advertisingNote: 'يقيس بكسل Meta الزيارات وبعض التفاعلات مع العروض أو الروابط الخارجية لأغراض إعلانية وقد يساعد في تخصيص الإعلانات. لا يعمل دون موافقتك.',
      save: 'حفظ التفضيلات', back: 'رجوع', policy: 'سياسة الخصوصية', manage: 'تفضيلات ملفات الارتباط'
    }
  };
  const valid = data => data && data.version === 4 && typeof data.analytics === 'boolean' && typeof data.advertising === 'boolean'
    && typeof data.at === 'number' && Date.now() - data.at < SIX_MONTHS && Date.now() >= data.at;
  function read() {
    try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); return valid(data) ? data : null; }
    catch { return null; }
  }
  let decision = read();
  // v3 covered advertising page visits only; ask again for the expanded scope.
  // Retain a valid previous GA4 choice, since the analytics purpose has not changed.
  let previousAnalytics = false;
  if (!decision) {
    try {
      const old = JSON.parse(localStorage.getItem('serge-cookie-choice-v3') || 'null');
      previousAnalytics = old?.version === 3 && old.analytics === true &&
        typeof old.advertising === 'boolean' && typeof old.at === 'number' &&
        Date.now() >= old.at && Date.now() - old.at < SIX_MONTHS;
    } catch {}
  }
  const analyticsAllowed = () => decision ? decision.analytics === true : previousAnalytics;
  let visible = !decision;
  let detailed = false;
  let draftAnalytics = analyticsAllowed();
  let draftAdvertising = decision?.advertising || false;
  const root = document.createElement('div');
  root.id = 'cookie-consent-root';
  document.body.append(root);
  const language = () => copy[document.documentElement.lang] || copy.en;
  function addPreferencesLink() {
    if (document.querySelector('[data-cookie-open]')) return;
    const footer = document.querySelector('footer');
    if (!footer) return;
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'cookie-preferences-link';
    control.setAttribute('data-cookie-open', '');
    const backTop = footer.querySelector('.back-top');
    footer.insertBefore(control, backTop?.parentNode === footer ? backTop : null);
  }
  function notify() {
    window.dispatchEvent(new CustomEvent('serge:consentchange', { detail: {
      analytics: analyticsAllowed(),
      advertising: decision?.advertising === true,
      necessary: true,
      decided: Boolean(decision)
    }}));
  }
  function save(analytics, advertising) {
    decision = { version: 4, analytics: Boolean(analytics), advertising: Boolean(advertising), at: Date.now() };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(decision)); } catch {}
    draftAnalytics = decision.analytics;
    draftAdvertising = decision.advertising;
    visible = false;
    detailed = false;
    notify();
    render();
  }
  function render() {
    addPreferencesLink();
    const t = language();
    document.querySelectorAll('[data-cookie-open]').forEach(el => {
      el.textContent = t.manage; el.setAttribute('aria-label', t.manage);
    });
    root.setAttribute('dir', document.documentElement.dir || 'ltr');
    if (!visible) { root.innerHTML = ''; return; }
    root.innerHTML = `<section class="cookie-banner" aria-label="${t.title}">
      <h2>${t.title}</h2>
      <p>${t.intro} <a href="/privacy.html">${t.policy}</a></p>
      ${detailed ? `<div class="cookie-options">
        <div><strong>${t.essential}</strong><small>${t.essentialNote}</small></div><span aria-label="${t.essential}">✓</span>
        <label for="cookie-analytics"><strong>${t.analytics}</strong><small>${t.analyticsNote}</small></label>
        <input type="checkbox" id="cookie-analytics" ${draftAnalytics ? 'checked' : ''}>
        <label for="cookie-advertising"><strong>${t.advertising}</strong><small>${t.advertisingNote}</small></label>
        <input type="checkbox" id="cookie-advertising" ${draftAdvertising ? 'checked' : ''}>
      </div>` : ''}
      <div class="cookie-actions">
        <button type="button" data-cookie-action="reject">${t.reject}</button>
        <button type="button" data-cookie-action="accept">${t.accept}</button>
        ${detailed
          ? `<button type="button" data-cookie-action="save" class="cookie-quiet">${t.save}</button><button type="button" data-cookie-action="back" class="cookie-quiet">${t.back}</button>`
          : `<button type="button" data-cookie-action="customize" class="cookie-quiet">${t.customize}</button>`}
      </div>
    </section>`;
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-cookie-open]')) return;
    visible = true;
    detailed = true;
    draftAnalytics = analyticsAllowed();
    draftAdvertising = decision?.advertising || false;
    render();
    root.querySelector('#cookie-analytics')?.focus();
  });
  root.addEventListener('change', event => {
    if (event.target.id === 'cookie-analytics') draftAnalytics = event.target.checked;
    if (event.target.id === 'cookie-advertising') draftAdvertising = event.target.checked;
  });
  root.addEventListener('click', event => {
    const action = event.target.closest('[data-cookie-action]')?.dataset.cookieAction;
    if (!action) return;
    if (action === 'accept') return save(true, true);
    if (action === 'reject') return save(false, false);
    if (action === 'save') return save(draftAnalytics, draftAdvertising);
    if (action === 'customize') { detailed = true; return render(); }
    if (action === 'back') { detailed = false; return render(); }
  });
  document.addEventListener('serge:languagechange', render);
  window.sergeCookieConsent = Object.freeze({
    get: () => ({ necessary: true, analytics: analyticsAllowed(), advertising: decision?.advertising === true, decided: Boolean(decision) }),
    analyticsAllowed,
    advertisingAllowed: () => decision?.advertising === true
  });
  render();

  // Meta Pixel — only on the public production site, and only after explicit
  // advertising consent. Only generic offer views and outbound click intent events.
  // Never send audit responses, contact data or confirmed conversion events.
  // Do not initialize on therapy-related content or private previews.
  const PIXEL_ID = '3036842250008720';
  if (location.hostname !== 'sergeabi.com') return;
  const excludedPage = /^\/journal\/life-coach-vs-therapist(?:\/index\.html|\/)?$/i.test(location.pathname);
  let pixelLoaded = false;
  let pixelAllowed = false;
  let pageViewSent = false;
  let offerViewSent = false;
  const normalizedPath = location.pathname.toLowerCase().replace(/\/index\.html$/, '').replace(/\/$/, '') || '/';
  // Explicit commercial offers only. New offer pages should be reviewed before
  // being added to this list; reading an editorial article is not an offer view.
  const offerPaths = new Set([
    '/life-coaching', '/online-life-coaching', '/personal-transformation-coaching',
    '/life-purpose-coaching', '/career-change-coaching', '/accountability-coaching',
    '/art-of-play', '/direction-intensive', '/founder-freedom-advisory',
    '/entrepreneur-life-coaching', '/life-coaching-for-professionals',
    '/life-coaching-for-expats', '/life-coach-nice', '/life-coach-cannes',
    '/english-speaking-life-coach-france', '/values-based-coaching',
    '/life-transition-coaching', '/retreats'
  ]);
  // Avoid adding conversion-intent signals on routes that may reveal health,
  // spiritual beliefs or other sensitive personal circumstances.
  const sensitivePath = /(?:therap|mental-health|health|burnout|anxiety|depress|trauma|spiritual|breathwork|meditat|loneliness|feeling-stuck|fear|perfectionism|feel-lost|enjoy-life-again)/i;
  const canTrackInteractions = () => !excludedPage &&
    normalizedPath !== '/privacy.html' &&
    !sensitivePath.test(normalizedPath) &&
    !sensitivePath.test(document.referrer || '') &&
    !/^#audit(?:$|[-/])/i.test(location.hash || '');

  function trackInteraction(name, custom = true) {
    if (!pixelAllowed || !pixelLoaded || !canTrackInteractions() ||
        typeof window.fbq !== 'function') return false;
    // Do not attach target URLs, text, query strings, form fields or user identifiers.
    // The Meta SDK may still collect the current page URL/referrer by default.
    window.fbq(custom ? 'trackSingleCustom' : 'trackSingle', PIXEL_ID, name);
    return true;
  }

  function trackOfferView() {
    if (!offerViewSent && offerPaths.has(normalizedPath)) {
      offerViewSent = trackInteraction('ViewContent', false);
    }
  }

  // Delegated click handling works for current and future pages using cookies.js.
  // Each event records genuine click intent, not an actual booking or purchase.
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || !pixelAllowed ||
        !canTrackInteractions()) return;
    const anchor = event.target?.closest?.('a[href]');
    if (!anchor || anchor.closest('#audit, #audit-calculator, .audit-result-actions')) return;
    let destination;
    try { destination = new URL(anchor.href, location.href); }
    catch { return; }
    if (destination.protocol !== 'https:') return;
    const host = destination.hostname.toLowerCase();
    if ((host === 'calendly.com' || host === 'www.calendly.com') &&
        /^\/sergeabi(?:\/|$)/i.test(destination.pathname)) {
      trackInteraction('BookingClick');
    } else if (host === 'wa.me' || host === 'api.whatsapp.com') {
      trackInteraction('WhatsAppClick');
    } else if (['amazon.com', 'www.amazon.com', 'amazon.fr', 'www.amazon.fr'].includes(host) &&
        /^\/dp\/(?:B0HQVL6SVS|B0HQV6Q4ZZ)(?:\/|$)/i.test(destination.pathname)) {
      trackInteraction('BookClick');
    }
  });

  function removePixelCookies() {
    for (const name of ['_fbp', '_fbc']) {
      for (const path of ['/', location.pathname]) {
        document.cookie = name + '=; Max-Age=0; path=' + path + '; SameSite=Lax';
        document.cookie = name + '=; Max-Age=0; path=' + path + '; domain=.sergeabi.com; SameSite=Lax';
      }
    }
  }

  function applyAdvertisingConsent(allowed) {
    if (!allowed) {
      if (pixelLoaded && pixelAllowed) window.fbq('consent', 'revoke');
      pixelAllowed = false;
      removePixelCookies();
      return;
    }
    if (excludedPage || pixelAllowed) return;
    pixelAllowed = true;
    if (!pixelLoaded) {
      // Meta's standard asynchronous loader, deliberately not loaded before opt-in.
      !function(f,b,e,v,n,t,s) {
        if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s);
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('consent', 'grant');
      window.fbq('set', 'autoConfig', false, PIXEL_ID);
      window.fbq('init', PIXEL_ID);
      pixelLoaded = true;
    } else {
      window.fbq('consent', 'grant');
    }
    if (!pageViewSent) {
      window.fbq('trackSingle', PIXEL_ID, 'PageView');
      pageViewSent = true;
    }
    trackOfferView();
  }
  window.addEventListener('serge:consentchange', event => {
    applyAdvertisingConsent(event.detail?.advertising === true);
  });
  applyAdvertisingConsent(window.sergeCookieConsent.advertisingAllowed());
})();
