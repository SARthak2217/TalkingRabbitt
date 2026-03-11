import { useState } from 'react';
import axios from 'axios';
import { Bot, LineChart as LineChartIcon, AlertCircle } from 'lucide-react';
import UploadSection from './components/UploadSection';
import QuerySection from './components/QuerySection';
import ResultsPanel from './components/ResultsPanel';

function App() {
  const [dataset, setDataset] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleDataLoaded = (data) => {
    setDataset(data);
    setResult(null);
    setError(null);
  };

  const handleQuerySubmit = async (query) => {
    if (!dataset) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post('http://localhost:3001/api/analyze', {
        data: dataset,
        question: query,
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error || 
        'Failed to connect to the server. Make sure the backend is running.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-10 flex justify-center">
      <div className="w-full max-w-5xl">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6 glass-panel p-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-3 rounded-2xl shadow-lg shadow-purple-500/20">
              <Bot size={36} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                Talking <span className="gradient-text">Rabbitt</span>
              </h1>
              <p className="text-gray-400 text-sm mt-1">AI Conversational Analytics Tool</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full border border-gray-700/50">
            <LineChartIcon size={18} className="text-gray-400" />
            <span className="text-sm font-medium text-gray-300">Natural Language Queries</span>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column - Controls */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <UploadSection onDataLoaded={handleDataLoaded} />
            
            <QuerySection
              onSubmit={handleQuerySubmit}
              isLoading={isLoading}
              disabled={!dataset}
            />
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex items-start gap-3">
                <AlertCircle className="text-red-400 shrink-0" size={20} />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-7 flex flex-col relative min-h-[400px]">
            {isLoading && (
              <div className="absolute inset-0 z-10 glass-panel flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-indigo-300 font-medium animate-pulse">Analyzing dataset...</p>
                <p className="text-gray-500 text-sm mt-2">The Rabbitt is thinking.</p>
              </div>
            )}
            
            {result ? (
              <ResultsPanel result={result} />
            ) : !isLoading && (
              <div className="glass-panel p-10 h-full flex flex-col border-dashed items-center justify-center text-center text-gray-400">
                <Bot size={64} className="opacity-20 mb-6" />
                <h3 className="text-xl font-semibold text-gray-300 mb-2">No active query</h3>
                <p className="max-w-xs">
                  Upload a dataset and ask a question to see the AI generate insights and dynamic charts.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
