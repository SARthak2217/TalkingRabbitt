import { useState, useRef } from 'react';
import { Send, Mic, MicOff, Search } from 'lucide-react';

export default function QuerySection({ onSubmit, isLoading, disabled }) {
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognitionRef = useRef(null);

  const toggleListen = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      if (!SpeechRecognition) {
        alert("Your browser doesn't support speech recognition.");
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (query.trim() && !disabled) {
        onSubmit(query);
      }
    }
  };

  return (
    <div className="glass-panel p-6 w-full flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-2">
        <Search size={20} className="text-indigo-400" />
        <h2 className="text-lg font-medium text-gray-200">Ask a Question</h2>
      </div>
      <div className="relative flex items-center bg-gray-900/50 rounded-xl border border-gray-700/50 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all p-2 gap-2">
        <button
          onClick={toggleListen}
          disabled={disabled}
          className={`p-3 rounded-full transition-colors ${
            isListening ? 'bg-red-500/20 text-red-400' : 'hover:bg-gray-800 text-gray-400'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          title={isListening ? "Stop listening" : "Start voice input"}
        >
          {isListening ? <MicOff size={20} className="animate-pulse" /> : <Mic size={20} />}
        </button>
        <textarea
          className="flex-1 bg-transparent border-none outline-none resize-none px-2 py-3 text-gray-100 placeholder-gray-500 min-h-[50px] max-h-[150px]"
          placeholder="e.g. Which region generated the highest revenue?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={2}
        />
        <button
          onClick={() => query.trim() && !disabled && onSubmit(query)}
          disabled={!query.trim() || disabled || isLoading}
          className={`p-3 rounded-full bg-indigo-600 text-white transition-opacity ${
            (!query.trim() || disabled || isLoading) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-500 shadow-lg shadow-indigo-600/30'
          }`}
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Send size={20} />
          )}
        </button>
      </div>
    </div>
  );
}
