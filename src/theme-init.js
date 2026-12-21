// UC-001 BR-002: Theme of the tab before the first frame (NFR-005); keep in sync with ThemeService.
// Loaded synchronously in the <head> of index.html as a file, so that the CSP needs no 'unsafe-inline' (script-src 'self').
(function () {
  var themes = ['dark', 'light'];
  var theme = 'dark';
  try {
    var cookies = {};
    document.cookie.split('; ').forEach(function (cookie) {
      var index = cookie.indexOf('=');
      if (index > 0) {
        cookies[decodeURIComponent(cookie.substring(0, index))] = decodeURIComponent(cookie.substring(index + 1));
      }
    });
    var consent = JSON.parse(cookies.cookieConsent || 'null');
    var functional = !!(consent && consent.enabledOptions && consent.enabledOptions.indexOf('functional') > -1);
    var tabChoice = null;
    try {
      tabChoice = window.sessionStorage.getItem('preferredTheme');
    } catch (e) {}
    if (functional && themes.indexOf(cookies.preferredTheme) > -1) {
      theme = cookies.preferredTheme;
    } else if (themes.indexOf(tabChoice) > -1) {
      theme = tabChoice;
    }
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);
})();
