import { formatDateTime } from "@/lib/format"
import { conditionLabel } from "@/lib/listings"
import { orderReference, sellerDisplayName, type Order } from "@/lib/orders"

/**
 * A one-page A4 payment receipt for a paid order, built in the browser.
 * jsPDF (~350 kB) is imported on first use, so it stays out of the page's
 * bundle.
 *
 * jsPDF's built-in fonts only cover Latin-1, so the taka sign is written as
 * "BDT" and other characters outside it (e.g. Bangla) become "?".
 */

const BRAND = "#0e6b66"
const INK = "#1c1917"
const MUTED = "#78716c"
const LINE = "#e7e5e4"

const amountFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
})

function bdt(amount: number): string {
  return `BDT ${amountFormatter.format(amount)}`
}

/** Text jsPDF's standard fonts can draw. */
function pdfText(value: string | null | undefined): string {
  return (
    (value ?? "")
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[–—]/g, "-")
      .replace(/…/g, "...")
      .replace(/৳/g, "BDT ")
      // Narrow and thin spaces (e.g. before "pm" in some locales).
      .replace(/[\u2000-\u200a\u202f\u205f]/g, " ")
      .replace(/[^\n\x20-\x7e\xa0-\xff]/g, "?")
  )
}

export function receiptFileName(order: Order): string {
  return `bechedaw-receipt-${orderReference(order._id).slice(1)}.pdf`
}

export async function downloadReceipt(order: Order): Promise<void> {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const page = doc.internal.pageSize
  const width = page.getWidth()
  const margin = 56
  const right = width - margin
  const contentWidth = right - margin
  let y = margin

  const payment = order.payment ?? null
  const refunded =
    order.paymentStatus === "refunded" || payment?.status === "refunded"
  const seller = sellerDisplayName(order)
  const address = order.shippingAddress

  doc.setProperties({
    title: `Receipt ${orderReference(order._id)}`,
    author: "Bechedaw.com",
    subject: "Payment receipt",
  })

  // Header: brand on the left, document title on the right.
  doc.setFont("helvetica", "bold").setFontSize(20).setTextColor(INK)
  doc.text("Bechedaw", margin, y + 6)
  doc.setTextColor(BRAND)
  doc.text(".com", margin + doc.getTextWidth("Bechedaw"), y + 6)
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(MUTED)
  doc.text("Community marketplace for pre-owned goods", margin, y + 22)

  doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(INK)
  doc.text("Payment receipt", right, y + 6, { align: "right" })
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(MUTED)
  doc.text(pdfText(orderReference(order._id)), right, y + 22, {
    align: "right",
  })

  y += 44
  doc.setDrawColor(BRAND).setLineWidth(2).line(margin, y, right, y)
  y += 28

  // Status ribbon.
  doc.setFillColor(refunded ? "#f5f5f4" : "#e6f4ef")
  doc.roundedRect(margin, y, contentWidth, 34, 6, 6, "F")
  doc.setFont("helvetica", "bold").setFontSize(11)
  doc.setTextColor(refunded ? MUTED : "#166534")
  doc.text(refunded ? "REFUNDED" : "PAID", margin + 14, y + 21)
  doc.setFont("helvetica", "normal").setTextColor(INK)
  doc.text(
    pdfText(
      refunded
        ? `${bdt(payment?.amount ?? order.amount)} was refunded to your card`
        : `${bdt(payment?.amount ?? order.amount)} paid by card via Stripe`
    ),
    right - 14,
    y + 21,
    { align: "right" }
  )
  y += 58

  // Two columns of details.
  const columnWidth = contentWidth / 2 - 12
  const details: [string, string][] = [
    ["Transaction ID", payment?.transactionId ?? "Being issued"],
    ["Order", orderReference(order._id)],
    [
      "Paid on",
      formatDateTime(payment?.createdAt ?? order.paidAt ?? order.updatedAt),
    ],
    ["Order placed", formatDateTime(order.createdAt)],
  ]
  details.forEach(([label, value], index) => {
    const x = index % 2 === 0 ? margin : margin + columnWidth + 24
    const rowY = y + Math.floor(index / 2) * 40
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(MUTED)
    doc.text(label.toUpperCase(), x, rowY)
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(INK)
    doc.text(pdfText(value), x, rowY + 16)
  })
  y += 96

  // Item table.
  doc.setFillColor("#f5f5f4")
  doc.rect(margin, y, contentWidth, 26, "F")
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(MUTED)
  doc.text("ITEM", margin + 12, y + 17)
  doc.text("AMOUNT", right - 12, y + 17, { align: "right" })
  y += 26

  const titleLines: string[] = doc
    .setFont("helvetica", "bold")
    .setFontSize(11)
    .splitTextToSize(pdfText(order.listing.title), contentWidth - 150)
  const meta = [
    order.listing.condition ? conditionLabel(order.listing.condition) : null,
    seller ? `Sold by ${seller}` : null,
  ]
    .filter(Boolean)
    .join("  |  ")

  let rowY = y + 20
  doc.setTextColor(INK)
  doc.text(titleLines, margin + 12, rowY)
  doc.text(bdt(order.amount), right - 12, rowY, { align: "right" })
  rowY += titleLines.length * 14
  if (meta) {
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(MUTED)
    doc.text(pdfText(meta), margin + 12, rowY)
    rowY += 12
  }
  y = rowY + 10
  doc.setDrawColor(LINE).setLineWidth(1).line(margin, y, right, y)
  y += 20

  const totals: [string, string][] = [
    ["Item price", bdt(order.amount)],
    ["Delivery", "Arranged by the seller"],
  ]
  doc.setFont("helvetica", "normal").setFontSize(10)
  for (const [label, value] of totals) {
    doc.setTextColor(MUTED).text(label, right - 200, y)
    doc.setTextColor(INK).text(value, right - 12, y, { align: "right" })
    y += 18
  }
  doc.setDrawColor(LINE).line(right - 200, y - 6, right, y - 6)
  y += 10
  doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(INK)
  doc.text(refunded ? "Total refunded" : "Total paid", right - 200, y)
  doc.text(bdt(payment?.amount ?? order.amount), right - 12, y, {
    align: "right",
  })
  y += 40

  // Delivery address.
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(MUTED)
  doc.text("DELIVER TO", margin, y)
  y += 16
  const addressLines = [
    address.fullName,
    address.addressLine,
    [address.city, address.postalCode].filter(Boolean).join(" "),
    address.phone,
  ]
  doc.setFontSize(10).setTextColor(INK)
  for (const line of addressLines) {
    const wrapped: string[] = doc.splitTextToSize(pdfText(line), columnWidth)
    doc.text(wrapped, margin, y)
    y += wrapped.length * 14
  }

  // Footer.
  const footerY = page.getHeight() - margin
  doc
    .setDrawColor(LINE)
    .setLineWidth(1)
    .line(margin, footerY - 18, right, footerY - 18)
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(MUTED)
  doc.text(
    "Thank you for buying second-hand on Bechedaw.com. Keep this receipt for your records.",
    margin,
    footerY
  )
  doc.text(pdfText(`Generated ${formatDateTime(new Date())}`), right, footerY, {
    align: "right",
  })

  doc.save(receiptFileName(order))
}
