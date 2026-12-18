import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ComputedInvoiceSummary } from '../../shared/finance';
import { round2 } from '../../shared/finance';
import type { BusinessProfile } from '../types';

export interface PdfInvoiceData {
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  place_of_supply: string;
  payment_terms: string;
  status: string;
  payment_status: string;
  tax_mode: 'EXCLUSIVE' | 'INCLUSIVE';
  amount_paid: number;
  notes?: string;
  terms_and_conditions?: string;
  customer: {
    name: string;
    billing_address: string;
    state: string;
    phone?: string;
    email?: string;
    gstin?: string;
  };
  business: Partial<BusinessProfile> | null;
  summary: ComputedInvoiceSummary;
  currency?: string;
}

function pdfMoney(val: number, currency = 'INR'): string {
  const prefix = currency === 'USD' ? 'USD ' : currency === 'EUR' ? 'EUR ' : 'INR ';
  const num = round2(Number(val) || 0);
  const formatted =
    currency === 'INR'
      ? Math.abs(num).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : Math.abs(num).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  return `${num < 0 ? '-' : ''}${prefix}${formatted}`;
}

async function loadImageAsDataUrl(src: string): Promise<string | null> {
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateInvoicePdf(data: PdfInvoiceData): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const currency = data.currency || 'INR';

  // Load business logo or ARROSA logo
  const logoSrc = data.business?.logo_url || '/arrosa-logo.png';
  const logoDataUrl = (await loadImageAsDataUrl(logoSrc)) || (await loadImageAsDataUrl('/arrosa-logo.png'));

  // Top Header Bar
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', margin, 14, 38, 12, undefined, 'FAST');
    } catch {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(20, 43, 80);
      doc.text(data.business?.business_name || 'ARROSA FINANCE', margin, 22);
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(20, 43, 80);
    doc.text(data.business?.business_name || 'ARROSA FINANCE', margin, 22);
  }

  // Right Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(20, 43, 80);
  doc.text('TAX INVOICE', pageWidth - margin, 20, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(117, 128, 146);
  doc.text(`Invoice #: ${data.invoice_number}`, pageWidth - margin, 26, { align: 'right' });
  doc.text(`Status: ${data.payment_status.replace(/_/g, ' ')}`, pageWidth - margin, 31, {
    align: 'right',
  });

  // Divider
  doc.setDrawColor(229, 234, 240);
  doc.line(margin, 36, pageWidth - margin, 36);

  // Billed By & Billed To Columns
  let y = 43;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(117, 128, 146);
  doc.text('BILLED BY', margin, y);
  doc.text('BILLED TO', pageWidth / 2 + 4, y);

  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(24, 34, 48);
  const bizName = data.business?.business_name || 'Your Business Name';
  doc.text(bizName, margin, y);
  doc.text(data.customer.name || 'Customer', pageWidth / 2 + 4, y);

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 92, 108);

  const bizLines = [
    data.business?.address,
    [data.business?.city, data.business?.state, data.business?.pin_code].filter(Boolean).join(', '),
    data.business?.gstin ? `GSTIN: ${data.business.gstin}` : null,
    data.business?.phone ? `Phone: ${data.business.phone}` : null,
    data.business?.email ? `Email: ${data.business.email}` : null,
  ].filter(Boolean) as string[];

  const custLines = [
    ...doc.splitTextToSize(data.customer.billing_address || '', 78),
    data.customer.state ? `State: ${data.customer.state}` : null,
    data.customer.gstin ? `GSTIN: ${data.customer.gstin}` : null,
    data.customer.phone ? `Phone: ${data.customer.phone}` : null,
    data.customer.email ? `Email: ${data.customer.email}` : null,
  ].filter(Boolean) as string[];

  const maxInfoLines = Math.max(bizLines.length, custLines.length);
  for (let i = 0; i < maxInfoLines; i++) {
    if (bizLines[i]) doc.text(String(bizLines[i]), margin, y + i * 4.5);
    if (custLines[i]) doc.text(String(custLines[i]), pageWidth / 2 + 4, y + i * 4.5);
  }

  y += maxInfoLines * 4.5 + 6;

  // Invoice Metadata Strip
  doc.setFillColor(247, 249, 252);
  doc.setDrawColor(229, 234, 240);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 15, 2, 2, 'FD');

  const metaCols = [
    { label: 'INVOICE DATE', val: data.invoice_date },
    { label: 'DUE DATE', val: data.due_date },
    { label: 'PAYMENT TERMS', val: data.payment_terms },
    { label: 'PLACE OF SUPPLY', val: data.place_of_supply || '-' },
  ];
  const colW = (pageWidth - margin * 2) / 4;
  metaCols.forEach((m, idx) => {
    const x = margin + 4 + idx * colW;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(117, 128, 146);
    doc.text(m.label, x, y + 5.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(20, 43, 80);
    doc.text(String(m.val), x, y + 11);
  });

  y += 22;

  // Itemized Table
  const tableRows = data.summary.items.map((item, idx) => [
    String(idx + 1),
    item.description ? `${item.item_name}\n${item.description}` : item.item_name,
    `${item.quantity} ${item.unit}`,
    pdfMoney(item.rate, currency),
    `${item.gst_rate}%`,
    pdfMoney(item.taxable_amount, currency),
    pdfMoney(item.line_total, currency),
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['#', 'Item & Description', 'Qty', 'Rate', 'GST', 'Taxable', 'Total']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [20, 43, 80],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: 3,
    },
    bodyStyles: {
      textColor: [24, 34, 48],
      fontSize: 8.5,
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [250, 251, 253],
    },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 20, halign: 'right' },
      3: { cellWidth: 26, halign: 'right' },
      4: { cellWidth: 14, halign: 'center' },
      5: { cellWidth: 27, halign: 'right' },
      6: { cellWidth: 29, halign: 'right', fontStyle: 'bold' },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Bottom Section: Bank Details on Left, GST & Total Summary on Right
  const leftX = margin;
  const rightBoxX = pageWidth - margin - 78;
  let leftY = finalY;

  if (data.business?.bank_name || data.business?.account_number || data.business?.upi_id) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(20, 43, 80);
    doc.text('PAYMENT DETAILS', leftX, leftY);
    leftY += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 92, 108);
    if (data.business.bank_name) {
      doc.text(`Bank: ${data.business.bank_name}`, leftX, leftY);
      leftY += 4.5;
    }
    if (data.business.account_name) {
      doc.text(`Account Name: ${data.business.account_name}`, leftX, leftY);
      leftY += 4.5;
    }
    if (data.business.account_number) {
      doc.text(`Account No: ${data.business.account_number}`, leftX, leftY);
      leftY += 4.5;
    }
    if (data.business.ifsc_code) {
      doc.text(`IFSC: ${data.business.ifsc_code}`, leftX, leftY);
      leftY += 4.5;
    }
    if (data.business.upi_id) {
      doc.text(`UPI ID: ${data.business.upi_id}`, leftX, leftY);
      leftY += 4.5;
    }
  }

  let rightY = finalY;
  const summaryRows: Array<[string, string, boolean?]> = [
    ['Subtotal', pdfMoney(data.summary.subtotal, currency)],
  ];
  if (data.summary.discount_amount > 0) {
    summaryRows.push(['Discount', `-${pdfMoney(data.summary.discount_amount, currency)}`]);
  }
  summaryRows.push([
    `Taxable Amount (${data.tax_mode === 'INCLUSIVE' ? 'Tax Incl.' : 'Tax Excl.'})`,
    pdfMoney(data.summary.taxable_amount, currency),
  ]);
  if (data.summary.is_intra_state) {
    summaryRows.push(['CGST', pdfMoney(data.summary.cgst_total, currency)]);
    summaryRows.push(['SGST', pdfMoney(data.summary.sgst_total, currency)]);
  } else {
    summaryRows.push(['IGST', pdfMoney(data.summary.igst_total, currency)]);
  }
  summaryRows.push(['Grand Total', pdfMoney(data.summary.grand_total, currency), true]);
  summaryRows.push(['Amount Paid', pdfMoney(data.amount_paid, currency)]);
  const balance = round2(Math.max(0, data.summary.grand_total - data.amount_paid));
  summaryRows.push(['Balance Due', pdfMoney(balance, currency), true]);

  summaryRows.forEach(([label, val, bold]) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 9.5 : 8.5);
    doc.setTextColor(bold ? 20 : 80, bold ? 43 : 92, bold ? 80 : 108);
    doc.text(label, rightBoxX, rightY);
    doc.text(val, pageWidth - margin, rightY, { align: 'right' });
    rightY += 5.5;
  });

  let notesY = Math.max(leftY, rightY) + 8;
  if (notesY > 265) {
    doc.addPage();
    notesY = 20;
  }

  if (data.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(20, 43, 80);
    doc.text('NOTES', margin, notesY);
    notesY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 92, 108);
    const lines = doc.splitTextToSize(data.notes, pageWidth - margin * 2);
    doc.text(lines, margin, notesY);
    notesY += lines.length * 4.5 + 4;
  }

  if (data.terms_and_conditions) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(20, 43, 80);
    doc.text('TERMS & CONDITIONS', margin, notesY);
    notesY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 92, 108);
    const lines = doc.splitTextToSize(data.terms_and_conditions, pageWidth - margin * 2);
    doc.text(lines, margin, notesY);
  }

  // Footer with ARROSA brand mark
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(229, 234, 240);
  doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(117, 128, 146);
  doc.text('Generated with ARROSA Finance • Run Your Business. Not Your Paperwork.', margin, pageHeight - 10);
  doc.text(`Invoice ${data.invoice_number}`, pageWidth - margin, pageHeight - 10, { align: 'right' });

  doc.save(`${data.invoice_number || 'invoice'}.pdf`);
}
