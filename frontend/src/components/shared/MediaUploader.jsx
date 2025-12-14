/**
 * Shared Media Uploader Component
 * Handles both file uploads and URL inputs for all tools
 */
import React, { useState } from 'react';
import { Upload, Link as LinkIcon, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { videosAPI } from '../../services/api';

const MediaUploader = ({ 
  onMediaReady, 
  label = 'Video',
  accept = 'video/*',
  placeholder = 'https://youtube.com/watch?v=... or any video URL',
  disabled = false 
}) => {
  const [inputMethod, setInputMethod] = useState('url');
  const [url, setUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null); // null, 'success', 'error'
  const [error, setError] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');

  const handleUrlSubmit = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    setUploading(true);
    setError('');
    setStatus(null);

    try {
      // For now, we accept the URL directly
      // Backend will download if needed during processing
      const result = await videosAPI.fromUrl(url.trim());
      setMediaUrl(result.file_url);
      setStatus('success');
      onMediaReady(result.file_url, result);
    } catch (err) {
      // If API fails, still pass the URL directly
      // Backend split-screen accepts URLs directly
      setMediaUrl(url.trim());
      setStatus('success');
      onMediaReady(url.trim(), { file_url: url.trim(), type: 'external' });
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setStatus(null);

    try {
      const result = await videosAPI.upload(file);
      setMediaUrl(result.file_url);
      setStatus('success');
      onMediaReady(result.file_url, result);
    } catch (err) {
      setError(err.message || 'Upload failed');
      setStatus('error');
    } finally {
      setUploading(false);
    }
  };

  const resetState = () => {
    setUrl('');
    setMediaUrl('');
    setStatus(null);
    setError('');
    onMediaReady(null, null);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm text-gray-400 mb-2">{label}</label>
      
      {/* Input Method Toggle */}
      <div className="flex gap-2 mb-4">
        <Button
          type="button"
          variant={inputMethod === 'url' ? 'default' : 'outline'}
          onClick={() => setInputMethod('url')}
          className={inputMethod === 'url' ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
          disabled={disabled || uploading}
          size="sm"
        >
          <LinkIcon className="w-4 h-4 mr-2" />
          Video URL
        </Button>
        <Button
          type="button"
          variant={inputMethod === 'upload' ? 'default' : 'outline'}
          onClick={() => setInputMethod('upload')}
          className={inputMethod === 'upload' ? 'bg-white text-black' : 'border-white/10 text-gray-400'}
          disabled={disabled || uploading}
          size="sm"
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload File
        </Button>
      </div>

      {/* URL Input */}
      {inputMethod === 'url' && (
        <div className="flex gap-2">
          <Input
            type="url"
            placeholder={placeholder}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setStatus(null);
              setError('');
            }}
            className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
            disabled={disabled || uploading || status === 'success'}
          />
          {status === 'success' ? (
            <Button 
              type="button"
              variant="outline" 
              onClick={resetState}
              className="border-white/10 text-gray-400"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Clear
            </Button>
          ) : (
            <Button 
              type="button"
              onClick={handleUrlSubmit}
              disabled={disabled || uploading || !url.trim()}
              className="bg-white text-black hover:bg-gray-200"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Use URL'
              )}
            </Button>
          )}
        </div>
      )}

      {/* File Upload */}
      {inputMethod === 'upload' && (
        <div className="relative">
          {status === 'success' ? (
            <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-green-300">File uploaded successfully</span>
              </div>
              <Button 
                type="button"
                variant="outline" 
                onClick={resetState}
                className="border-white/10 text-gray-400"
                size="sm"
              >
                Change
              </Button>
            </div>
          ) : (
            <label className={`block border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              disabled || uploading ? 'border-white/5 opacity-50' : 'border-white/10 hover:border-purple-500/50'
            }`}>
              <input
                type="file"
                accept={accept}
                onChange={handleFileUpload}
                disabled={disabled || uploading}
                className="hidden"
              />
              {uploading ? (
                <>
                  <Loader2 className="w-10 h-10 text-purple-400 mx-auto mb-3 animate-spin" />
                  <p className="text-white font-medium">Uploading...</p>
                </>
              ) : (
                <>
                  <Upload className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                  <p className="text-white font-medium mb-1">Drop your file here</p>
                  <p className="text-gray-500 text-sm">or click to browse</p>
                </>
              )}
            </label>
          )}
        </div>
      )}

      {/* Status Indicator */}
      {status === 'success' && mediaUrl && (
        <div className="flex items-center gap-2 text-green-400 text-sm">
          <CheckCircle className="w-4 h-4" />
          <span>Media ready: {mediaUrl.length > 50 ? `${mediaUrl.substring(0, 50)}...` : mediaUrl}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 text-red-400 text-sm">
          <XCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default MediaUploader;
