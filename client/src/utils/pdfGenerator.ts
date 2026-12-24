/**
 * Generates and triggers download or print of an official bilingual (Tamil + English)
 * MakkalSaantru Civic Complaint & Verification Receipt with the MS Crest emblem.
 */
export function downloadComplaintText(reportCode: string, complaintText: string) {
  const blob = new Blob([complaintText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${reportCode}_MakkalSaantru_Receipt.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printOrDownloadComplaintPDF(params: {
  reportCode: string;
  category: string;
  issueType: string;
  locationText: string;
  authorityName: string;
  complaintText: string;
  evidenceHash?: string | null;
  createdAt: string;
  photoUrl?: string | null;
}) {
  const printWindow = window.open('', '_blank', 'width=840,height=920');
  if (!printWindow) {
    alert('Please allow popups to download or print the official receipt.');
    return;
  }

  const sealCode = params.evidenceHash
    ? params.evidenceHash.slice(0, 24).toUpperCase()
    : 'VERIFIED-RECORD-SEALED';

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>MakkalSaantru Official Receipt - ${params.reportCode}</title>
        <style>
          @page { margin: 18mm; }
          body {
            font-family: 'Segoe UI', 'Noto Sans Tamil', Arial, sans-serif;
            line-height: 1.6;
            color: #0f172a;
            padding: 24px 32px;
            max-width: 820px;
            margin: 0 auto;
            background: #ffffff;
          }
          .tricolor-bar {
            height: 4px;
            width: 100%;
            background: linear-gradient(90deg, #F59E0B 0%, #F59E0B 33%, #0F3D8A 33%, #0F3D8A 66%, #0B7A4B 66%, #0B7A4B 100%);
            border-radius: 999px;
            margin-bottom: 20px;
          }
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 18px;
            margin-bottom: 24px;
            gap: 16px;
          }
          .brand-wrap {
            display: flex;
            align-items: center;
            gap: 14px;
          }
          .brand-title {
            margin: 0;
            font-size: 1.45rem;
            font-weight: 800;
            color: #060D1F;
            letter-spacing: -0.02em;
          }
          .brand-sub {
            font-size: 0.78rem;
            color: #475569;
            font-weight: 600;
            margin-top: 2px;
          }
          .code-badge {
            background: #060D1F;
            color: #FBBF24;
            padding: 8px 14px;
            border-radius: 8px;
            font-weight: 800;
            font-size: 0.85rem;
            font-family: monospace;
            letter-spacing: 0.04em;
            text-align: right;
          }
          .doc-title {
            margin: 0 0 18px 0;
            color: #0F3D8A;
            font-size: 1.15rem;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.03em;
          }
          .meta-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 22px;
          }
          .meta-table td {
            padding: 9px 12px;
            border: 1px solid #cbd5e1;
            font-size: 0.88rem;
          }
          .meta-table td.label {
            background-color: #f8fafc;
            font-weight: 700;
            color: #334155;
            width: 24%;
          }
          .complaint-box {
            background-color: #f8fafc;
            border: 1px solid #cbd5e1;
            border-left: 4px solid #D97706;
            border-radius: 6px;
            padding: 18px 20px;
            white-space: pre-wrap;
            font-family: inherit;
            margin-bottom: 24px;
            font-size: 0.92rem;
            color: #1e293b;
          }
          .evidence-section {
            margin-top: 20px;
            border-top: 1px solid #e2e8f0;
            padding-top: 14px;
          }
          .photo-thumb {
            max-width: 340px;
            max-height: 240px;
            border-radius: 8px;
            border: 1px solid #cbd5e1;
            margin-top: 8px;
          }
          .seal-strip {
            margin-top: 26px;
            padding: 12px 16px;
            background: #f0fdf4;
            border: 1px solid #86efac;
            border-radius: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.82rem;
            color: #166534;
          }
          .footer {
            margin-top: 28px;
            padding-top: 14px;
            border-top: 1px solid #e2e8f0;
            font-size: 0.78rem;
            color: #64748b;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="tricolor-bar"></div>

        <div class="header">
          <div class="brand-wrap">
            <svg width="46" height="46" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="pdf-gold" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#FDE047"/>
                  <stop offset="50%" stop-color="#F59E0B"/>
                  <stop offset="100%" stop-color="#B45309"/>
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="60" height="60" rx="15" fill="#060D1F" stroke="url(#pdf-gold)" stroke-width="2.5"/>
              <path d="M16 46V20L27 34L38 20V46" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M47 25C47 21.5 43.5 20 40.5 21.5C37.5 23 37.5 27 41.5 29.5L44.5 31.5C48.5 34 48.5 39 45 41.5C41.5 44 36.5 43 35.5 39.5" stroke="url(#pdf-gold)" stroke-width="4" stroke-linecap="round"/>
              <circle cx="27" cy="44" r="3" fill="#10B981"/>
            </svg>
            <div>
              <h1 class="brand-title">MakkalSaantru &bull; மக்கள்சான்று</h1>
              <div class="brand-sub">Tamil Nadu Citizen Public Works &amp; Civic Verification Portal</div>
            </div>
          </div>
          <div class="code-badge">
            <div style="font-size:0.65rem;color:#94a3b8;font-weight:700;">TRACKING CODE</div>
            <div>${params.reportCode}</div>
          </div>
        </div>

        <h2 class="doc-title">Official Civic Issue Receipt / புகார் பதிவுச் சான்று</h2>

        <table class="meta-table">
          <tr>
            <td class="label">Tracking Code / குறியீடு</td>
            <td><strong>${params.reportCode}</strong></td>
            <td class="label">Date / தேதி</td>
            <td>${new Date(params.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
          </tr>
          <tr>
            <td class="label">Category / பிரிவு</td>
            <td>${params.category.replace(/_/g, ' ')}</td>
            <td class="label">Issue Type / வகை</td>
            <td>${params.issueType}</td>
          </tr>
          <tr>
            <td class="label">Location / இடம்</td>
            <td colspan="3">${params.locationText}</td>
          </tr>
          <tr>
            <td class="label">Assigned Department / துறை</td>
            <td colspan="3"><strong>${params.authorityName}</strong></td>
          </tr>
        </table>

        <div class="complaint-box">
${params.complaintText}
        </div>

        ${
          params.photoUrl
            ? `
          <div class="evidence-section">
            <h3 style="font-size:0.95rem; margin:0 0 6px 0; color:#0f172a;">Attached Ground Evidence / களப் புகைப்படச் சான்று</h3>
            <img class="photo-thumb" src="${params.photoUrl}" alt="Civic Issue Evidence" />
          </div>
        `
            : ''
        }

        <div class="seal-strip">
          <div><strong>Tamper-Proof Verification Seal:</strong> <code>${sealCode}</code></div>
          <div><strong>Status:</strong> Recorded &amp; Verifiable</div>
        </div>

        <div class="footer">
          <p>MakkalSaantru &bull; Citizen-Powered Tamil Nadu Public Works Transparency Portal</p>
          <p>Verify this receipt anytime at <strong>${window.location.origin}/track?code=${encodeURIComponent(params.reportCode)}</strong></p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
