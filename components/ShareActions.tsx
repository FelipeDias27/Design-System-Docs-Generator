import React, { useState, useEffect, useCallback, useRef } from 'react';
import { initGoogleClients, requestAccessToken, addSheetAndData, SPREADSHEET_ID } from '../services/googleAuthService';

interface ShareActionsProps {
  documentation: string;
  componentName: string;
}

const isSheetsFeatureConfigured =
  !!import.meta.env.VITE_GOOGLE_CLIENT_ID &&
  !!import.meta.env.VITE_API_KEY &&
  !!import.meta.env.VITE_SPREADSHEET_ID;

const markdownToSheetData = (markdown: string, componentName: string): string[][] => {
  const lines = markdown.split('\n');
  const sheetData: string[][] = [];
  sheetData.push(['Component', 'Category', 'Sub-Category', 'Guideline']);

  let currentCategory = '';
  let currentSubCategory = '';

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    if (trimmedLine.startsWith('# ') && !trimmedLine.startsWith('##')) continue;

    const h2Match = trimmedLine.match(/^## (.*)/);
    if (h2Match) {
      currentCategory = h2Match[1].trim();
      currentSubCategory = '';
      sheetData.push([componentName, currentCategory, '', '']);
      continue;
    }

    const h3Match = trimmedLine.match(/^### (.*)/);
    if (h3Match) {
      currentSubCategory = h3Match[1].trim();
      continue;
    }

    const listItemMatch = trimmedLine.match(/^[-*] (.*)/);
    if (listItemMatch) {
      const guideline = listItemMatch[1].trim();
      sheetData.push([componentName, currentCategory, currentSubCategory, guideline]);
      continue;
    }

    if (trimmedLine.startsWith('|') && !trimmedLine.includes('---')) {
      const cells = trimmedLine.split('|').slice(1, -1).map(c => c.trim());
      if (cells.length > 0) {
        const guideline = cells.join(' | ');
        sheetData.push([componentName, currentCategory, 'Props', guideline]);
      }
      continue;
    }

    if (!trimmedLine.startsWith('|') && !trimmedLine.includes('---') && currentCategory) {
      const guideline = trimmedLine;
      sheetData.push([componentName, currentCategory, currentSubCategory, guideline]);
    }
  }

  return sheetData;
};

const ShareActions: React.FC<ShareActionsProps> = ({ documentation, componentName }) => {
  const [copyState, setCopyState] = useState<'idle' | 'gchat' | 'sheets_success'>('idle');
  const [isGapiReady, setIsGapiReady] = useState(false);
  const [sheetState, setSheetState] = useState<'idle' | 'authorizing' | 'adding' | 'success' | 'error'>('idle');
  const [sheetError, setSheetError] = useState<string | null>(null);

  const pendingSheetData = useRef<{ title: string; values: string[][] } | null>(null);

  const handleAuthResponse = useCallback(async (tokenResponse: any) => {
    if (tokenResponse.error) {
      setSheetState('error');
      setSheetError(`Authentication failed: ${tokenResponse.error}`);
      return;
    }

    if (pendingSheetData.current) {
      try {
        setSheetState('adding');
        setSheetError(null);
        await addSheetAndData(pendingSheetData.current.title, pendingSheetData.current.values);
        setSheetState('success');
        setTimeout(() => setSheetState('idle'), 4000);
      } catch (err: any) {
        setSheetState('error');
        setSheetError(err.message || 'Unknown error adding data.');
        console.error(err);
      } finally {
        pendingSheetData.current = null;
      }
    }
  }, []);

  useEffect(() => {
    const { VITE_GOOGLE_CLIENT_ID, VITE_API_KEY, VITE_SPREADSHEET_ID } = import.meta.env;

    if (!VITE_GOOGLE_CLIENT_ID || !VITE_API_KEY || !VITE_SPREADSHEET_ID) {
      setSheetState('error');
      setSheetError("'Add to Sheets' is not configured. Missing env vars.");
      return;
    }

    if (!SPREADSHEET_ID) {
      setSheetState('error');
      setSheetError("'Add to Sheets' is not configured. No Spreadsheet ID provided.");
      return;
    }

    const init = () => {
      const gapi = (window as any).gapi;
      const google = (window as any).google;
      if (gapi && google) {
        initGoogleClients(handleAuthResponse)
          .then(() => setIsGapiReady(true))
          .catch(err => {
            console.error('Could not init Google clients:', err);
            setSheetError('Failed to init Google clients.');
            setSheetState('error');
          });
      } else {
        setTimeout(init, 100);
      }
    };
    init();
  }, [handleAuthResponse]);

  const handleCopyForChat = () => {
    navigator.clipboard.writeText(documentation).then(() => {
      setCopyState('gchat');
      setTimeout(() => setCopyState('idle'), 3000);
    });
  };

  const handleAddToSheets = () => {
    if (!isGapiReady) return;
    setSheetState('authorizing');
    const data = markdownToSheetData(documentation, componentName);
    pendingSheetData.current = { title: componentName, values: data };
    requestAccessToken();
  };

  const getSheetButtonText = () => {
    switch (sheetState) {
      case 'authorizing': return 'Authorizing...';
      case 'adding': return 'Adding...';
      case 'success': return 'Added!';
      case 'error': return 'Error!';
      default: return 'Add to Sheets';
    }
  };

  return (
    <div className="mt-8 p-10 bg-white border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Share & Export</h3>
      <div className="flex gap-4">
        <button onClick={handleCopyForChat} className="flex-1 px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50">
          {copyState === 'gchat' ? 'Copied!' : 'Copy for Chat'}
        </button>
        <button onClick={handleAddToSheets} disabled={!isGapiReady} className="flex-1 px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50">
          {getSheetButtonText()}
        </button>
      </div>
      {sheetState === 'error' && <p className="text-red-600 mt-3">{sheetError}</p>}
    </div>
  );
};

export default ShareActions;