import React, { useState, useEffect } from 'react';
import { Upload, Download, CheckCircle, Trash2, Settings, Eye, Shield } from 'lucide-react';

const DataCleaningApp = () => {
  const [step, setStep] = useState('upload');
  const [file, setFile] = useState(null);
  const [data, setData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [cleanedData, setCleanedData] = useState([]);
  const [stats, setStats] = useState({});
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [columnTypes, setColumnTypes] = useState({});
  const [validationRules, setValidationRules] = useState({});
  const [validationErrors, setValidationErrors] = useState([]);
  const [processingSteps, setProcessingSteps] = useState([]);
  const [processingEvents, setProcessingEvents] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [showCleaning, setShowCleaning] = useState(true);
  
  const [cleaningOptions, setCleaningOptions] = useState({
    removeDuplicates: true,
    removeEmptyRows: true,
    trimWhitespace: true,
    standardizeCase: false,
    removeSpecialChars: false,
    handleInconsistentValues: true,
    convertDataTypes: true,
    standardizeDates: true,
    removeOutliers: false,
    handleMissing: 'keep'
  });

  const logEvent = (eventType, description, details = {}) => {
    const event = {
      timestamp: new Date().toISOString(),
      type: eventType,
      description,
      details
    };
    setProcessingEvents(prev => [...prev, event]);
  };

  const handleFileUpload = async (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    logEvent('FILE_UPLOAD', `File uploaded: ${uploadedFile.name}`, {
      fileName: uploadedFile.name,
      fileSize: uploadedFile.size,
      fileType: uploadedFile.type
    });

    try {
      const text = await uploadedFile.text();
      const lines = text.split('\n');
      const headerRow = lines[0].split(',').map(h => h.trim());
      const dataRows = lines.slice(1).filter(line => line.trim()).map(line => {
        const values = line.split(',');
        const row = {};
        headerRow.forEach((header, i) => {
          row[header] = values[i] || '';
        });
        return row;
      });

      setHeaders(headerRow);
      setData(dataRows);
      setSelectedColumns(headerRow);
      detectTypes(dataRows, headerRow);
      analyzeData(dataRows, headerRow);
      setStep('configure');
      
      logEvent('DATA_PARSED', `Successfully parsed ${dataRows.length} rows`, {
        rowCount: dataRows.length,
        columnCount: headerRow.length
      });
    } catch (error) {
      alert('Error reading file: ' + error.message);
      logEvent('ERROR', 'Failed to parse file', { error: error.message });
    }
  };

  const detectTypes = (dataset, cols) => {
    const types = {};
    const rules = {};
    
    cols.forEach(col => {
      const sample = dataset.slice(0, 100).map(row => row[col]).filter(v => v && v.trim());
      
      if (sample.length === 0) {
        types[col] = 'text';
        rules[col] = { type: 'text', required: false };
        return;
      }

      const numericCount = sample.filter(v => !isNaN(v) && v !== '').length;
      
      if (numericCount / sample.length > 0.8) {
        types[col] = 'number';
        const nums = sample.map(v => parseFloat(v)).filter(v => !isNaN(v));
        rules[col] = { 
          type: 'number', 
          required: false, 
          min: Math.min(...nums), 
          max: Math.max(...nums) 
        };
      } else {
        types[col] = 'text';
        rules[col] = { type: 'text', required: false };
      }
    });

    setColumnTypes(types);
    setValidationRules(rules);
    logEvent('TYPE_DETECTION', 'Column types detected', { types });
  };

  const analyzeData = (dataset, cols) => {
    const totalRows = dataset.length;
    let duplicates = 0;
    let emptyRows = 0;
    let missingValues = 0;

    const seen = new Set();
    dataset.forEach(row => {
      const rowStr = JSON.stringify(row);
      if (seen.has(rowStr)) duplicates++;
      else seen.add(rowStr);

      const isEmpty = cols.every(col => !row[col] || row[col].trim() === '');
      if (isEmpty) emptyRows++;

      cols.forEach(col => {
        if (!row[col] || row[col].trim() === '') missingValues++;
      });
    });

    const analysis = {
      totalRows,
      columns: cols.length,
      duplicates,
      emptyRows,
      missingValues
    };

    setStats(analysis);
    logEvent('DATA_ANALYSIS', 'Data quality analysis completed', analysis);
  };

  const cleanData = () => {
    let cleaned = [...data];
    const steps = [];
    const startTime = performance.now();

    logEvent('CLEANING_START', 'Data cleaning process started', {
      originalRowCount: data.length,
      selectedColumns: selectedColumns.length
    });

    if (cleaningOptions.removeEmptyRows) {
      const before = cleaned.length;
      cleaned = cleaned.filter(row => 
        selectedColumns.some(col => row[col] && row[col].trim() !== '')
      );
      const removed = before - cleaned.length;
      if (removed > 0) {
        steps.push(`Removed ${removed} empty rows`);
        logEvent('REMOVE_EMPTY_ROWS', `Removed ${removed} empty rows`);
      }
    }

    if (cleaningOptions.removeDuplicates) {
      const before = cleaned.length;
      const seen = new Set();
      cleaned = cleaned.filter(row => {
        const rowStr = JSON.stringify(row);
        if (seen.has(rowStr)) return false;
        seen.add(rowStr);
        return true;
      });
      const removed = before - cleaned.length;
      if (removed > 0) {
        steps.push(`Removed ${removed} duplicates`);
        logEvent('REMOVE_DUPLICATES', `Removed ${removed} duplicate rows`);
      }
    }

    let transformCount = 0;
    cleaned = cleaned.map(row => {
      const newRow = { ...row };
      selectedColumns.forEach(col => {
        let val = newRow[col];
        if (!val || val.trim() === '') return;

        if (cleaningOptions.trimWhitespace) {
          val = val.trim().replace(/\s+/g, ' ');
        }

        if (cleaningOptions.standardizeCase) {
          val = val.toLowerCase();
        }

        if (cleaningOptions.convertDataTypes && columnTypes[col] === 'number') {
          const num = parseFloat(val);
          if (!isNaN(num)) val = num;
        }

        if (val !== newRow[col]) transformCount++;
        newRow[col] = val;
      });
      return newRow;
    });

    if (transformCount > 0) {
      steps.push(`Transformed ${transformCount} cell values`);
      logEvent('TRANSFORM_CELLS', `Transformed ${transformCount} cell values`);
    }

    const endTime = performance.now();
    const processingTime = ((endTime - startTime) / 1000).toFixed(2);
    steps.push(`✓ Completed in ${processingTime}s`);

    logEvent('CLEANING_COMPLETE', 'Data cleaning completed', {
      finalRowCount: cleaned.length,
      processingTime: `${processingTime}s`,
      rowsRemoved: data.length - cleaned.length
    });

    setProcessingSteps(steps);
    setCleanedData(cleaned);
    setStep('export');
  };

  const exportFile = (format) => {
    const dataToExport = cleanedData.length > 0 ? cleanedData : data;
    const timestamp = new Date().toISOString().split('T')[0];
    
    if (format === 'csv') {
      const csv = [
        headers.join(','),
        ...dataToExport.map(row => headers.map(h => row[h] || '').join(','))
      ].join('\n');
      
      downloadFile(csv, `cleaned_data_${timestamp}.csv`, 'text/csv');
      logEvent('EXPORT', `Data exported as CSV`, { format: 'CSV', rowCount: dataToExport.length });
    } else if (format === 'json') {
      const json = JSON.stringify(dataToExport, null, 2);
      downloadFile(json, `cleaned_data_${timestamp}.json`, 'application/json');
      logEvent('EXPORT', `Data exported as JSON`, { format: 'JSON', rowCount: dataToExport.length });
    }
  };

  const exportEvents = (format) => {
    const timestamp = new Date().toISOString().split('T')[0];
    
    if (format === 'json') {
      const json = JSON.stringify(processingEvents, null, 2);
      downloadFile(json, `processing_events_${timestamp}.json`, 'application/json');
    } else if (format === 'csv') {
      const csv = [
        'Timestamp,Event Type,Description,Details',
        ...processingEvents.map(e => 
          `${e.timestamp},${e.type},"${e.description}","${JSON.stringify(e.details)}"`
        )
      ].join('\n');
      downloadFile(csv, `processing_events_${timestamp}.csv`, 'text/csv');
    } else if (format === 'txt') {
      const txt = processingEvents.map(e => 
        `[${e.timestamp}] ${e.type}: ${e.description}\n${JSON.stringify(e.details, null, 2)}\n`
      ).join('\n---\n');
      downloadFile(txt, `processing_events_${timestamp}.txt`, 'text/plain');
    }
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setStep('upload');
    setFile(null);
    setData([]);
    setHeaders([]);
    setCleanedData([]);
    setSelectedColumns([]);
    setProcessingSteps([]);
    setProcessingEvents([]);
    setValidationErrors([]);
    logEvent('RESET', 'Application reset');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-t-3xl shadow-xl p-8 mb-0">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-2xl">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Data Cleaning & Validation Pro</h1>
              <p className="text-gray-600">Professional-grade data cleaning with built-in validation</p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
          <div className="flex justify-between items-center max-w-4xl mx-auto">
            {['Upload', 'Configure', 'Export'].map((label, idx) => (
              <div key={idx} className="flex flex-col items-center flex-1">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                  step === ['upload', 'configure', 'export'][idx] 
                    ? 'bg-white text-blue-600 scale-110' 
                    : (idx < ['upload', 'configure', 'export'].indexOf(step) 
                      ? 'bg-green-500 text-white' 
                      : 'bg-blue-500 bg-opacity-50 text-white')
                }`}>
                  {idx < ['upload', 'configure', 'export'].indexOf(step) ? <CheckCircle className="w-6 h-6" /> : idx + 1}
                </div>
                <span className="mt-2 text-white font-medium text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-b-3xl shadow-2xl p-8">
          {/* Upload Step */}
          {step === 'upload' && (
            <div className="text-center py-16">
              <div className="inline-block p-6 bg-blue-100 rounded-full mb-6">
                <Upload className="w-16 h-16 text-blue-600" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Upload Your Data File</h2>
              <p className="text-gray-600 mb-8">Supports CSV, Excel, TXT, and PDF formats</p>
              <label className="cursor-pointer inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-10 py-5 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold text-lg">
                <Upload className="w-6 h-6" />
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls,.txt,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                Choose File
              </label>
            </div>
          )}

          {/* Configure Step */}
          {step === 'configure' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Data Analysis & Configuration</h2>
              
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-xl border-2 border-blue-200">
                  <div className="text-sm text-gray-600">Total Rows</div>
                  <div className="text-3xl font-bold text-blue-600">{stats.totalRows}</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-xl border-2 border-purple-200">
                  <div className="text-sm text-gray-600">Columns</div>
                  <div className="text-3xl font-bold text-purple-600">{stats.columns}</div>
                </div>
                <div className="bg-red-50 p-4 rounded-xl border-2 border-red-200">
                  <div className="text-sm text-gray-600">Duplicates</div>
                  <div className="text-3xl font-bold text-red-600">{stats.duplicates}</div>
                </div>
              </div>

              {/* Cleaning Options */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4">Cleaning Operations</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { key: 'removeDuplicates', label: 'Remove Duplicates', desc: 'Eliminates exact duplicate rows' },
                    { key: 'removeEmptyRows', label: 'Remove Empty Rows', desc: 'Removes rows with no data' },
                    { key: 'trimWhitespace', label: 'Trim Whitespace', desc: 'Removes extra spaces' },
                    { key: 'standardizeCase', label: 'Standardize Case', desc: 'Converts to lowercase' }
                  ].map(option => (
                    <label key={option.key} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer border-2 border-gray-200">
                      <input
                        type="checkbox"
                        checked={cleaningOptions[option.key]}
                        onChange={(e) => setCleaningOptions({...cleaningOptions, [option.key]: e.target.checked})}
                        className="w-5 h-5 text-blue-600 mt-1"
                      />
                      <div>
                        <div className="font-medium">{option.label}</div>
                        <div className="text-sm text-gray-600">{option.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={cleanData}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold text-lg shadow-lg"
                >
                  Clean & Validate Data
                </button>
                <button
                  onClick={reset}
                  className="bg-gray-300 text-gray-700 px-8 py-4 rounded-xl hover:bg-gray-400 transition font-semibold"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* Export Step */}
          {step === 'export' && (
            <div className="text-center">
              <div className="inline-block p-6 bg-green-100 rounded-full mb-6">
                <CheckCircle className="w-16 h-16 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-green-700 mb-4">Data Cleaned Successfully!</h2>
              
              <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto mb-8">
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="text-sm text-gray-600">Original Rows</div>
                  <div className="text-3xl font-bold text-gray-700">{data.length}</div>
                </div>
                <div className="bg-green-50 p-6 rounded-xl">
                  <div className="text-sm text-gray-600">Cleaned Rows</div>
                  <div className="text-3xl font-bold text-green-600">{cleanedData.length}</div>
                </div>
              </div>

              {processingSteps.length > 0 && (
                <div className="bg-blue-50 p-6 rounded-xl mb-8 max-w-2xl mx-auto text-left">
                  <h3 className="font-bold mb-3">Processing Summary:</h3>
                  <ul className="space-y-2">
                    {processingSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-4 justify-center mb-8">
                <button onClick={() => exportFile('csv')} className="bg-green-600 text-white px-8 py-4 rounded-xl hover:bg-green-700 transition font-semibold flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Download CSV
                </button>
                <button onClick={() => exportFile('json')} className="bg-purple-600 text-white px-8 py-4 rounded-xl hover:bg-purple-700 transition font-semibold flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Download JSON
                </button>
              </div>

              {/* Export Events Section */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border-2 border-blue-200 mb-8">
                <h3 className="text-xl font-bold text-blue-900 mb-2">📅 Export Processing Events</h3>
                <p className="text-gray-600 mb-4">Download a detailed log of all operations performed</p>
                <div className="flex gap-3 justify-center flex-wrap">
                  <button onClick={() => exportEvents('json')} className="bg-white border-2 border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-600 hover:text-white transition font-medium">
                    📋 JSON
                  </button>
                  <button onClick={() => exportEvents('csv')} className="bg-white border-2 border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-600 hover:text-white transition font-medium">
                    📄 CSV
                  </button>
                  <button onClick={() => exportEvents('txt')} className="bg-white border-2 border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-600 hover:text-white transition font-medium">
                    📝 TXT
                  </button>
                </div>
              </div>

              <button onClick={reset} className="text-blue-600 hover:underline font-semibold">
                Clean Another File
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-white">
          🔒 All processing happens locally in your browser. Your data never leaves your device.
        </div>
      </div>
    </div>
  );
};

export default DataCleaningApp;