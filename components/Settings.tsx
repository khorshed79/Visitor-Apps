import React, { useState, useRef } from 'react';
import { AppSettings } from '../types';
import { DeviceFloppyIcon, DocumentArrowDownIcon } from './icons/IconComponents';
import { ArrowUpOnSquareIcon, ArrowPathIcon, ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';


interface SettingsProps {
  currentSettings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  onExportData: () => void;
  onImportData: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onResetData: () => void;
}

const Settings: React.FC<SettingsProps> = ({ currentSettings, onSaveSettings, onExportData, onImportData, onResetData }) => {
  const [localSettings, setLocalSettings] = useState(currentSettings);
  const [isCodeCopied, setIsCodeCopied] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setLocalSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = () => {
    onSaveSettings(localSettings);
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const unifiedAppsScriptCode = `// Global constants for sheet names and headers
const VISITOR_SHEET_NAME = 'Visitors';
const ATTENDANCE_SHEET_NAME = 'Attendance';

const VISITOR_HEADERS = [
  'Timestamp', 'Visitor ID', 'Full Name', 'Mobile Number', 'Company', 'Vehicle Number', 
  'Meeting With', 'Department', 'Department Contact', 'Purpose', 'Category', 
  'Entry Time', 'Exit Time', 'Duration', 'Status', 'Items Carried', 'Voucher Details', 'Other Info', 'Photo'
];

const ATTENDANCE_HEADERS = [
  'Sl', 'Date', 'Employee Name', 'Department', 'Designation', 'Shift', 'Mobile', 'Email', 'Status', 'Remarks'
];

// Main entry point for POST requests
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // Wait for up to 30 seconds

  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const data = JSON.parse(e.postData.contents);

    let result;
    // Differentiate between visitor (object) and attendance (array) data
    if (Array.isArray(data)) {
      result = handleAttendanceData(data, spreadsheet);
    } else if (typeof data === 'object' && data !== null) {
      result = handleVisitorData(data, spreadsheet);
    } else {
      throw new Error("Invalid data format received.");
    }
    
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log('Error in doPost: ' + error.toString());
    Logger.log('Request Data: ' + (e ? e.postData.contents : 'No request data'));
    
    return ContentService
      .createTextOutput(JSON.stringify({ "result": "error", "message": error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Helper function to handle visitor data
function handleVisitorData(data, spreadsheet) {
  let sheet = spreadsheet.getSheetByName(VISITOR_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(VISITOR_SHEET_NAME);
  }
  
  if (sheet.getLastRow() < 1 || sheet.getRange(1, 1).getValue() !== VISITOR_HEADERS[0]) {
    sheet.clear();
    sheet.appendRow(VISITOR_HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, VISITOR_HEADERS.length);
    headerRange.setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle');
    sheet.setRowHeight(1, 40);
    sheet.setFrozenRows(1);
  }

  const photoBase64 = data['Photo'];
  
  // Title case formatting
  const nonTitleCaseFields = ['Mobile Number', 'Vehicle Number', 'Entry Time', 'Exit Time', 'Photo', 'Timestamp', 'Voucher Details', 'Other Info', 'Department Contact', 'Duration'];
  for (const key in data) {
    if (data.hasOwnProperty(key) && !nonTitleCaseFields.includes(key) && typeof data[key] === 'string') {
      data[key] = titleCase(data[key]);
    }
  }
  
  const rowData = VISITOR_HEADERS.map(header => {
    if (header === 'Photo') return '';
    return data[header] || 'N/A';
  });

  sheet.insertRowAfter(1);
  const newRowRange = sheet.getRange(2, 1, 1, rowData.length);
  newRowRange.setValues([rowData]);
  newRowRange.setVerticalAlignment('middle');
  sheet.setRowHeight(2, 100);

  const photoColumnIndex = VISITOR_HEADERS.indexOf('Photo') + 1;
  if (photoBase64 && photoColumnIndex > 0) {
    try {
      const blob = Utilities.newBlob(Utilities.base64Decode(photoBase64), 'image/jpeg', 'visitor_photo.jpg');
      const image = sheet.insertImage(blob, photoColumnIndex, 2);
      
      const cellWidth = sheet.getColumnWidth(photoColumnIndex);
      const cellHeight = sheet.getRowHeight(2);
      image.setAnchorCellXOffset((cellWidth - image.getWidth()) / 2).setAnchorCellYOffset((cellHeight - image.getHeight()) / 2);
    } catch (imgError) {
      Logger.log('Image insertion failed: ' + imgError.toString());
      sheet.getRange(2, photoColumnIndex).setValue('Image Error');
    }
  }
  
  sheet.autoResizeColumns(1, VISITOR_HEADERS.length);

  return { "result": "success", "message": "Visitor record added successfully" };
}


// Helper function to handle attendance data
function handleAttendanceData(data, spreadsheet) {
  if (data.length === 0) {
    throw new Error("Empty attendance data array received.");
  }
  
  let sheet = spreadsheet.getSheetByName(ATTENDANCE_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(ATTENDANCE_SHEET_NAME);
  }
  
  if (sheet.getLastRow() < 1 || sheet.getRange(1, 1).getValue() !== ATTENDANCE_HEADERS[0]) {
    sheet.clear();
    sheet.appendRow(ATTENDANCE_HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, ATTENDANCE_HEADERS.length);
    headerRange.setFontWeight('bold').setHorizontalAlignment('center');
    sheet.setRowHeight(1, 30);
    sheet.setFrozenRows(1);
  }
  
  const reportDate = data[0].date;
  if (!reportDate) {
    throw new Error("Date not found in the submitted attendance data.");
  }

  // Find and delete existing rows for the same date
  const dateColumnIndex = ATTENDANCE_HEADERS.indexOf('Date') + 1;
  const sheetData = sheet.getDataRange().getValues();
  const rowsToDelete = [];
  for (let i = sheetData.length - 1; i > 0; i--) { // Iterate backwards when deleting
    const cellValue = sheetData[i][dateColumnIndex - 1];
    let sheetDateStr = '';
    if (cellValue instanceof Date) {
      sheetDateStr = Utilities.formatDate(cellValue, spreadsheet.getSpreadsheetTimeZone(), "yyyy-MM-dd");
    } else if (typeof cellValue === 'string') {
       try { sheetDateStr = Utilities.formatDate(new Date(cellValue), spreadsheet.getSpreadsheetTimeZone(), "yyyy-MM-dd"); } catch(e){}
    }
    
    if (sheetDateStr === reportDate) {
      rowsToDelete.push(i + 1);
    }
  }
  
  rowsToDelete.sort((a, b) => b - a).forEach(rowIndex => {
    sheet.deleteRow(rowIndex);
  });
  
  const rowsToAdd = data.map(record => {
    const keyMap = {
        'Sl': 'sl', 'Date': 'date', 'Employee Name': 'employeeName',
        'Department': 'department', 'Designation': 'designation', 'Shift': 'shift',
        'Mobile': 'mobile', 'Email': 'email', 'Status': 'status', 'Remarks': 'remarks'
    };
    return ATTENDANCE_HEADERS.map(headerKey => record[keyMap[headerKey]] !== undefined ? record[keyMap[headerKey]] : '');
  });

  if (rowsToAdd.length > 0) {
      sheet.insertRowsAfter(1, rowsToAdd.length);
      sheet.getRange(2, 1, rowsToAdd.length, ATTENDANCE_HEADERS.length).setValues(rowsToAdd);
  }
  
  sheet.autoResizeColumns(1, ATTENDANCE_HEADERS.length);
  
  return { "result": "success", "message": \`\${data.length} records for \${reportDate} saved.\` };
}

// Helper function for title casing (used by visitor handler)
function titleCase(str) {
  if (!str || typeof str !== 'string') return str;
  return str.toLowerCase().split(' ').map(function(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }).join(' ');
}`;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
        setIsCodeCopied(true);
        setTimeout(() => setIsCodeCopied(false), 2500);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
        alert('Failed to copy code to clipboard.');
    });
  };


  return (
    <div className="p-4 space-y-6">
      {/* Google Sheets Integration */}
      <div className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg">
        <h2 className="text-lg font-bold mb-4 text-base-content dark:text-base-content-dark">Google Sheets Integration</h2>
        
        <div className="space-y-4 text-sm p-4 border rounded-lg border-base-300 dark:border-base-100-dark">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Automatically save visitor and employee attendance data to a single Google Sheet. This script will create two tabs: "Visitors" and "Attendance".
          </p>
          <div>
            <label htmlFor="googleSheetUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Google Apps Script Web App URL</label>
            <input
              type="url" id="googleSheetUrl" name="googleSheetUrl"
              value={localSettings.googleSheetUrl} onChange={handleInputChange}
              placeholder="https://script.google.com/macros/s/..."
              className="mt-1 block w-full px-3 py-2 bg-base-200 dark:bg-base-100-dark border border-base-300 dark:border-base-200-dark rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
            />
          </div>
          <div className="flex items-center">
            <input
              id="isSheetsEnabled" name="isSheetsEnabled" type="checkbox"
              checked={localSettings.isSheetsEnabled} onChange={handleInputChange}
              className="h-4 w-4 text-primary bg-base-200 dark:bg-base-100-dark border-gray-300 rounded focus:ring-primary"
            />
            <label htmlFor="isSheetsEnabled" className="ml-2 block text-sm text-gray-900 dark:text-gray-200">
              Enable Google Sheets Integration
            </label>
          </div>
           <details className="mt-4 text-sm bg-base-200 dark:bg-base-100-dark p-3 rounded-md">
            <summary className="cursor-pointer font-semibold text-base-content dark:text-base-content-dark">Show Unified Script & Instructions</summary>
            <div className="mt-4 space-y-3 text-gray-700 dark:text-gray-300 text-sm">
                 <p>
                    1. Open a new Google Sheet.
                    <br />
                    2. Go to <kbd>Extensions</kbd> &gt; <kbd>Apps Script</kbd>.
                    <br />
                    3. Replace any code in <kbd>Code.gs</kbd> with the code below.
                    <br />
                    4. Click <kbd>Deploy</kbd> &gt; <kbd>New deployment</kbd>.
                    <br />
                    5. Select Type <kbd>Web app</kbd>. For "Who has access", select <kbd>Anyone</kbd>.
                    <br />
                    6. Click <kbd>Deploy</kbd>, authorize the script, and copy the Web app URL.
                    <br />
                    7. Paste the URL into the input field above and save settings.
                </p>
                <div className="relative bg-black/10 dark:bg-black/20 p-4 rounded-md font-mono my-2 text-xs">
                    <button onClick={() => handleCopyCode(unifiedAppsScriptCode)}
                        className={`absolute top-2 right-2 flex items-center gap-1.5 text-white font-sans text-xs px-2 py-1 rounded-md transition-colors ${isCodeCopied ? 'bg-green-600' : 'bg-gray-600 hover:bg-gray-700'}`}>
                        {isCodeCopied ? (<><CheckIcon className="w-4 h-4"/> Copied!</>) : (<><ClipboardDocumentIcon className="w-4 h-4" /> Copy Code</>)}
                    </button>
                    <pre className="whitespace-pre-wrap overflow-x-auto leading-relaxed">{unifiedAppsScriptCode}</pre>
                </div>
            </div>
          </details>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-base-100 dark:bg-base-200-dark p-4 rounded-xl shadow-lg">
        <h2 className="text-lg font-bold mb-4 text-base-content dark:text-base-content-dark">Data Management</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button onClick={onExportData} className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">
            <DocumentArrowDownIcon className="w-5 h-5" /> Export Data
          </button>
          <button onClick={handleImportClick} className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">
            <ArrowUpOnSquareIcon className="w-5 h-5" /> Import Data
          </button>
           <input type="file" ref={importInputRef} onChange={onImportData} accept=".json" className="hidden" />
          <button onClick={onResetData} className="flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">
            <ArrowPathIcon className="w-5 h-5" /> Reset Data
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-3">
            <strong>Export:</strong> Downloads all visitor & attendance data as a JSON file. <br/>
            <strong>Import:</strong> Replaces current data with data from a JSON file. Use with caution. <br/>
            <strong>Reset:</strong> Deletes all current data and restores the initial demo data.
        </p>
      </div>
      
      <div className="flex justify-end">
          <button onClick={handleSave} className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold py-2 px-5 rounded-lg transition-colors text-sm">
            <DeviceFloppyIcon className="w-5 h-5" /> Save All Settings
          </button>
      </div>
    </div>
  );
};

export default Settings;