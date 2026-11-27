import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { User } from '@/core/types';
import { formatDate, fromISO, monthName } from '@/core/utils/date';
import { formatMoney } from '@/core/utils/format';
import type { Payslip, PayLine } from './api';

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const table = (title: string, lines: PayLine[], total: number) =>
  `<h3>${title}</h3><table>${lines.map((l) => `<tr><td>${escape(l.label)}</td><td>${formatMoney(l.amount)}</td></tr>`).join('')}<tr><th>Total</th><th>${formatMoney(total)}</th></tr></table>`;

/** Builds a PDF on the device. Swap for the server-generated PDF if the API offers one. */
export async function sharePayslip(slip: Payslip, user: User) {
  const period = `${monthName(slip.month)} ${fromISO(slip.month).getFullYear()}`;
  const html = `<html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:32px;color:#1F2029}h1{color:#16A34A}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #E4E4EA;padding:8px;text-align:left}td+td,th+th{text-align:right}</style></head><body>
<h1>${escape(user.company)}</h1><p><b>Payslip · ${period}</b><br>${escape(user.name)} · ${escape(user.designation)}<br>Paid on ${formatDate(slip.paidOn)}</p>
${table('Earnings', slip.earnings, slip.gross)}${table('Deductions', slip.deductions, slip.totalDeductions)}<h2>Net pay: ${formatMoney(slip.net)}</h2></body></html>`;

  if (Platform.OS === 'web') return Print.printAsync({ html });
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `Payslip ${period}` });
}
