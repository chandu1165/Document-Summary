import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds timeout for OCR/AI processing
});

export const checkHealth = async () => {
  try {
    const response = await api.get('/api/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw error;
  }
};

export const extractDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await api.post('/api/documents/extract', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    const errorMsg =
      error.response?.data?.detail ||
      error.message ||
      'Failed to upload and extract document text.';
    throw new Error(errorMsg);
  }
};

export const summarizeDocument = async (text, summaryLength = 'medium') => {
  try {
    const response = await api.post('/api/documents/summarize', {
      text,
      summary_length: summaryLength,
    });
    return response.data;
  } catch (error) {
    const errorMsg =
      error.response?.data?.detail ||
      error.message ||
      'Summary generation failed. Please try again.';
    throw new Error(errorMsg);
  }
};

export default api;
