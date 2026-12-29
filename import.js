// Import Page Script

document.addEventListener('DOMContentLoaded', () => {
  const fileInput = document.getElementById('fileInput');
  const selectFileBtn = document.getElementById('selectFileBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const status = document.getElementById('status');

  // Show status message
  function showStatus(message, type = 'info') {
    status.textContent = message;
    status.className = `status ${type}`;
    status.classList.remove('hidden');
  }

  // Hide status message
  function hideStatus() {
    status.classList.add('hidden');
  }

  // Process imported file
  function processImportFile(file) {
    if (!file) {
      showStatus('No file selected', 'error');
      return;
    }

    if (!file.name.endsWith('.json')) {
      showStatus('Please select a JSON file', 'error');
      return;
    }

    showStatus('Reading file...', 'info');

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        showStatus('Importing data...', 'info');

        browser.storage.local.set(data).then(() => {
          showStatus('Data imported successfully! Closing in 2 seconds...', 'success');
          selectFileBtn.disabled = true;

          // Notify all YouTube tabs to reload settings
          browser.tabs.query({ url: 'https://www.youtube.com/*' }).then(tabs => {
            tabs.forEach(tab => {
              browser.tabs.sendMessage(tab.id, { action: 'reloadSettings' }).catch(() => {
                // Ignore errors if content script is not loaded
              });
            });
          });

          // Close tab after 2 seconds
          setTimeout(() => {
            window.close();
          }, 2000);
        }).catch(error => {
          showStatus('Import failed: ' + error.message, 'error');
        });
      } catch (error) {
        showStatus('Invalid JSON file: ' + error.message, 'error');
      }
    };

    reader.onerror = () => {
      showStatus('Failed to read file', 'error');
    };

    reader.readAsText(file);
  }

  // File input change handler
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    processImportFile(file);
  });

  // Select file button click
  selectFileBtn.addEventListener('click', () => {
    hideStatus();
    fileInput.click();
  });

  // Cancel button click
  cancelBtn.addEventListener('click', () => {
    window.close();
  });
});
