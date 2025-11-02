import api from './api';
import axios from 'axios';

// For file uploads, we need to use multipart/form-data
const fileApi = axios.create({
  baseURL: 'http://localhost:8080/api',
});

const noteService = {
  getAllNotes: async () => {
    try {
      const response = await api.get('/notes');
      return response.data;
    } catch (error) {
      console.error('Error fetching notes:', error);
      throw error;
    }
  },

  getNotesBySubjectId: async (subjectId) => {
    try {
      const response = await api.get(`/notes/subject/${subjectId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching notes for subject ${subjectId}:`, error);
      throw error;
    }
  },

  getNoteById: async (id) => {
    try {
      const response = await api.get(`/notes/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching note ${id}:`, error);
      throw error;
    }
  },

  uploadNote: async (unitName, subjectId, file) => {
    try {
      const formData = new FormData();
      formData.append('unitName', unitName);
      formData.append('subjectId', subjectId);
      formData.append('file', file);

      const response = await fileApi.post('/notes', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      console.error('Error uploading note:', error);
      throw error;
    }
  },

  updateNote: async (id, unitName, subjectId, file = null) => {
    try {
      const formData = new FormData();
      formData.append('unitName', unitName);
      formData.append('subjectId', subjectId);
      
      if (file) {
        formData.append('file', file);
      }

      const response = await fileApi.put(`/notes/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      console.error(`Error updating note ${id}:`, error);
      throw error;
    }
  },

  deleteNote: async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      return true;
    } catch (error) {
      console.error(`Error deleting note ${id}:`, error);
      throw error;
    }
  },

  // Helper function to download a file
  downloadNote: (fileUrl) => {
    window.open(fileUrl, '_blank');
  }
};

export default noteService; 