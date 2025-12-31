
import React, { useState } from 'react';
import { editSmileImage } from '../services/geminiService';

const ImageEditor: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setEditedImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!sourceImage || !prompt.trim()) return;
    setLoading(true);
    try {
      const base64 = sourceImage.split(',')[1];
      const mimeType = sourceImage.split(',')[0].split(':')[1].split(';')[0];
      const result = await editSmileImage(base64, mimeType, prompt);
      if (result) {
        setEditedImage(result);
      } else {
        alert("Failed to edit image. Try a different prompt.");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred during editing.");
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "Make teeth look whiter and brighter",
    "Add a vintage photo filter",
    "Visualize dental braces on my teeth",
    "Remove distractions from the background",
    "Improve lighting and contrast"
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-slate-800 mb-2">Smile Visualizer</h3>
          <p className="text-slate-500">Use text prompts to modify your dental photos. Visualize whitening, treatments, or simply enhance your photos.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Original View */}
          <div className="space-y-4">
            <h4 className="font-semibold text-slate-700 flex items-center space-x-2">
              <span className="w-2 h-2 bg-slate-300 rounded-full"></span>
              <span>Source Photo</span>
            </h4>
            <div className="relative aspect-square rounded-2xl border-2 border-slate-100 bg-slate-50 flex items-center justify-center overflow-hidden">
              {sourceImage ? (
                <img src={sourceImage} alt="Original" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-6">
                  <i className="fas fa-image text-4xl text-slate-300 mb-4"></i>
                  <p className="text-slate-400 text-sm font-medium">Upload a photo to start</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Edited View */}
          <div className="space-y-4">
            <h4 className="font-semibold text-slate-700 flex items-center space-x-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <span>AI Visualization</span>
            </h4>
            <div className="relative aspect-square rounded-2xl border-2 border-slate-100 bg-slate-50 flex items-center justify-center overflow-hidden">
              {loading ? (
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-blue-600 font-medium">Reimagining your smile...</p>
                </div>
              ) : editedImage ? (
                <img src={editedImage} alt="Edited" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-6 text-slate-300">
                  <i className="fas fa-magic text-4xl mb-4"></i>
                  <p className="text-sm">Processed image will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => setPrompt(s)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-full transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex flex-col md:flex-row items-stretch md:items-center space-y-3 md:space-y-0 md:space-x-4">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. 'Make my smile brighter'"
              className="flex-1 px-6 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm bg-white text-slate-900 placeholder-slate-400 text-base"
            />
            <button
              onClick={handleEdit}
              disabled={!sourceImage || !prompt.trim() || loading}
              className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <span>Generate</span>
              <i className="fas fa-sparkles"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
