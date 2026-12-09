const notice = document.getElementById('cookie-notice');
const settings = document.getElementById('cookie-settings');
const dismiss = notice?.querySelector('[data-cookie-dismiss]');
const acknowledgement = 'avito_agency_cookie_notice=1';

function hasAcknowledgement() {
  try {
    return document.cookie.split(';').some(cookie => cookie.trim() === acknowledgement);
  } catch {
    return false;
  }
}

function rememberAcknowledgement() {
  const path = new URL('.', window.location.href).pathname;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';

  try {
    document.cookie = `${acknowledgement}; Path=${path}; Max-Age=15552000; SameSite=Lax${secure}`;
  } catch {
    // The notice can still be dismissed when the browser blocks cookie storage.
  }
}

if (notice && dismiss) {
  let reopenedFromFooter = false;

  function setOpen(open) {
    notice.hidden = !open;
    settings?.setAttribute('aria-expanded', String(open));
  }

  function closeNotice() {
    setOpen(false);
    if (reopenedFromFooter) settings.focus({ preventScroll: true });
    reopenedFromFooter = false;
  }

  dismiss.addEventListener('click', () => {
    rememberAcknowledgement();
    closeNotice();
  });
  notice.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeNotice();
  });

  if (settings) {
    settings.hidden = false;
    settings.addEventListener('click', () => {
      reopenedFromFooter = true;
      setOpen(true);
      notice.querySelector('h2').focus({ preventScroll: true });
    });
  }

  setOpen(!hasAcknowledgement());
}
