import { useState } from 'react';
import Papa from 'papaparse';
import { UploadCloud, CheckCircle } from 'lucide-react';

export default function UploadSection({ onDataLoaded }) {
  const [fileError, setFileError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setFileError('Please upload a valid CSV file.');
      return;
    }

    setFileError('');
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setFileError('Error parsing CSV file.');
          console.error(results.errors);
        } else {
          setSuccess(true);
          onDataLoaded(results.data);
        }
      },
    });
  };

  return (
    <div className="glass-panel p-8 rounded-2xl flex flex-col items-center justify-center border-dashed border-2 border-gray-600 hover:border-indigo-500 transition-colors">
      {!success ? (
        <>
          <UploadCloud size={48} className="text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-200">Upload your CSV</h3>
          <p className="text-sm text-gray-400 mb-6 text-center">
            Upload your dataset to start querying with Talking Rabbitt.
          </p>
          <label className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-full cursor-pointer transition-colors shadow-lg shadow-indigo-500/30 font-medium">
            Browse Files
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          {fileError && <p className="text-red-400 mt-4 text-sm">{fileError}</p>}
        </>
      ) : (
        <>
          <CheckCircle size={48} className="text-emerald-400 mb-4" />
          <h3 className="text-xl font-semibold text-emerald-300">Dataset Loaded</h3>
          <p className="text-sm text-gray-400 mt-2">Ready for analysis</p>
          <label className="text-indigo-400 hover:text-indigo-300 text-sm mt-4 cursor-pointer underline">
            Upload a different file
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </>
      )}
    </div>
  );
}
