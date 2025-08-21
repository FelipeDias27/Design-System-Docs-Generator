# Run and deploy Design System Docs Generator

This contains everything you need to run your AI Studio app locally.

## Run Locally

**Pre requisites:**  Node.js and VITE


1. Install dependencies:
   `npm install`
2. Create a `.env.local` file with:
   - `GEMINI_API_KEY` – your Gemini API key
   - `VITE_GOOGLE_CLIENT_ID` – OAuth client ID
   - `VITE_API_KEY` – Google Cloud API key
   - `VITE_SPREADSHEET_ID` – ID of the target Google Sheet
3. Run the app:
   `npm run dev`

# Design-System-Docs

1. Content agnostic to any other Design System and based exclusively on best practices.

2. Ensures predictable output based on a common documentation structure.

3. Develops new examples to sound completely original.

4. References other components to enrich examples and comparisons.

## Sheets API Example

The `googleAuthService` module exposes an `appendExampleRow` helper that appends a row with `["Component", "Guideline"]` to `Sheet1` of the configured spreadsheet.
