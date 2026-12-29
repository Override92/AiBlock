// Firefox import handler: Firefox closes the popup the moment a file picker
// opens, so we open import.html in a new tab and let that page do the work.
function initPlatformImport({ importDataBtn }) {
  importDataBtn.addEventListener('click', () => {
    browser.tabs.create({ url: browser.runtime.getURL('import.html') });
  });
}