import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { toPng } from "html-to-image";
import coolerBackground from "../assets/coolerBackground-24-25.jpeg";
import coolerBackground2 from "../assets/coolerBackground-18-23.jpeg";
import coolerBackground3 from "../assets/coolerBackground-16-17.jpg";
import "./BarcodeGenerator.css";

const coolerSections = [
  { value: "16-17", label: "16–17" },
  { value: "17-23", label: "18–23" },
  { value: "24-25", label: "24–25" },
];

export default function BarcodeGenerator() {
  const [barcodeValue, setBarcodeValue] = useState("022601619");
  const [coolerSection, setCoolerSection] = useState("24-25");
  const barcodeRef = useRef(null);
  const previewRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const isValid = /^[\x20-\x7E]+$/.test(barcodeValue) && barcodeValue.trim().length > 0;
  const backgrounds = {
    "24-25": coolerBackground,
    "17-23": coolerBackground2,
    "16-17": coolerBackground3,
  };

  useEffect(() => {
    if (!isValid) {
      barcodeRef.current.replaceChildren();
      return;
    }

    JsBarcode(barcodeRef.current, barcodeValue, {
      format: "CODE128",
      displayValue: false,
      margin: 0,
      width: 3,
      height: 80,
      lineColor: coolerSection === "16-17" ? "#201c16" : "#21252f",
      background: "transparent",
    });
    barcodeRef.current.setAttribute("preserveAspectRatio", "none");
  }, [barcodeValue, coolerSection, isValid]);

  async function downloadBarcode() {
    if (!isValid || isDownloading) return;
    setIsDownloading(true);
    setDownloadError("");

    try {
      const preview = previewRef.current;
      const photo = preview.querySelector("img");
      await photo.decode();
      await document.fonts.ready;

      let dataUrl;
      preview.classList.add("is-exporting");
      try {
        dataUrl = await toPng(preview, {
          canvasWidth: photo.naturalWidth,
          canvasHeight: photo.naturalHeight,
          pixelRatio: 1,
          skipFonts: true,
        });
      } finally {
        preview.classList.remove("is-exporting");
      }

      const link = document.createElement("a");
      link.download =
        "cooler-barcode-" +
        barcodeValue.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80) +
        ".png";
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setDownloadError("Could not download the image. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="barcode-generator">
      <header className="studio-header">
        <div className="brand-lockup" aria-label="Cooler Barcode Studio">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M6 8v16M10 8v16M15 8v16M19 8v16M23 8v16M27 8v16" />
              <path d="M4 5h24M4 27h24" />
            </svg>
          </span>
          <span className="brand-name">
            <strong>Cooler Studio</strong>
            <small>BARCODE WORKSPACE</small>
          </span>
        </div>

        <div className="header-status" aria-live="polite">
          <span className={isDownloading ? "status-indicator is-busy" : "status-indicator"} />
          {isDownloading ? "Preparing your PNG" : "Ready to create"}
        </div>
      </header>

      <main className="studio-main">
        <section className="studio-intro" aria-labelledby="page-title">
          <div className="intro-eyebrow">
            <span className="eyebrow-rule" />
            PHOTO-MATCHED LABELS
          </div>
          <h1 id="page-title">Cooler barcode studio</h1>
          <p>Create a clean barcode preview, placed directly on your cooler label.</p>
        </section>

        <section className="studio-workspace" aria-label="Barcode workspace">
          <div className="preview-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-kicker">YOUR CANVAS</span>
                <h2 id="preview-heading">Live preview</h2>
              </div>
              <span className="photo-badge">
                <span className="badge-dot" />
                Original photo
              </span>
            </div>

            <div className="preview-stage">
              <div className="preview-image-frame">
                <div
                  ref={previewRef}
                  className={"label-preview section-" + coolerSection}
                  role="img"
                  aria-label={
                    isValid
                      ? "Cooler with barcode " + barcodeValue
                      : "Cooler with a blank barcode label"
                  }
                >
                  <img src={backgrounds[coolerSection]} alt="" className="label-background" />
                  <div className="dynamic-barcode-area" aria-hidden="true">
                    <svg
                      ref={barcodeRef}
                      className={
                        coolerSection === "16-17"
                          ? "barcode-svg only-16-17"
                          : "barcode-svg"
                      }
                    />
                    <div className="barcode-number">{isValid ? barcodeValue : ""}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="preview-caption">
              <span className="caption-check" aria-hidden="true">✓</span>
              <span>Placed on the original cooler photo</span>
              <span className="caption-divider" />
              <span className="caption-tag">PHOTO MATCH</span>
            </div>
          </div>

          <aside className="controls-panel" aria-labelledby="settings-heading">
           

            <fieldset className="section-field">
              <legend>Cooler section</legend>
              <div className="section-options">
                {coolerSections.map((section) => (
                  <button
                    key={section.value}
                    type="button"
                    className={
                      coolerSection === section.value
                        ? "section-option is-selected"
                        : "section-option"
                    }
                    aria-pressed={coolerSection === section.value}
                    disabled={isDownloading}
                    onClick={() => setCoolerSection(section.value)}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="field-group">
              <label htmlFor="barcode-number">Barcode number</label>
              <div className={isValid ? "barcode-input-wrap" : "barcode-input-wrap has-error"}>
                <svg className="input-barcode-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14" />
                </svg>
                <input
                  id="barcode-number"
                  type="text"
                  disabled={isDownloading}
                  value={barcodeValue}
                  onChange={(event) => setBarcodeValue(event.target.value)}
                  placeholder="Enter a barcode"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  aria-invalid={!isValid}
                  aria-describedby="barcode-help"
                />
                <span className="format-pill">CODE 128</span>
              </div>
              <div className="field-helper">
                <span className="helper-dot" />
                <p id="barcode-help" role="status">
                  {isValid
                    ? "Letters, numbers, and symbols are supported."
                    : "Enter at least one visible character."}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="download-button"
              onClick={downloadBarcode}
              disabled={!isValid || isDownloading}
            >
              <span>{isDownloading ? "Preparing image…" : "Download PNG"}</span>
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 2.75v9.5m0 0 3.5-3.5M10 12.25l-3.5-3.5M3.5 13.25v2A1.75 1.75 0 0 0 5.25 17h9.5a1.75 1.75 0 0 0 1.75-1.75v-2" />
              </svg>
            </button>

            {downloadError && <p className="download-error" role="alert">{downloadError}</p>}

            <div className="export-note">
              <span className="export-note-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M4.25 2.75h7l4.5 4.5v10h-11.5z" />
                  <path d="M11.25 2.75v4.5h4.5M7 11h6M7 14h6" />
                </svg>
              </span>
              <span>
                <strong>Photo-sized PNG</strong>
                <small>Ready to save or share</small>
              </span>
            </div>
          </aside>
        </section>

        <footer className="studio-footer">
          <span>COOLER BARCODE STUDIO</span>
          <span className="footer-separator" />
          <span>Simple, photo-matched label creation</span>
        </footer>
      </main>
    </div>
  );
}
