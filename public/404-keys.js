/*
 * Binary section jumps for the 404 page.
 *
 * The app carries the same shortcut, but this page is plain static HTML served
 * straight out of public/ — no React, no bundle. It already shows the binary
 * nav, so the indices ought to work here too; typing "100" on the page that
 * lists "100" and having nothing happen is the kind of small inconsistency
 * that reads as broken.
 *
 * A separate file rather than an inline script because this page carries a
 * Content-Security-Policy of script-src 'self', which blocks inline script
 * outright. Same keystroke rules as the app: no modifier chords, nothing taken
 * from a field, and ambiguous prefixes ("1" could still become "10" or "100")
 * resolve after a pause rather than greedily.
 */
(function () {
  var SECTIONS = ['home', 'about', 'experience', 'testimonials', 'contact'];
  var IDLE_MS = 500;
  var buffer = '';
  var timer;

  function resolve() {
    timer = undefined;
    for (var i = 0; i < SECTIONS.length; i++) {
      if (i.toString(2) === buffer) {
        buffer = '';
        window.location.href = '/#' + SECTIONS[i];
        return;
      }
    }
    buffer = '';
  }

  document.addEventListener('keydown', function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    var target = event.target;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }
    if (event.key.length !== 1) return;

    buffer = (buffer + event.key.toLowerCase()).slice(-12);
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(resolve, IDLE_MS);
  });
})();
