import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import type { ScanResult } from "../types";

const PAGE_MARGIN = 20;
const PAGE_WIDTH = 210;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;

function getThreatColor(level: string) {
  if (level === "Safe") return [16, 185, 129]; // emerald
  if (level === "Suspicious") return [245, 158, 11]; // amber
  return [244, 63, 94]; // rose
}

export function downloadReportPdf(scan: ScanResult): void {
  const doc = new jsPDF({ format: "a4" });
  let y = PAGE_MARGIN;

  const details = scan.details;
  const threatRgb = getThreatColor(scan.threat_level);

  // --- Header ---
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42); // slate-950
  doc.text("SecureScan Security Report", PAGE_MARGIN, y);
  y += 12;

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date().toLocaleString()}`, PAGE_MARGIN, y);
  y += 14;

  // --- Target URL ---
  doc.setFontSize(12);
  doc.setTextColor(51, 65, 85);
  doc.text("Target URL", PAGE_MARGIN, y);
  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  const urlLines = doc.splitTextToSize(scan.url, CONTENT_WIDTH);
  doc.text(urlLines, PAGE_MARGIN, y);
  y += urlLines.length * 6 + 8;

  // --- Verdict Section ---
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(...threatRgb);
  doc.setLineWidth(0.8);
  doc.roundedRect(PAGE_MARGIN, y, CONTENT_WIDTH, 24, 2, 2, "FD");
  doc.setFontSize(11);
  doc.setTextColor(...threatRgb);
  doc.setFont("helvetica", "bold");
  doc.text(`${scan.threat_level} - Risk Score: ${scan.risk_score}/100`, PAGE_MARGIN + 6, y + 10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(9);
  const verdictText = details?.verdict || "Analysis complete.";
  const verdictLines = doc.splitTextToSize(verdictText, CONTENT_WIDTH - 12);
  doc.text(verdictLines, PAGE_MARGIN + 6, y + 18);
  y += 32;

  // --- Summary ---
  if (details?.summary) {
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.setFont("helvetica", "bold");
    doc.text("AI Threat Intelligence Summary", PAGE_MARGIN, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    const summaryLines = doc.splitTextToSize(details.summary, CONTENT_WIDTH);
    doc.text(summaryLines, PAGE_MARGIN, y);
    y += summaryLines.length * 5 + 10;
  }

  // --- Basic Information Table ---
  const ipAddr = details?.dns?.address ?? details?.ip_address ?? "—";
  const sslStatus = details?.ssl_status ?? (details?.ssl?.valid ? "Valid" : details?.ssl?.msg || "—");
  const protocol = details?.protocol ?? (scan.url?.startsWith("https") ? "HTTPS" : "HTTP");
  const basicRows: string[][] = [
    ["Domain", details?.domain || "—"],
    ["IP Address", String(ipAddr)],
    ["Protocol", protocol],
    ["SSL Status", sslStatus],
    ["Hosting Provider", details?.hosting?.provider || "—"],
    ["Country", details?.hosting?.country || "—"],
    ["Domain Age", details?.technical_details?.domain_age || "—"],
  ];
  autoTable(doc, {
    head: [["Field", "Value"]],
    body: basicRows,
    startY: y,
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    theme: "plain",
    headStyles: { fillColor: [30, 41, 59], textColor: [248, 250, 252], fontStyle: "bold" },
    bodyStyles: { textColor: [51, 65, 85], fontSize: 9 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  y = (doc as any).lastAutoTable.finalY + 12;

  // --- Technical Indicators ---
  const techDetails = details?.technical_details;
  if (techDetails) {
    const techRows: string[][] = [
      ["Malware Detection", techDetails.malware ? "Detected" : "Clean"],
      ["Phishing Patterns", techDetails.phishing ? "Detected" : "Clean"],
      ["Suspicious Scripts", techDetails.suspicious_scripts ? "Detected" : "Clean"],
      ["Blacklist Status", techDetails.blacklisted ? "Detected" : "Clean"],
      ["URL Shortener", techDetails.shortener_used ? "Yes" : "No"],
      ["IP as Hostname", techDetails.ip_as_domain ? "Yes" : "No"],
      ["Obfuscation", techDetails.obfuscation ? "Detected" : "None"],
      ["Redirects", techDetails.redirects ? "Yes" : "No"],
      ["Brand Similarity", techDetails.brand_similarity || "None"],
    ];
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.setFont("helvetica", "bold");
    doc.text("Technical Indicators", PAGE_MARGIN, y);
    y += 6;
    autoTable(doc, {
      head: [["Indicator", "Status"]],
      body: techRows,
      startY: y,
      margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
      theme: "plain",
      headStyles: { fillColor: [30, 41, 59], textColor: [248, 250, 252], fontStyle: "bold" },
      bodyStyles: { textColor: [51, 65, 85], fontSize: 9 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    y = (doc as any).lastAutoTable.finalY + 12;
  }

  // --- Indicators List ---
  if (details?.indicators && details.indicators.length > 0) {
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.setFont("helvetica", "bold");
    doc.text("Security Indicators", PAGE_MARGIN, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    for (const ind of details.indicators.slice(0, 15)) {
      if (y > 270) {
        doc.addPage();
        y = PAGE_MARGIN;
      }
      const lines = doc.splitTextToSize(`• ${ind}`, CONTENT_WIDTH - 4);
      doc.text(lines, PAGE_MARGIN + 4, y);
      y += lines.length * 5 + 2;
    }
    y += 8;
  }

  // --- Footer ---
  if (y > 250) {
    doc.addPage();
    y = PAGE_MARGIN;
  }
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `SecureScan URL Threat Intelligence Platform | Report ID: ${scan.id} | ${new Date(scan.created_at).toLocaleString()}`,
    PAGE_MARGIN,
    290
  );

  // Download
  const safeUrl = scan.url.replace(/[^a-z0-9-]/gi, "-").slice(0, 40);
  const filename = `SecureScan-Report-${safeUrl || "scan"}-${Date.now()}.pdf`;
  doc.save(filename);
}
