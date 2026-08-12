import React, { useRef, useState } from 'react';
import Navbar from './components/Layout/Navbar';
import MainLayout from './components/Layout/MainLayout';
import HelpPage from './components/HelpPage';
import DiceTray from './components/DiceTray/DiceTray';
import { DiceProvider } from './context/DiceContext.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useEffect } from 'react';

export default function App() {
  const [savedRolls, setSavedRolls] = useState([]);
  const fileInputRef = useRef(null);

  // export modal state
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFilename, setExportFilename] = useState(
    `saved-rolls-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
  );
  const [exportJson, setExportJson] = useState('');

  function exportSavedRolls() {
    if (!savedRolls || savedRolls.length === 0) {
      // nothing to export
      alert('There are no saved rolls to export.');
      return;
    }

    try {
      const json = JSON.stringify(savedRolls, null, 2);
      setExportJson(json);
      setExportFilename(`saved-rolls-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
      setShowExportModal(true);
    } catch (e) {
      console.error('Export preparation failed', e);
      alert('Export failed preparing data. See console for details.');
    }
  }

  function performDownload() {
    try {
      const blob = new Blob([exportJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = exportFilename || `saved-rolls-${new Date().toISOString()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setShowExportModal(false);
    } catch (e) {
      console.error('Export failed', e);
      alert('Export failed. See console for details.');
    }
  }

  function cancelExport() {
    setShowExportModal(false);
    setExportJson('');
  }

  function importSavedRolls() {
    if (fileInputRef.current) {
      fileInputRef.current.value = null; // reset
      fileInputRef.current.click();
    }
  }

  function handleFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
          alert('Imported file does not contain an array of saved rolls.');
          return;
        }
        // Basic validation: ensure each item has an id
        const valid = parsed.every((item) => item && (item.id || item.name));
        if (!valid) {
          // still allow import but warn
          if (!confirm('Imported data looks unusual (missing id/name). Continue and import anyway?')) {
            return;
          }
        }

        setSavedRolls(parsed);
      } catch (err) {
        console.error('Failed to read imported file', err);
        alert('Failed to import file. Ensure it is valid JSON.');
      }
    };
    reader.onerror = () => {
      console.error('File read error', reader.error);
      alert('Error reading file.');
    };
    reader.readAsText(file, 'utf-8');
  }

  function handleSaveRoll(newRoll) {
    setSavedRolls((prev) => [...prev, newRoll]);
  }

  // simple routing using location.hash (home | help)
  const [route, setRoute] = useState(() => {
    const h = (window.location.hash || '').replace(/^#/, '');
    return h === 'help' ? 'help' : 'home';
  });

  useEffect(() => {
    function onHashChange() {
      const h = (window.location.hash || '').replace(/^#/, '');
      setRoute(h === 'help' ? 'help' : 'home');
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function navigate(to) {
    const next = to === 'help' ? 'help' : 'home';
    setRoute(next);
    try {
      window.location.hash = `#${next}`;
    } catch (e) {
      // ignore
    }
  }

  return (
    <DiceProvider>
      <div className="d-flex flex-column min-vh-100">
        <Navbar onExport={exportSavedRolls} onImport={importSavedRolls} onNavigate={navigate} />

        {route === 'help' ? (
          <div className="flex-grow-1">
            <HelpPage />
          </div>
        ) : (
          <>
            <MainLayout savedRolls={savedRolls} onSaveRoll={handleSaveRoll} setSavedRolls={setSavedRolls} />
            <DiceTray />
          </>
        )}

        {/* hidden file input used for importing saved rolls */}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={handleFileChange}
          aria-label="Import saved rolls JSON file"
        />

        {/* Export confirmation modal */}
        {showExportModal && (
          <>
            <div className="modal-backdrop fade show" />

            <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="export-saved-rolls-title" style={{ zIndex: 1060 }}>
              <div className="modal-dialog" role="document">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title" id="export-saved-rolls-title">Export Saved Rolls</h5>
                    <button type="button" className="btn-close" aria-label="Close export dialog" onClick={cancelExport} />
                  </div>
                  <div className="modal-body">
                    <p>Confirm export and choose a filename. The download will start when you click Download.</p>
                    <label htmlFor="export-filename-input" className="form-label">Filename</label>
                    <input
                      id="export-filename-input"
                      className="form-control mb-2"
                      value={exportFilename}
                      onChange={(e) => setExportFilename(e.target.value)}
                      aria-label="Export file name"
                    />
                    <label className="form-label">Preview (truncated)</label>
                    <pre style={{ maxHeight: '200px', overflow: 'auto', background: '#f8f9fa', padding: '8px' }}>{exportJson}</pre>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={cancelExport} aria-label="Cancel export">
                      Cancel
                    </button>
                    <button type="button" className="btn btn-primary" onClick={performDownload} aria-label="Download saved rolls JSON file">
                      Download
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </DiceProvider>
  );
}
