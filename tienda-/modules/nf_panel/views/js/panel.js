/**
 * NatuFitness "Mi Tienda" panel: confirmation dialogs and selected-photos label.
 */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('form[data-nfp-confirm]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      if (!window.confirm(form.getAttribute('data-nfp-confirm'))) {
        event.preventDefault();
      }
    });
  });

  var input = document.getElementById('nfp-photos-input');
  var label = document.querySelector('[data-nfp-upload-label]');
  if (input && label) {
    var original = label.textContent;
    input.addEventListener('change', function () {
      var count = input.files ? input.files.length : 0;
      label.textContent = count === 0 ? original : (count === 1 ? '1 foto elegida' : count + ' fotos elegidas');
    });
  }

  // Avoid double submits on slow mobile connections.
  document.querySelectorAll('.nfp form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      if (event.defaultPrevented) {
        return;
      }
      if (form.dataset.nfpSubmitted) {
        event.preventDefault();
        return;
      }
      form.dataset.nfpSubmitted = '1';
    });
  });
});

// Catálogos: "Copiar enlace" copies the store link of the catalog.
document.addEventListener('click', function (event) {
  var button = event.target.closest('.js-nfp-copy');
  if (!button) { return; }
  var url = button.getAttribute('data-copy');
  var done = function () {
    var label = button.lastChild;
    var original = label.textContent;
    label.textContent = 'Enlace copiado';
    setTimeout(function () { label.textContent = original; }, 1800);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copia este enlace:', url); });
  } else {
    window.prompt('Copia este enlace:', url);
  }
});

// After a state change, bring the order with the WhatsApp notice into view.
(function () {
  var card = document.querySelector('.nfp-order.is-notify');
  if (card && card.scrollIntoView) {
    card.scrollIntoView({ block: 'start' });
  }
})();

// WhatsApp links (wa.me): on phones open the WhatsApp app directly in the same page, without
// leaving an empty browser tab behind. If the app is not installed, fall back to wa.me after
// a moment. On computers the link keeps opening WhatsApp Web / Desktop in a new tab.
(function () {
  var isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  if (!isPhone) {
    return;
  }
  window.nfGoTo = window.nfGoTo || function (url) { window.location.href = url; };
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com/send"]');
    if (!link) {
      return;
    }
    var url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (e) {
      return;
    }
    var phone = url.hostname === 'wa.me' ? url.pathname.replace(/\D/g, '') : (url.searchParams.get('phone') || '').replace(/\D/g, '');
    var text = url.searchParams.get('text') || '';
    var appUrl = 'whatsapp://send?' + (phone ? 'phone=' + phone : '') + (text ? (phone ? '&' : '') + 'text=' + encodeURIComponent(text) : '');
    event.preventDefault();
    var fallback = window.setTimeout(function () {
      if (!document.hidden) {
        window.nfGoTo(link.href);
      }
    }, 1500);
    document.addEventListener('visibilitychange', function onHide() {
      if (document.hidden) {
        window.clearTimeout(fallback);
        document.removeEventListener('visibilitychange', onHide);
      }
    });
    window.nfGoTo(appUrl);
  }, true);
})();
