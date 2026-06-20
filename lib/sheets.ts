import { google } from "googleapis";

const SHEET_NAME = "Attendance";

function getAuth() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!clientEmail || !privateKeyRaw) {
    throw new Error(
      "Missing GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY env vars"
    );
  }

  // Vercel/most hosts store the key with literal \n — convert back to real newlines
  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");

  return new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

function getSheetId() {
  const id = process.env.GOOGLE_SHEET_ID;
  if (!id) throw new Error("Missing GOOGLE_SHEET_ID env var");
  return id;
}

function getSheetsClient() {
  const auth = getAuth();
  return google.sheets({ version: "v4", auth });
}

export type AttendanceRow = {
  rowIndex: number; // 1-based row in the sheet (for updates), -1 if not yet written
  name: string;
  phone: string;
  year: number;
  month: number; // 0-11
  weeks: Record<string, boolean>; // dateKey -> present
};

/**
 * Ensures the sheet has a header row. Safe to call repeatedly.
 */
export async function ensureHeader() {
  const sheets = getSheetsClient();
  const sheetId = getSheetId();

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${SHEET_NAME}!A1:F1`,
  });

  const hasHeader = res.data.values && res.data.values.length > 0;
  if (!hasHeader) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A1:F1`,
      valueInputOption: "RAW",
      requestBody: {
        values: [["Name", "Phone", "Year", "Month", "MonthKey", "WeeksJSON"]],
      },
    });
  }
}

/**
 * Reads all attendance rows from the sheet.
 */
export async function getAllRecords(): Promise<AttendanceRow[]> {
  const sheets = getSheetsClient();
  const sheetId = getSheetId();

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${SHEET_NAME}!A2:F`,
  });

  const rows = res.data.values || [];
  return rows.map((row, idx) => {
    const [name, phone, year, month, , weeksJson] = row;
    let weeks: Record<string, boolean> = {};
    try {
      weeks = weeksJson ? JSON.parse(weeksJson) : {};
    } catch {
      weeks = {};
    }
    return {
      rowIndex: idx + 2, // account for header row + 1-based indexing
      name: name || "",
      phone: phone || "",
      year: Number(year) || 0,
      month: Number(month) || 0,
      weeks,
    };
  });
}

/**
 * Marks attendance for a person on a given date. Creates a new row if the
 * person doesn't have one yet for that month, otherwise updates the existing row.
 */
export async function markAttendance(params: {
  name: string;
  phone: string;
  year: number;
  month: number; // 0-11
  dateKey: string; // YYYY-MM-DD
}) {
  await ensureHeader();
  const sheets = getSheetsClient();
  const sheetId = getSheetId();

  const records = await getAllRecords();
  const normPhone = params.phone.replace(/\s+/g, "");
  const monthKey = `${params.year}-${String(params.month + 1).padStart(2, "0")}`;

  const existing = records.find(
    (r) =>
      r.phone.replace(/\s+/g, "") === normPhone &&
      r.year === params.year &&
      r.month === params.month
  );

  if (existing) {
    const updatedWeeks = { ...existing.weeks, [params.dateKey]: true };
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A${existing.rowIndex}:F${existing.rowIndex}`,
      valueInputOption: "RAW",
      requestBody: {
        values: [
          [
            params.name,
            params.phone,
            params.year,
            params.month,
            monthKey,
            JSON.stringify(updatedWeeks),
          ],
        ],
      },
    });
  } else {
    const weeks = { [params.dateKey]: true };
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A:F`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [
          [
            params.name,
            params.phone,
            params.year,
            params.month,
            monthKey,
            JSON.stringify(weeks),
          ],
        ],
      },
    });
  }
}
