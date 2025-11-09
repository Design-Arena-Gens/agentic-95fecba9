'use client';

import { useState, useRef, useEffect } from 'react';
import { FaMicrophone, FaMicrophoneSlash, FaUpload, FaDownload } from 'react-icons/fa';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Product {
  [key: string]: string | number;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [catalogData, setCatalogData] = useState<Product[]>([]);
  const [rawData, setRawData] = useState<string>('');
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = async (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        handleVoiceInput(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleVoiceInput = async (text: string) => {
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    await processCommand(text);
  };

  const processCommand = async (command: string) => {
    setIsProcessing(true);

    try {
      const response = await fetch('/api/jarvis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command,
          catalogData,
          rawData
        }),
      });

      const data = await response.json();

      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);

      if (data.updatedCatalog) {
        setCatalogData(data.updatedCatalog);
      }

      if (data.speak) {
        speak(data.response);
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request.'
      }]);
    }

    setIsProcessing(false);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload-catalog', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      setCatalogData(data.catalogData);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Catalog loaded successfully! Found ${data.catalogData.length} products.`
      }]);
      speak(`Catalog loaded successfully! Found ${data.catalogData.length} products.`);
    } catch (error) {
      console.error('Upload error:', error);
    }
  };

  const downloadCatalog = () => {
    const json = JSON.stringify(catalogData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'updated-catalog.json';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
            J.A.R.V.I.S.
          </h1>
          <p className="text-gray-300 text-lg">Just A Rather Very Intelligent System</p>
          <p className="text-gray-400 text-sm mt-2">E-commerce Catalog Management AI Assistant</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-purple-500/20 p-6">
            <div className="h-96 overflow-y-auto mb-4 space-y-4 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-slate-700">
              {messages.length === 0 && (
                <div className="text-center text-gray-400 mt-20">
                  <p className="text-xl mb-4">👋 Hello! I'm J.A.R.V.I.S.</p>
                  <p className="text-sm">Your personal AI assistant for e-commerce catalog management.</p>
                  <p className="text-sm mt-2">Upload your catalog and tell me what you need!</p>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                        : 'bg-slate-700/70 text-gray-100 border border-purple-500/30'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {isProcessing && (
                <div className="flex justify-start">
                  <div className="bg-slate-700/70 text-gray-100 p-4 rounded-2xl border border-purple-500/30">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={toggleListening}
                className={`p-4 rounded-full transition-all duration-300 ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                    : 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600'
                } text-white shadow-lg`}
                disabled={isProcessing}
              >
                {isListening ? <FaMicrophoneSlash size={24} /> : <FaMicrophone size={24} />}
              </button>
              <input
                type="text"
                placeholder="Type your command..."
                className="flex-1 bg-slate-700/50 text-white px-6 py-4 rounded-full border border-purple-500/30 focus:outline-none focus:border-purple-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    handleVoiceInput(e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>
          </div>

          {/* Control Panel */}
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-purple-500/20 p-6">
              <h2 className="text-xl font-bold text-white mb-4">Catalog Management</h2>

              <div className="space-y-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg"
                >
                  <FaUpload />
                  <span>Upload Catalog</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  onClick={downloadCatalog}
                  disabled={catalogData.length === 0}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg"
                >
                  <FaDownload />
                  <span>Download Updated</span>
                </button>
              </div>

              <div className="mt-6 p-4 bg-slate-700/50 rounded-xl">
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Catalog Stats</h3>
                <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                  {catalogData.length} Products
                </p>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-purple-500/20 p-6">
              <h3 className="text-lg font-bold text-white mb-3">Raw Data Input</h3>
              <textarea
                value={rawData}
                onChange={(e) => setRawData(e.target.value)}
                placeholder="Paste your raw product data here for reference..."
                className="w-full h-32 bg-slate-700/50 text-white px-4 py-3 rounded-xl border border-purple-500/30 focus:outline-none focus:border-purple-500 resize-none"
              />
            </div>

            <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-2xl border border-purple-500/20 p-6">
              <h3 className="text-lg font-bold text-white mb-3">Supported Platforms</h3>
              <div className="grid grid-cols-2 gap-2">
                {['Amazon', 'Flipkart', 'Meesho', 'Myntra'].map((platform) => (
                  <div key={platform} className="bg-slate-700/50 text-gray-300 py-2 px-3 rounded-lg text-sm text-center">
                    {platform}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center mt-8 text-gray-400 text-sm">
          <p>💡 Try saying: "Fill the catalog with this data" or "Update product titles for Amazon"</p>
        </footer>
      </div>
    </div>
  );
}
