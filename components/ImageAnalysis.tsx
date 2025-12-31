
import React, { useState } from 'react';
import { analyzeDentalImage } from '../services/geminiService';

const ImageAnalysis: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const base64 = image.split(',')[1];
      const mimeType = image.split(',')[0].split(':')[1].split(';')[0];
      const analysis = await analyzeDentalImage(base64, mimeType);
      setResult(analysis);
    } catch (error) {
      console.error(error);
      setResult("Error analyzing image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-slate-800 mb-2">AI Dental Analyzer</h3>
          <p className="text-slate-500">Upload a clear photo of your teeth or gums for a quick AI-powered preliminary check.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="relative aspect-video rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center overflow-hidden group">
              {image ? (
                <>
                  <img src={image} alt="Upload" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => setImage(null)}
                    className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </>
              ) : (
                <div className="text-center p-6">
                  <i className="fas fa-cloud-upload-alt text-4xl text-slate-400 mb-4"></i>
                  <p className="text-slate-600 font-medium">Click to upload photo</p>
                  <p className="text-slate-400 text-sm">PNG, JPG up to 10MB</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              )}
            </div>
            <button
              onClick={handleAnalyze}
              disabled={!image || loading}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch animate-spin"></i>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <i className="fas fa-microscope"></i>
                  <span>Run Analysis</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col">
            <div className="flex-1 bg-slate-50 rounded-2xl p-6 border border-slate-200 min-h-[300px]">
              {result ? (
                <div className="prose prose-slate max-w-none">
                  <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center space-x-2">
                    <i className="fas fa-clipboard-list text-blue-500"></i>
                    <span>Observation Report</span>
                  </h4>
                  <div className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">
                    {result}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 opacity-60">
                  <i className="fas fa-file-medical-alt text-5xl"></i>
                  <p className="text-center text-sm font-medium">Your analysis results will appear here after scanning.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start space-x-3 text-amber-800 text-sm">
        <i className="fas fa-exclamation-triangle mt-1"></i>
        <p><strong>Disclaimer:</strong> This tool is for educational purposes only. It does not provide medical advice, diagnosis, or treatment. Always seek the advice of your dentist or other qualified health provider with any questions regarding a medical condition.</p>
      </div>
    </div>
  );
};

export default ImageAnalysis;
