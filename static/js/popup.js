// Petition and survey popup (layouts/partials/popup.html).
// Shows once after a short delay. "Close" or "Maybe later" hides it for daysHidden days;
// clicking the petition or survey button hides it for daysDone days. Nothing is sent anywhere:
// the choice is only remembered in this browser (localStorage).
(function () {
  const d = document.getElementById('ask-popup');
  if (!d || typeof d.showModal !== 'function') return;
  const KEY = 'fit-popup-hidden-until';
  const day = 24 * 60 * 60 * 1000;
  const get = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch (e) { return 0; } };
  const hideFor = (days) => { try { localStorage.setItem(KEY, String(Date.now() + days * day)); } catch (e) { /* private mode */ } };
  if (new URLSearchParams(location.search).has('popup')) { try { localStorage.removeItem(KEY); } catch (e) {} }
  else if (get() > Date.now()) return;

  d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => d.close()));
  d.querySelectorAll('[data-done]').forEach((a) => a.addEventListener('click', () => { hideFor(Number(d.dataset.daysDone)); d.close(); }));
  d.addEventListener('close', () => { if (get() < Date.now()) hideFor(Number(d.dataset.daysHidden)); });
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // click outside the box

  setTimeout(() => {
    // Don't interrupt someone who is typing in a form.
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    d.showModal();
  }, Number(d.dataset.delay) * 1000);
})();
