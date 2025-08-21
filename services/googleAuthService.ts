const CLIENT_ID = import.meta.env?.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env?.VITE_API_KEY;
export const SPREADSHEET_ID: string | undefined = import.meta.env?.VITE_SPREADSHEET_ID;
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';

type TokenHandler = (tokenResponse: any) => void;

let tokenClient: any;

export type TokenHandler = (tokenResponse: any) => void;

/**
 * Initializes the GAPI client for Google Sheets and the GIS token client for OAuth.
 * @param callback The function to be called after the token response is received.
 */
export async function initGoogleClients(onToken: TokenHandler) {
  const gapi = (window as any).gapi;
  const google = (window as any).google;
  if (!gapi || !google) {
    throw new Error('Google APIs not loaded');
  }

  await new Promise((resolve, reject) => {
    gapi.load('client', {
      callback: resolve,
      onerror: reject,
      timeout: 5000,
      ontimeout: () => reject(new Error('gapi load timed out')),
    });
  });

  await gapi.client.init({
  });

  // Inicializa o client OAuth (novo padrão GSI)
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: onToken,
  });
}

/**
 * Prompts the user to grant access and requests an access token.
 */
export function requestAccessToken() {
  if (!tokenClient) {
    throw new Error('Google Auth not initialized.');
  }
  // Prompt the user for consent and get an access token.
  tokenClient.requestAccessToken({ prompt: 'consent' });
}

/**
 * Creates a new sheet with a given title and appends data to it.
 * @param sheetTitle The title for the new sheet.
 * @param values The data to append, as an array of arrays.
 */
export async function addSheetAndData(sheetTitle: string, values: string[][]) {
  if (!SPREADSHEET_ID) {
    throw new Error('Spreadsheet ID is not configured.');
  }

  try {
    const gapiClient = (window as any).gapi.client;

    const addSheetBody = {
      requests: [{ addSheet: { properties: { title: sheetTitle } } }],
    };

    await gapiClient.request({
      path: `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}:batchUpdate`,
      method: 'POST',
      body: addSheetBody,
    });

    const range = encodeURIComponent(`'${sheetTitle}'!A1`);

    const appendResponse = await gapiClient.request({
      path: `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}:append`,
      method: 'POST',
      params: { valueInputOption: 'USER_ENTERED' },
      body: { values },
    });

    return appendResponse;

  } catch (err: any) {
    // Check for a specific error: sheet already exists
    if (err.result && err.result.error && err.result.error.message.includes('already exists')) {
      throw new Error(`A sheet named "${sheetTitle}" already exists. Please choose a unique name or remove the existing sheet.`);
    }
    console.error('Error adding sheet and data:', err);
    throw new Error(err.result?.error?.message || 'An error occurred while writing to the sheet.');
  }
}

/**
 * Example helper that appends a single row to the configured spreadsheet.
 * The row added will contain ["Component", "Guideline"].
 */
export async function appendExampleRow() {
  if (!SPREADSHEET_ID) {
    throw new Error('Spreadsheet ID not configured.');
  }
  const gapiClient = (window as any).gapi.client;
  await gapiClient.request({
    path: `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/Sheet1!A1:append`,
    method: 'POST',
    params: { valueInputOption: 'USER_ENTERED' },
    body: { values: [["Component", "Guideline"]] },
  });
}
