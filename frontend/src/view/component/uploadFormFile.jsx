import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

function UploadFormPayrun({ onCancel }) {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [step, setStep] = useState(0); // 0: upload, 1: mapping
  const [headers, setHeaders] = useState([]);
  const fileInputRef = useRef(null);

  // File select handler
  const handleFileSelect = (f) => {
    if (f) {
      const allowedTypes = ['.csv', '.tsv', '.xls', '.xlsx'];
      const fileExtension = '.' + f.name.split('.').pop().toLowerCase();
      if (allowedTypes.includes(fileExtension)) {
        setFile(f);
        setFileName(f.name);
      } else {
        alert('Please select a CSV, TSV, XLS, or XLSX file.');
      }
    }
  };

  // Drag & drop
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  // Click to open file selector
  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  // Remove file
  const handleRemoveFile = () => {
    setFile(null);
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Read header dan lanjut mapping
  const handleNext = () => {
    if (!file) return;
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    if (fileExtension === '.csv' || fileExtension === '.tsv') {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          setHeaders(results.meta.fields || []);
          setStep(1);
        }
      });
    } else if (fileExtension === '.xls' || fileExtension === '.xlsx') {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        setHeaders(jsonData[0]?.map(h => h?.toString()) || []);
        setStep(1);
      };
      reader.readAsArrayBuffer(file);
    }
  };

  // Back to upload
  const handleBack = () => {
    setStep(0);
    setHeaders([]);
  };

  // === STEP 0: Upload ===
  if (step === 0) {
    return (
      <div className="bg-white w-fit max-w-xl rounded-md p-6 shadow">
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-4">
            Download a{" "}
            <a
              href="/sample/sample_past_payroll_statement.csv"
              download
              className="text-blue-600 underline cursor-pointer"
            >
              sample file
            </a>{" "}
            and compare with your import file to ensure readiness.
          </p>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${isDragOver
              ? 'border-blue-400 bg-blue-50'
              : file
                ? 'border-green-400 bg-green-50'
                : 'border-gray-300 bg-gray-50'
              }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.xls,.xlsx"
              onChange={e => handleFileSelect(e.target.files[0])}
              className="hidden"
            />
            {file ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center">
                  {/* Add your FileIcon here if available */}
                  <span role="img" aria-label="file" className="text-3xl text-green-600">📄</span>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-900">{fileName}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                >
                  <span role="img" aria-label="close">❌</span>
                  Remove file
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center">
                  {/* Add your UploadIcon here if available */}
                  <span role="img" aria-label="upload" className="text-3xl text-gray-400">📤</span>
                </div>
                <div className="space-y-2">
                  <p className="text-base font-medium text-gray-700">
                    Drop files here or click to upload
                  </p>
                  <p className="text-sm text-gray-500">
                    Max Size: 5 MB | Format: CSV, TSV, XLS
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClickUpload}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
                >
                  Choose File
                </button>
              </div>
            )}
          </div>
        </div>
        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:bg-gray-300"
            disabled={!file}
          >
            Next
          </button>
        </div>
      </div>
    );
  }

  // === STEP 1: Mapping ===
  return (
    <div className="bg-white max-w-4xl rounded-md p-6 shadow">
      <div className="mb-4 flex items-center justify-between">
        <span>
          Selected File: <span className="bg-pink-50 text-pink-700 px-2 py-1 rounded">{fileName}</span>
        </span>
        <button type="button" className="text-blue-500 hover:underline text-sm" onClick={handleBack}>Back</button>
      </div>
      <p className="mb-6 text-gray-600">Map imported file fields to payroll fields below.</p>
      <div className="w-full">
        <div className="flex font-semibold mb-2">
          <div className="w-1/2">Fields</div>
          <div className="w-1/2">Import File Fields</div>
        </div>
        <div>
          {headers.length === 0 
            ? <div className="text-gray-400 text-sm">No headers found</div>
            : headers.map((field, idx) => (
              <div key={field} className="flex items-center mb-2">
                <div className="w-1/2 text-base text-gray-700">
                  {field}{field && field.toLowerCase().includes('number') && <span className="text-red-500 ml-2">*</span>}
                </div>
                <div className="w-1/2">
                  <select className="border border-gray-300 px-3 py-2 rounded text-sm text-gray-600 w-full">
                    <option>Select</option>
                    <option>Employee Number</option>
                    <option>LOP Days</option>
                    <option>Income Tax</option>
                    <option>Surcharge</option>
                    <option>Cess</option>
                    <option>Professional Tax</option>
                    <option>Basic</option>
                    <option>Basic Arrear</option>
                    <option>House Rent Allowance</option>
                    <option>House Rent Allowance Arrear</option>
                  </select>
                </div>
              </div>
            ))
          }
        </div>

        {/* Bawah mapping sesuai screenshot */}
        <div className="bg-gray-50 px-4 py-4 mt-6 rounded-md flex items-center">
          <input
            type="checkbox"
            id="savePrefs"
            className="mr-3"
          />
          <label htmlFor="savePrefs" className="text-gray-700 text-sm">
            Save these selection preferences for future imports.
            <span
              style={{
                marginLeft: '4px',
                fontSize: '12px',
                color: '#b5b5b5',
                cursor: 'pointer'
              }}
              title="This will save your mapping for future use."
            >&#9432;</span>
          </label>
        </div>

        <div className="flex items-center justify-between mt-6">
          <div>
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50"
              onClick={handleBack}
            >
              &#8592; Previous
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-6 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
              // onClick={} // Tambahkan aksi next sesuai flow lanjutan
            >
              Next
            </button>
          </div>
          <div className="text-sm text-red-500 ml-2">
            * indicates mandatory fields
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadFormPayrun;
