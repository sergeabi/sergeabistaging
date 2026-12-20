(() => {
  const STORAGE_KEY = 'serge-cookie-choice-v3';
  const SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;
  const copy = {
    en: {
      title: 'Your privacy matters', intro: 'We use necessary browser storage for language and accessibility settings. With your permission, we use Google Analytics to understand visits and Meta Pixel to measure and personalize advertising. You can decline or choose each purpose separately.',
      accept: 'Accept optional', reject: 'Reject optional', customize: 'Customize', essential: 'Necessary storage', essentialNote: 'Always on — saves your essential preferences.',
      analytics: 'Optional analytics', analyticsNote: 'Google Analytics measures page visits and usage only if you accept.',
      advertising: 'Optional advertising', advertisingNote: 'Meta Pixel measures visits for advertising and may help personalize ads. It is off unless you accept.',
      save: 'Save preferences', back: 'Back', policy: 'Privacy Policy', manage: 'Cookie preferences'
    },
    fr: {
      title: 'Votre vie privée compte', intro: 'Nous utilisons un stockage nécessaire pour la langue et l’accessibilité. Avec votre accord, Google Analytics mesure les visites et le pixel Meta permet de mesurer et personnaliser la publicité. Vous pouvez refuser ou choisir chaque finalité séparément.',
      accept: 'Tout accepter', reject: 'Tout refuser', customize: 'Personnaliser', essential: 'Stockage nécessaire', essentialNote: 'Toujours actif — mémorise vos préférences essentielles.',
      analytics: 'Statistiques facultatives', analyticsNote: 'Google Analytics mesure les visites et l’utilisation du site uniquement si vous acceptez.',
      advertising: 'Publicité facultative', advertisingNote: 'Le pixel Meta mesure les visites à des fins publicitaires et peut personnaliser les annonces. Il est désactivé sans votre accord.',
      save: 'Enregistrer mes choix', back: 'Retour', policy: 'Confidentialité', manage: 'Préférences cookies'
    },
    es: {
      title: 'Tu privacidad importa', intro: 'Utilizamos almacenamiento necesario para el idioma y la accesibilidad. Con tu permiso, Google Analytics mide las visitas y el píxel de Meta permite medir y personalizar la publicidad. Puedes rechazar o elegir cada finalidad por separado.',
      accept: 'Aceptar opcionales', reject: 'Rechazar opcionales', customize: 'Personalizar', essential: 'Almacenamiento necesario', essentialNote: 'Siempre activo: guarda las preferencias esenciales.',
      analytics: 'Estadísticas opcionales', analyticsNote: 'Google Analytics mide las visitas y el uso del sitio solo si aceptas.',
      advertising: 'Publicidad opcional', advertisingNote: 'El píxel de Meta mide las visitas con fines publicitarios y puede personalizar anuncios. Está desactivado sin tu permiso.',
      save: 'Guardar preferencias', back: 'Volver', policy: 'Política de privacidad', manage: 'Preferencias de cookies'
    },
    ar: {
      title: 'خصوصيتك مهمة', intro: 'نستخدم التخزين الضروري لحفظ اللغة وإعدادات سهولة الوصول. بموافقتك، نستخدم Google Analytics لفهم زيارات الموقع وبكسل Meta لقياس الإعلانات وتخصيصها. يمكنك الرفض أو اختيار كل غرض على حدة.',
      accept: 'قبول الاختياري', reject: 'رفض الاختياري', customize: 'تخصيص', essential: 'التخزين الضروري', essentialNote: 'نشط دائماً لحفظ تفضيلاتك الأساسية.',
      analytics: 'تحليلات اختيارية', analyticsNote: 'يقيس Google Analytics الزيارات واستخدام الموقع فقط إذا وافقت.',
      advertising: 'إعلانات اختيارية', advertisingNote: 'يقيس بكسل Meta الزيارات لأغراض إعلانية وقد يساعد في تخصيص الإعلانات. لا يعمل دون موافقتك.',
      save: 'حفظ التفضيلات', back: 'رجوع', policy: 'سياسة الخصوصية', manage: 'تفضيلات ملفات الارتباط'
    }
  };
  const valid = data => data && data.version === 3 && typeof data.analytics === 'boolean' && typeof data.advertising === 'boolean'
    && typeof data.at === 'number' && Date.now() - data.at < SIX_MONTHS && Date.now() >= data.at;
  function read() {
    try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); return valid(data) ? data : null; }
    catch { return null; }
  }
  let decision = read();
  let visible = !decision;
  let detailed = false;
  let draftAnalytics = decision?.analytics || false;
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
      analytics: decision?.analytics === true,
      advertising: decision?.advertising === true,
      necessary: true,
      decided: Boolean(decision)
    }}));
  }
  function save(analytics, advertising) {
    decision = { version: 3, analytics: Boolean(analytics), advertising: Boolean(advertising), at: Date.now() };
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
    draftAnalytics = decision?.analytics || false;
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
    get: () => ({ necessary: true, analytics: decision?.analytics === true, advertising: decision?.advertising === true, decided: Boolean(decision) }),
    analyticsAllowed: () => decision?.analytics === true,
    advertisingAllowed: () => decision?.advertising === true
  });
  render();

  // Meta Pixel — only on the public production site, and only after explicit
  // advertising consent. Never forward audit responses, contact data or conversion
  // events. Do not initialize on therapy-related content or private previews.
  const PIXEL_ID = '3036842250008720';
  if (location.hostname !== 'sergeabi.com') return;
  const excludedPage = /^\/journal\/life-coach-vs-therapist(?:\/index\.html|\/)?$/i.test(location.pathname);
  let pixelLoaded = false;
  let pixelAllowed = false;
  let pageViewSent = false;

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
  }
  window.addEventListener('serge:consentchange', event => {
    applyAdvertisingConsent(event.detail?.advertising === true);
  });
  applyAdvertisingConsent(window.sergeCookieConsent.advertisingAllowed());
})();
