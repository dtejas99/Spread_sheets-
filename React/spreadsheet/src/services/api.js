// src/services/api.js
// Make sure this points to the correct base URL
const API_BASE_URL = 'http://localhost:8080/api/spreadsheets';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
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

  async testConnection() {
    try {
      // This will call: http://localhost:8080/api/spreadsheets/test
      const result = await this.request('/test');
      console.log('Connection test successful:', result);
      return true;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  async getSpreadsheets() {
    return this.request('');  // GET http://localhost:8080/api/spreadsheets
  }

  async getSpreadsheet(id) {
    return this.request(`/${id}`);  // GET http://localhost:8080/api/spreadsheets/{id}
  }

  async createSpreadsheet(name) {
    const params = name ? `?name=${encodeURIComponent(name)}` : '';
    console.log('Creating spreadsheet with name:', name);
    return this.request(`${params}`, { method: 'POST' });  // POST http://localhost:8080/api/spreadsheets?name=xxx
  }

  async updateSpreadsheetName(id, name) {
    return this.request(`/${id}?name=${encodeURIComponent(name)}`, { method: 'PUT' });
  }

  async deleteSpreadsheet(id) {
    return this.request(`/${id}`, { method: 'DELETE' });
  }

  async updateSheetCells(sheetId, cellData) {
    console.log('Updating sheet cells:', sheetId);
    return this.request(`/sheets/${sheetId}/cells`, {
      method: 'PUT',
      body: JSON.stringify(cellData),
    });
  }

  async addSheet(spreadsheetId, name) {
    const params = name ? `?name=${encodeURIComponent(name)}` : '';
    return this.request(`/${spreadsheetId}/sheets${params}`, { method: 'POST' });
  }

  async updateSheetName(sheetId, name) {
    return this.request(`/sheets/${sheetId}/name?name=${encodeURIComponent(name)}`, { method: 'PUT' });
  }

  async deleteSheet(spreadsheetId, sheetId) {
    return this.request(`/${spreadsheetId}/sheets/${sheetId}`, { method: 'DELETE' });
  }
}

export default new ApiService();