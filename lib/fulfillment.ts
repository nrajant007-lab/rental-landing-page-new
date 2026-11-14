import { google } from 'googleapis';
import nodemailer from 'nodemailer';
import { OrderInput, orderValues } from './order';
import { money, product } from './product';
import { orderEmail } from './order-email';
import { sheetLayout, orderHeaders } from './sheet-layout';
import { createPrivateKey } from 'node:crypto';
/** Accept a raw PEM, escaped newlines, or the private_key field copied from a service-account JSON file. */
export function normalizeGooglePrivateKey(raw: string) {
 let key = raw.trim();
 try {
  const parsed = JSON.parse(key) as { private_key?: unknown };
  if (typeof parsed.private_key === 'string') key = parsed.private_key;
 } catch {
  // cPanel fields sometimes contain only the copied `private_key`: "..." fragment.
 }
 const begin = key.indexOf('-----BEGIN PRIVATE KEY-----');
 const endMarker = '-----END PRIVATE KEY-----';
 const end = key.indexOf(endMarker);
 if (begin >= 0 && end > begin) key = key.slice(begin, end + endMarker.length);
 return key.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\r\n/g, '\n').trim();
}

export function resolveSheetTitle(configured: string, titles: string[]) {
 const exact = titles.find(title => title === configured);
 if (exact) return exact;
 const canonical = (value: string) => value.trim().toLowerCase().replace(/s$/, '');
 const closeMatches = titles.filter(title => canonical(title) === canonical(configured));
 return closeMatches.length === 1 ? closeMatches[0] : configured;
}

export function requiredConfig() {
 const missing = ['GOOGLE_SPREADSHEET_ID','GOOGLE_CLIENT_EMAIL','GOOGLE_PRIVATE_KEY','SMTP_HOST','SMTP_PORT','SMTP_USER','SMTP_PASSWORD','ORDER_NOTIFICATION_EMAIL','EMAIL_FROM','EMAIL_REPLY_TO'].filter(k=>!process.env[k]);
 if(process.env.GOOGLE_PRIVATE_KEY) {
  try { createPrivateKey(normalizeGooglePrivateKey(process.env.GOOGLE_PRIVATE_KEY)); }
  catch { missing.push('GOOGLE_PRIVATE_KEY_INVALID'); }
 }
 return missing;
}
export async function fulfill(input: OrderInput) {
 const auth = new google.auth.JWT({ email: process.env.GOOGLE_CLIENT_EMAIL, key: normalizeGooglePrivateKey(process.env.GOOGLE_PRIVATE_KEY!), scopes: ['https://www.googleapis.com/auth/spreadsheets'] });
 const sheets = google.sheets({ version:'v4', auth }); const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID!;
 const configuredTitle = process.env.GOOGLE_SHEET_TAB || 'order';
 const metadata = await sheets.spreadsheets.get({spreadsheetId,fields:'sheets(properties,bandedRanges)'});
 const titles = metadata.data.sheets?.map(item => item.properties?.title).filter((title): title is string => Boolean(title)) || [];
 const title = resolveSheetTitle(configuredTitle, titles);
 const tab = `'${title.replace(/'/g,"''")}'`;
 let sheet = metadata.data.sheets?.find(s=>s.properties?.title===title);
 if(!sheet) { const created=await sheets.spreadsheets.batchUpdate({spreadsheetId,requestBody:{requests:[{addSheet:{properties:{title}}}]}}); sheet=created.data.replies?.[0].addSheet; }
 const sheetId=sheet?.properties?.sheetId;
 if(sheetId===null || sheetId===undefined) throw new Error('SHEET_UNAVAILABLE');
 const formatting = sheetLayout(sheetId);
 if(!sheet?.bandedRanges?.length) formatting.push({addBanding:{bandedRange:{range:{sheetId,startRowIndex:0,startColumnIndex:0,endColumnIndex:16},rowProperties:{headerColor:{red:0.067,green:0.25,blue:0.23},firstBandColor:{red:1,green:1,blue:1},secondBandColor:{red:0.94,green:0.97,blue:0.94}}}}});
 await sheets.spreadsheets.batchUpdate({spreadsheetId,requestBody:{requests:formatting}});
 const get = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${tab}!A:P` }); const rows = get.data.values || [];
 let rowIndex = rows.findIndex(r=>r[0]===input.id); let row: unknown[];
 const order = orderValues(input);
 if(rowIndex >= 0) { row = rows[rowIndex]; if(row[2]!==input.name || row[3]!==input.email || row[4]!==input.phone || row[5]!==input.address || row[6]!==input.region || Number(row[8])!==input.quantity) throw new Error('ORDER_CONFLICT'); }
 else {
  if(!rows.length) await sheets.spreadsheets.values.update({ spreadsheetId, range:`${tab}!A1:P1`, valueInputOption:'RAW', requestBody:{ values:[orderHeaders] } });
  row = [input.id,new Date().toISOString(),input.name,input.email,input.phone,input.address,input.region,product.name,input.quantity,order.rental,order.deposit,order.delivery,order.total,'Cash on delivery','pending','pending'];
  const saved = await sheets.spreadsheets.values.append({ spreadsheetId, range:`${tab}!A:P`,valueInputOption:'RAW',insertDataOption:'INSERT_ROWS',requestBody:{values:[row]} });
  const match = saved.data.updates?.updatedRange?.match(/!A(\d+):/); if(!match) throw new Error('SAVE_UNCONFIRMED'); rowIndex = Number(match[1])-1;
 }
 const transport = nodemailer.createTransport({ host:process.env.SMTP_HOST, port:Number(process.env.SMTP_PORT), secure: Number(process.env.SMTP_PORT)===465, auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD?.replace(/\s/g,'')}, connectionTimeout:15000, greetingTimeout:15000, socketTimeout:30000, tls:{minVersion:'TLSv1.2'} });
 const results = await Promise.all([
  { column: 14, cell: 'O', kind: 'owner', to: process.env.ORDER_NOTIFICATION_EMAIL, subject: `New rental order — ${input.id}` },
  { column: 15, cell: 'P', kind: 'customer', to: input.email, subject: 'Order received — VisionAire 5' },
 ].map(async ({column, cell, kind, to, subject}) => {
  if (row[column] === 'sent') return true;
  let accepted = false;
  try {
   const result = await transport.sendMail({from:process.env.EMAIL_FROM,replyTo:process.env.EMAIL_REPLY_TO,to,subject,...orderEmail(input,kind==='customer')});
   accepted = result.accepted.length > 0 && !result.rejected.length;
   if (!accepted) console.error('Order email rejected:', {orderId:input.id, kind});
  } catch (error) {
   // SMTP error messages can contain recipient addresses or server responses.
   const smtp = error as {code?: unknown; responseCode?: unknown} | null;
   const code = ['EAUTH','ETIMEDOUT','ECONNECTION','ESOCKET','EDNS','EENVELOPE','EMESSAGE','ETLS'].find(value => value === smtp?.code) ?? 'UNKNOWN';
   console.error('Order email failed:', {orderId:input.id,kind,code,responseCode:typeof smtp?.responseCode === 'number' ? smtp.responseCode : undefined});
  }
  try {
   await sheets.spreadsheets.values.update({spreadsheetId,range:`${tab}!${cell}${rowIndex+1}`,valueInputOption:'RAW',requestBody:{values:[[accepted ? 'sent' : 'failed']]}});
  } catch {
   console.error('Order email status write failed:', {orderId:input.id,kind,accepted});
  }
  return accepted;
 }));
 return { id:input.id, total:order.total, notificationsPending: results.some(sent => !sent) };
}
