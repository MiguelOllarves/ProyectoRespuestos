import {
  PAYMENT_METHOD_LABELS,
  computeSaleItemTotalUsd,
  type PaymentMethod,
  type PosSaleItem,
} from '../../data/barberHqStore';

export type PrintableDocKind = 'nota_servicio' | 'presupuesto' | 'cortesia';

export interface PrintableBarberDoc {
  kind: PrintableDocKind;
  docNumber: string;
  branchName: string;
  branchZone: string;
  branchPhone: string;
  dateLabel: string;
  cashierLabel: string;
  barberName: string;
  clientName: string;
  clientPhone?: string;
  clientCedula?: string;
  paymentMethod?: PaymentMethod;
  items: PosSaleItem[];
  nominalUsd: number;
  totalUsd: number;
  bcvRate: number;
  totalBs: number;
  barberCommissionUsd?: number;
  courtesyReason?: string;
}

function escapeHtml(value: string): string {
  return (value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const DOC_TITLES: Record<PrintableDocKind, string> = {
  nota_servicio: 'NOTA DE SERVICIO',
  presupuesto: 'PRESUPUESTO DE SERVICIOS Y PRODUCTOS',
  cortesia: 'TICKET DE CORTESÍA AUTORIZADA',
};

export function printBarberDocument(doc: PrintableBarberDoc): boolean {
  if (typeof window === 'undefined') return false;

  const popup = window.open('', '_blank', 'width=460,height=740');
  if (!popup) return false;

  const isCourtesy = doc.kind === 'cortesia';
  const isQuote = doc.kind === 'presupuesto';
  const rowsHtml = doc.items
    .map((item) => {
      const sub = computeSaleItemTotalUsd(item);
      return `
        <tr>
          <td style="padding:6px 4px;border-bottom:1px dashed #cbd5e1;font-weight:700;">${item.qty}x</td>
          <td style="padding:6px 4px;border-bottom:1px dashed #cbd5e1;">
            ${escapeHtml(item.name)}
            ${item.discountPct > 0 ? `<div style="font-size:10px;color:#64748b;">Desc. ${item.discountPct}%</div>` : ''}
          </td>
          <td style="padding:6px 4px;border-bottom:1px dashed #cbd5e1;text-align:right;font-family:monospace;">$${item.priceUsd.toFixed(2)}</td>
          <td style="padding:6px 4px;border-bottom:1px dashed #cbd5e1;text-align:right;font-family:monospace;font-weight:700;">$${sub.toFixed(2)}</td>
        </tr>`;
    })
    .join('');

  const bannerHtml = isCourtesy
    ? `<div style="margin:12px 0;padding:10px;border:2px solid #7c3aed;background:#f5f3ff;border-radius:8px;text-align:center;">
         <div style="font-weight:900;font-size:12px;color:#5b21b6;letter-spacing:0.5px;">CORTESÍA AUTORIZADA ($0.00 AL CLIENTE)</div>
         <div style="font-size:11px;color:#6d28d9;margin-top:3px;">Valor referencial: $${doc.nominalUsd.toFixed(2)} USD</div>
         ${doc.courtesyReason ? `<div style="font-size:11px;color:#334155;margin-top:4px;">Motivo: ${escapeHtml(doc.courtesyReason)}</div>` : ''}
         ${
           doc.barberCommissionUsd !== undefined
             ? `<div style="font-size:10px;color:#475569;margin-top:4px;border-top:1px dashed #ddd6fe;padding-top:4px;">Control interno: Comisión barbero (50%) = $${doc.barberCommissionUsd.toFixed(2)} USD · Ingreso local: $0.00</div>`
             : ''
         }
       </div>`
    : isQuote
      ? `<div style="margin:12px 0;padding:8px;border:1px solid #0284c7;background:#f0f9ff;border-radius:8px;text-align:center;font-size:11px;color:#0369a1;font-weight:700;">
           PRESUPUESTO INFORMATIVO (VÁLIDO POR 48 HORAS) — NO VALE COMO RECIBO DE PAGO
         </div>`
      : '';

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(DOC_TITLES[doc.kind])} · ${escapeHtml(doc.docNumber)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #f8fafc;
    }
    .ticket {
      max-width: 360px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 18px;
    }
    .actions {
      max-width: 360px;
      margin: 12px auto 0;
      display: flex;
      gap: 8px;
    }
    .btn {
      flex: 1;
      border: 0;
      border-radius: 999px;
      padding: 10px 14px;
      font-weight: 800;
      font-size: 12px;
      cursor: pointer;
    }
    .btn-print { background: #4F7CF7; color: #fff; }
    .btn-close { background: #e2e8f0; color: #0f172a; }
    @media print {
      body { background: #fff; padding: 0; }
      .ticket { border: 0; max-width: 100%; padding: 6px; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="ticket">
    <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:10px;">
      <div style="font-size:11px;font-weight:900;letter-spacing:1.4px;color:#4F7CF7;">BARBER OFFICE PRO</div>
      <div style="font-size:15px;font-weight:900;margin-top:2px;">${escapeHtml(doc.branchName)}</div>
      <div style="font-size:11px;color:#475569;">${escapeHtml(doc.branchZone)} · Tel: ${escapeHtml(doc.branchPhone)}</div>
      <div style="margin-top:8px;display:inline-block;padding:4px 10px;border-radius:999px;background:#0f172a;color:#fff;font-size:10px;font-weight:900;letter-spacing:0.6px;">
        ${escapeHtml(DOC_TITLES[doc.kind])}
      </div>
      <div style="font-family:monospace;font-size:11px;font-weight:800;margin-top:5px;">
        Folio: ${escapeHtml(doc.docNumber)} · ${escapeHtml(doc.dateLabel)}
      </div>
    </div>

    <div style="margin-top:10px;font-size:11px;line-height:1.5;border-bottom:1px dashed #cbd5e1;padding-bottom:8px;">
      <div><strong>Cliente:</strong> ${escapeHtml(doc.clientName)}${doc.clientCedula ? ` (${escapeHtml(doc.clientCedula)})` : ''}</div>
      ${doc.clientPhone ? `<div><strong>Teléfono:</strong> ${escapeHtml(doc.clientPhone)}</div>` : ''}
      <div><strong>Barbero asignado:</strong> ${escapeHtml(doc.barberName)}</div>
      <div><strong>Procesado por:</strong> ${escapeHtml(doc.cashierLabel)}</div>
      ${
        doc.paymentMethod
          ? `<div><strong>Método de pago:</strong> ${escapeHtml(PAYMENT_METHOD_LABELS[doc.paymentMethod])}</div>`
          : ''
      }
    </div>

    ${bannerHtml}

    <table style="width:100%;border-collapse:collapse;font-size:11px;margin-top:8px;">
      <thead>
        <tr style="border-bottom:1.5px solid #0f172a;text-align:left;font-size:10px;text-transform:uppercase;color:#475569;">
          <th style="padding:4px;">Cant</th>
          <th style="padding:4px;">Descripción</th>
          <th style="padding:4px;text-align:right;">P.Unit</th>
          <th style="padding:4px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div style="margin-top:12px;border-top:2px solid #0f172a;padding-top:8px;font-size:12px;">
      <div style="display:flex;justify-content:space-between;font-weight:900;font-size:15px;">
        <span>${isQuote ? 'TOTAL PRESUPUESTO' : isCourtesy ? 'TOTAL A PAGAR' : 'TOTAL PAGADO'}</span>
        <span style="font-family:monospace;">$${doc.totalUsd.toFixed(2)} USD</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;margin-top:3px;">
        <span>Equivalente BCV (${doc.bcvRate.toFixed(2)} Bs/$)</span>
        <span style="font-family:monospace;font-weight:700;">${doc.totalBs.toLocaleString('es-VE')} Bs</span>
      </div>
    </div>

    <div style="margin-top:14px;text-align:center;font-size:10px;color:#64748b;border-top:1px dashed #cbd5e1;padding-top:8px;">
      ${
        isQuote
          ? 'Presenta este presupuesto en Caja para confirmar tu servicio.'
          : '¡Gracias por confiar tu estilo en nuestras manos!'
      }
      <div style="margin-top:2px;font-weight:700;">BARBER OFFICE PRO · El software administrativo profesional para barberías</div>
    </div>
  </div>

  <div class="actions">
    <button class="btn btn-print" onclick="window.print()">🖨️ Imprimir ahora</button>
    <button class="btn btn-close" onclick="window.close()">Cerrar</button>
  </div>

  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`;

  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  return true;
}
