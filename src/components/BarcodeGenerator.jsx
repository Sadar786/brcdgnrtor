import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { toPng } from "html-to-image";
import coolerBackground from "../assets/coolerBackground-24-25.jpeg";
import coolerBackground2 from "../assets/coolerBackground-18-23.jpeg";
import coolerBackground3 from "../assets/coolerBackground-16-17.jpg";
import "./BarcodeGenerator.css";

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
    "18-23": coolerBackground2,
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
      link.download = `cooler-barcode-${barcodeValue.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80)}.png`;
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
    

      <div ref={previewRef} className={`label-preview section-${coolerSection}`} role="img" aria-label={isValid ? `Cooler with Pepsi label barcode ${barcodeValue}` : "Cooler with a blank barcode label"}>
        <img src={backgrounds[coolerSection]} alt="" className="label-background" />
        <div className="dynamic-barcode-area" aria-hidden="true">
          <svg
            ref={barcodeRef}
            className={coolerSection === "16-17" ? "barcode-svg only-16-17" : "barcode-svg"}
          />
          <div className="barcode-number">{isValid ? barcodeValue : ""}</div>
        </div>
      </div>
        <div className="input-section">
        <label htmlFor="cooler-section">Cooler Section</label>
        <select
          id="cooler-section"
          disabled={isDownloading}
          value={coolerSection}
          onChange={(event) => setCoolerSection(event.target.value)}
        >
          <option value="16-17">16–17</option>
          <option value="17-23">17–23</option>
          <option value="24-25">24–25</option>
        </select>
        <label htmlFor="barcode-number">Barcode Number</label>
        <input
          id="barcode-number"
          type="text"
          disabled={isDownloading}
          value={barcodeValue}
          onChange={(event) => setBarcodeValue(event.target.value)}
          placeholder="Enter barcode e.g. 02233234"
          aria-invalid={!isValid}
          aria-describedby="barcode-help"
        />
        <p id="barcode-help" className="barcode-help" role="status">
          {isValid
            ? "Your barcode appears on the cooler’s lower Pepsi label."
            : "Enter a barcode using English letters, numbers, or symbols."}
        </p>
        <button
          type="button"
          className="download-button"
          onClick={downloadBarcode}
          disabled={!isValid || isDownloading}
        >
          {isDownloading ? "Preparing image…" : "Download PNG"}
        </button>
        {downloadError && <p className="barcode-help" role="alert">{downloadError}</p>}
      </div>
    </div>
  );
}
