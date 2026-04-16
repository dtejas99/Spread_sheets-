// src/services/api.js
const API_BASE_URL = 'http://localhost:8080/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    console.log(`Making ${options.method || 'GET'} request to:`, url);
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      // Handle 204 No Content responses
      if (response.status === 204) {
        return null;
      }

      const data = await response.json();
      console.log('API Response:', data);
      return data;
    } catch (error) {
      console.error('API Request Failed:', error);
      throw error;
    }
  }

  // Spreadsheet endpoints
  async getSpreadsheets() {
    return this.request('/spreadsheets');
  }

  async getSpreadsheet(id) {
    return this.request(`/spreadsheets/${id}`);
  }

  async createSpreadsheet(name) {
    const params = name ? `?name=${encodeURIComponent(name)}` : '';
    console.log('Creating spreadsheet with name:', name);
    return this.request(`/spreadsheets${params}`, { method: 'POST' });
  }

  async updateSpreadsheetName(id, name) {
    return this.request(`/spreadsheets/${id}?name=${encodeURIComponent(name)}`, { method: 'PUT' });
  }

  async deleteSpreadsheet(id) {
    return this.request(`/spreadsheets/${id}`, { method: 'DELETE' });
  }

  async updateSheetCells(sheetId, cellData) {
    console.log('Updating sheet cells:', sheetId, cellData);
    return this.request(`/spreadsheets/sheets/${sheetId}/cells`, {
      method: 'PUT',
      body: JSON.stringify(cellData),
    });
  }

  async addSheet(spreadsheetId, name) {
    const params = name ? `?name=${encodeURIComponent(name)}` : '';
    return this.request(`/spreadsheets/${spreadsheetId}/sheets${params}`, { method: 'POST' });
  }

  async updateSheetName(sheetId, name) {
    return this.request(`/spreadsheets/sheets/${sheetId}/name?name=${encodeURIComponent(name)}`, { method: 'PUT' });
  }

  async deleteSheet(spreadsheetId, sheetId) {
    return this.request(`/spreadsheets/${spreadsheetId}/sheets/${sheetId}`, { method: 'DELETE' });
  }

  // Test connection
  async testConnection() {
    try {
      const result = await this.request('/test');
      console.log('Connection test successful:', result);
      return true;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}

export default new ApiService();