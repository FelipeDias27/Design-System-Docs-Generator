const CLIENT_ID = import.meta.env?.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env?.VITE_API_KEY;
// IMPORTANT: Replace this with the ID of your Google Sheet.
// You can find the ID in the URL of your sheet: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
export const SPREADSHEET_ID: string = '1sT2OZ4scZ8sHqNoq6_o863CRiEjwdiWv4v_Pr-BttWI';
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';

let tokenClient: any;

/**
 * Initializes the GAPI client for Google Sheets and the GIS token client for OAuth.
 * @param callback The function to be called after the token response is received.
 */
export async function initGoogleClients(onToken: TokenHandler) {
  if (!(window as any).gapi) {
    throw new Error("window.gapi not found");
  }

  // load both client & auth2
  await new Promise((resolve, reject) => {
    (window as any).gapi.load("client:auth2", {
      callback: resolve,
      onerror: reject,
      timeout: 5000,
      ontimeout: () => reject(new Error("gapi load timed out")),
    });
  });

  // init with your keys
  await (window as any).gapi.client.init({
    apiKey: import.meta.env.VITE_API_KEY,
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    discoveryDocs: ["https://sheets.googleapis.com/$discovery/rest?version=v4"],
    scope: "https://www.googleapis.com/auth/spreadsheets",
  });

  // now auth2 is ready—register your token callback
  (window as any).gapi.auth2
    .getAuthInstance()
    .isSignedIn.listen(onToken);

  // if already signed in, fire immediately
  if ((window as any).gapi.auth2.getAuthInstance().isSignedIn.get()) {
    onToken((window as any).gapi.auth2.getAuthInstance().currentUser.get().getAuthResponse());
  }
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
  if (!SPREADSHEET_ID || SPREADSHEET_ID === '1sT2OZ4scZ8sHqNoq6_o863CRiEjwdiWv4v_Pr-BttWI') {
    throw new Error("Spreadsheet ID is not configured. Please set it in googleAuthService.ts");
  }

  try {
    const gapiClient = (window as any).gapi.client;
    
    // Request to create a new sheet.
    const addSheetRequest = {
      requests: [{ addSheet: { properties: { title: sheetTitle } } }]
    };

    await gapiClient.sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      resource: addSheetRequest,
    });
    
    // Request to append the data to the newly created sheet.
    const appendRequest = {
      spreadsheetId: SPREADSHEET_ID,
      range: `'${sheetTitle}'!A1`,
      valueInputOption: 'USER_ENTERED',
      resource: { values },
    };

    const appendResponse = await gapiClient.sheets.spreadsheets.values.append(appendRequest);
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