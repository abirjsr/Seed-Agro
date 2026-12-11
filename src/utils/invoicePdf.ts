import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { CompanyProfile, InvoiceDetails } from '../types';

const escapeHtml = (value?: string | number | null): string => {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const num = (val?: number | null): number => Number(val || 0);

const COMPANY_LOGO_PATH = '/assets/aistudio/IMG-20261009-WA0000_7f6c8d89.jpg';

async function loadLogoDataUrl(): Promise<string> {
  const absoluteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${COMPANY_LOGO_PATH}`
      : COMPANY_LOGO_PATH;
  try {
    const response = await fetch(absoluteUrl);
    if (!response.ok) return absoluteUrl;
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : absoluteUrl);
      reader.onerror = () => resolve(absoluteUrl);
      reader.readAsDataURL(blob);
    });
  } catch {
    return absoluteUrl;
  }
}

function buildInvoicePdfHtml(invoice: InvoiceDetails, company: CompanyProfile, logoSrc: string): string {
  const itemRows = invoice.items
    .map((item, idx) => `
      <tr>
        <td style="text-align:center;font-weight:500;">${idx + 1}</td>
        <td>
          <div style="font-weight:700;color:#1C1C1E;">${escapeHtml(item.productName)}</div>
          <div style="font-size:11px;color:#636366;margin-top:2px;">
            Variety: ${escapeHtml(item.subProductName)} &bull; (${item.productType === 'imported' ? 'Imported Hybrid' : 'Own Production'})
          </div>
        </td>
        <td style="text-align:center;font-weight:500;">${num(item.quantity)} ${escapeHtml(item.unit)}</td>
        <td style="text-align:right;">${num(item.unitPrice).toFixed(2)}</td>
        <td style="text-align:right;font-weight:700;">&#2547; ${num(item.lineTotal).toFixed(2)}</td>
      </tr>
    `)
    .join('');

  const fillerCount = Math.max(0, 4 - invoice.items.length);
  const fillerRows = Array.from({ length: fillerCount })
    .map(() => `
      <tr style="height:30px;">
        <td></td>
        <td></td>
        <td></td>
        <td style="text-align:right;color:#8E8E93;">&#2547;</td>
        <td style="text-align:right;color:#8E8E93;">-</td>
      </tr>
    `)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #1C1C1E;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Bengali", "SolaimanLipi", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .sheet {
      width: 794px;
      background: #ffffff;
      padding: 40px 44px;
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      padding-bottom: 20px;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 10px;
    }
    .logo-img {
      width: 56px;
      height: 56px;
      border-radius: 9999px;
      object-fit: cover;
      flex-shrink: 0;
      border: 1px solid #e5e7eb;
      background: #ffffff;
    }
    .company-name {
      margin: 0;
      font-size: 16px;
      font-weight: 800;
      color: #007AFF;
      text-transform: uppercase;
      letter-spacing: -0.2px;
    }
    .company-tagline {
      margin: 2px 0 0;
      font-size: 10px;
      color: #636366;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    .company-meta {
      font-size: 12px;
      line-height: 1.55;
      color: #3A3A3C;
    }
    .invoice-title-wrap {
      text-align: right;
    }
    .invoice-title {
      margin: 0;
      font-size: 34px;
      font-weight: 800;
      color: #007AFF;
      line-height: 1.1;
      letter-spacing: -0.5px;
    }
    .invoice-meta {
      margin-top: 10px;
      font-size: 12px;
      line-height: 1.7;
    }
    .accent-bar {
      height: 4px;
      width: 100%;
      background: #007AFF;
      margin-bottom: 22px;
    }
    .address-grid {
      display: flex;
      justify-content: space-between;
      gap: 32px;
      margin-bottom: 22px;
      font-size: 12px;
      line-height: 1.55;
    }
    .address-col {
      flex: 1;
    }
    .section-label {
      font-size: 11px;
      font-weight: 700;
      color: #007AFF;
      text-transform: uppercase;
      margin: 0 0 6px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 22px;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #d1d5db;
      padding: 8px 10px;
      vertical-align: middle;
    }
    th {
      background: #F9F9FB;
      font-size: 10.5px;
      font-weight: 700;
      color: #1C1C1E;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    .footer-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      font-size: 12px;
    }
    .footer-left {
      flex: 1;
      line-height: 1.55;
      color: #3A3A3C;
    }
    .totals-table {
      width: 290px;
      margin: 0;
      flex-shrink: 0;
    }
    .totals-table td {
      padding: 7px 11px;
      font-size: 12px;
    }
    .totals-label {
      font-size: 10.5px;
      font-weight: 700;
      color: #636366;
      text-transform: uppercase;
    }
    .total-final-row td {
      background: #F9F9FB;
      border-top: 2px solid #1C1C1E;
      padding: 10px 11px;
    }
  </style>
</head>
<body>
  <div class="sheet" id="pdf-invoice-sheet">
    <div class="header-row">
      <div>
        <div class="brand-row">
          <img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(company.name)}" class="logo-img" />
          <div>
            <h2 class="company-name">${escapeHtml(company.name)}</h2>
            <p class="company-tagline">${escapeHtml(company.tagline)}</p>
          </div>
        </div>
        <div class="company-meta">
          <div>${escapeHtml(company.streetAddress)}</div>
          <div>${escapeHtml(company.cityStateZip)}</div>
          <div>Phone: ${escapeHtml(company.phone)} &nbsp; Fax: ${escapeHtml(company.fax)}</div>
          <div>Email: ${escapeHtml(company.email)}</div>
        </div>
      </div>
      <div class="invoice-title-wrap">
        <h1 class="invoice-title">INVOICE</h1>
        <div class="invoice-meta">
          <div><strong>DATE:</strong> &nbsp; ${escapeHtml(invoice.date)}</div>
          <div><strong>INVOICE:</strong> &nbsp; <strong>${escapeHtml(invoice.invoiceNumber)}</strong></div>
        </div>
      </div>
    </div>

    <div class="accent-bar"></div>

    <div class="address-grid">
      <div class="address-col">
        <div class="section-label">Bill To:</div>
        <div style="font-weight:700;font-size:14px;color:#1C1C1E;">${escapeHtml(invoice.customerName)}</div>
        ${invoice.customerCompany ? `<div style="font-weight:500;color:#3A3A3C;">${escapeHtml(invoice.customerCompany)}</div>` : ''}
        ${invoice.customerAddress ? `<div style="color:#636366;">${escapeHtml(invoice.customerAddress)}</div>` : ''}
        ${invoice.customerCityStateZip ? `<div style="color:#636366;">${escapeHtml(invoice.customerCityStateZip)}</div>` : ''}
        ${invoice.customerPhone ? `<div style="color:#636366;">Phone: ${escapeHtml(invoice.customerPhone)}</div>` : ''}
      </div>
      <div class="address-col">
        <div class="section-label">Ship To:</div>
        <div style="font-weight:700;font-size:14px;color:#1C1C1E;">${escapeHtml(invoice.shipToName || invoice.customerName)}</div>
        <div style="font-weight:500;color:#3A3A3C;">${escapeHtml(invoice.shipToCompany || invoice.customerCompany)}</div>
        ${(invoice.shipToAddress || invoice.customerAddress) ? `<div style="color:#636366;">${escapeHtml(invoice.shipToAddress || invoice.customerAddress)}</div>` : ''}
        ${(invoice.shipToCityStateZip || invoice.customerCityStateZip) ? `<div style="color:#636366;">${escapeHtml(invoice.shipToCityStateZip || invoice.customerCityStateZip)}</div>` : ''}
        <div style="color:#636366;">Phone: ${escapeHtml(invoice.shipToPhone || invoice.customerPhone)}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="text-align:center;">SALESPERSON</th>
          <th style="text-align:center;">SHIP VIA</th>
          <th style="text-align:center;">SHIP DATE</th>
          <th style="text-align:center;">TERMS</th>
          <th style="text-align:center;">DUE DATE</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="text-align:center;">${escapeHtml(invoice.salesperson)}</td>
          <td style="text-align:center;">${escapeHtml(invoice.shipVia)}</td>
          <td style="text-align:center;">${escapeHtml(invoice.shipDate)}</td>
          <td style="text-align:center;font-weight:600;">${escapeHtml(invoice.terms)}</td>
          <td style="text-align:center;font-weight:600;">${escapeHtml(invoice.dueDate)}</td>
        </tr>
      </tbody>
    </table>

    <table>
      <thead>
        <tr>
          <th style="width:46px;text-align:center;">ID</th>
          <th style="text-align:left;">DESCRIPTION</th>
          <th style="width:96px;text-align:center;">QUANTITY</th>
          <th style="width:118px;text-align:right;">UNIT PRICE (&#2547;)</th>
          <th style="width:118px;text-align:right;">LINE TOTAL (&#2547;)</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
        ${fillerRows}
      </tbody>
    </table>

    <div class="footer-grid">
      <div class="footer-left">
        <div style="font-weight:600;">Make all checks payable to <strong style="color:#1C1C1E;">${escapeHtml(company.name)}</strong></div>
        <div style="font-size:11px;color:#636366;margin-top:3px;">
          If you have any questions concerning this invoice, contact ${escapeHtml(company.phone)}, ${escapeHtml(company.email)}
        </div>
        <div style="font-size:11px;color:#8E8E93;margin-top:4px;">
          Bank Routing: ${escapeHtml(company.routingNumber)} | Acct: ${escapeHtml(company.bankAccount)} (${escapeHtml(company.bankName)})
        </div>
        <div style="margin-top:16px;font-weight:800;font-size:14px;color:#1C1C1E;letter-spacing:0.3px;">
          THANK YOU FOR YOUR BUSINESS!
        </div>
        ${invoice.notes ? `
          <div style="margin-top:12px;padding:10px;border-radius:6px;background:#F9F9FB;border:1px solid #e5e7eb;font-size:11px;color:#636366;">
            <strong>Special Instructions:</strong> ${escapeHtml(invoice.notes)}
          </div>
        ` : ''}
      </div>

      <table class="totals-table">
        <tbody>
          <tr>
            <td class="totals-label">SUBTOTAL</td>
            <td style="text-align:right;font-weight:600;">&#2547; ${num(invoice.subtotal).toFixed(2)}</td>
          </tr>
          <tr>
            <td class="totals-label">TAX / VAT RATE</td>
            <td style="text-align:right;">${num(invoice.taxRate).toFixed(2)}%</td>
          </tr>
          <tr>
            <td class="totals-label">SALES TAX / VAT</td>
            <td style="text-align:right;">&#2547; ${num(invoice.salesTax).toFixed(2)}</td>
          </tr>
          <tr>
            <td class="totals-label">SHIPPING &amp; HANDLING</td>
            <td style="text-align:right;">${num(invoice.shippingHandling) > 0 ? `&#2547; ${num(invoice.shippingHandling).toFixed(2)}` : '-'}</td>
          </tr>
          ${num(invoice.discount) > 0 ? `
            <tr>
              <td class="totals-label" style="color:#34C759;">DISCOUNT</td>
              <td style="text-align:right;color:#34C759;font-weight:600;">-&#2547; ${num(invoice.discount).toFixed(2)}</td>
            </tr>
          ` : ''}
          <tr class="total-final-row">
            <td style="font-weight:800;font-size:13px;color:#1C1C1E;">TOTAL</td>
            <td style="text-align:right;font-weight:800;font-size:15px;color:#007AFF;">&#2547; ${num(invoice.total).toFixed(2)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
}

export async function downloadInvoicePdf(
  invoice: InvoiceDetails,
  company: CompanyProfile
): Promise<void> {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '820px';
  iframe.style.height = '1200px';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  try {
    const logoSrc = await loadLogoDataUrl();
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      throw new Error('Could not initialize PDF rendering frame.');
    }

    doc.open();
    doc.write(buildInvoicePdfHtml(invoice, company, logoSrc));
    doc.close();

    // Wait for embedded images & layout to finish decoding
    const imgs = Array.from(doc.images);
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.onload = () => res();
              img.onerror = () => res();
            })
      )
    );
    await new Promise((resolve) => setTimeout(resolve, 100));

    const target = doc.getElementById('pdf-invoice-sheet') || doc.body;
    const canvas = await html2canvas(target, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: target.scrollWidth || 794,
      windowHeight: target.scrollHeight || 1123
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 8;
    const contentWidth = pageWidth - margin * 2;
    const contentHeight = pageHeight - margin * 2;

    const imgWidth = contentWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    if (imgHeight <= contentHeight) {
      const imgData = canvas.toDataURL('image/png', 1.0);
      pdf.addImage(imgData, 'PNG', margin, margin, imgWidth, imgHeight, undefined, 'FAST');
    } else {
      // Paginate tall invoices cleanly across multiple A4 pages
      const pxPerMm = canvas.width / imgWidth;
      const sliceHeightPx = Math.floor(contentHeight * pxPerMm);
      let offsetPx = 0;
      let pageIndex = 0;

      while (offsetPx < canvas.height) {
        const currentSlicePx = Math.min(sliceHeightPx, canvas.height - offsetPx);
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = currentSlicePx;

        const ctx = pageCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(
            canvas,
            0,
            offsetPx,
            canvas.width,
            currentSlicePx,
            0,
            0,
            canvas.width,
            currentSlicePx
          );
        }

        if (pageIndex > 0) {
          pdf.addPage();
        }
        const sliceHeightMm = currentSlicePx / pxPerMm;
        pdf.addImage(
          pageCanvas.toDataURL('image/png', 1.0),
          'PNG',
          margin,
          margin,
          imgWidth,
          sliceHeightMm,
          undefined,
          'FAST'
        );

        offsetPx += currentSlicePx;
        pageIndex++;
      }
    }

    const safeNumber = (invoice.invoiceNumber || invoice.id).replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeDate = (invoice.date || new Date().toISOString().split('T')[0]).replace(/[^a-zA-Z0-9_-]/g, '-');
    pdf.save(`Invoice_${safeNumber}_${safeDate}.pdf`);
  } finally {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }
}
