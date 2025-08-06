import axios from 'axios';
import { API_BASE_URL } from './api';

export interface Amenity {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  category: AmenityCategory;
  isActive: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export enum AmenityCategory {
  RoomFeatures = 0,
  Bathroom = 1,
  Entertainment = 2,
  Connectivity = 3,
  FoodAndDrink = 4,
  Services = 5,
  Accessibility = 6,
  Views = 7,
  Safety = 8,
  Other = 9
}

class AmenityService {
  private baseUrl = `${API_BASE_URL}/amenities`;

  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  async getAllAmenities(): Promise<Amenity[]> {
    try {
      const response = await axios.get(this.baseUrl, {
        headers: this.getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching amenities:', error);
      throw error;
    }
  }

  async getActiveAmenities(): Promise<Amenity[]> {
    const amenities = await this.getAllAmenities();
    return amenities.filter(a => a.isActive);
  }

  async getAmenityById(id: string): Promise<Amenity> {
    const response = await axios.get(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
    return response.data;
  }

  async createAmenity(amenity: Omit<Amenity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Amenity> {
    const response = await axios.post(this.baseUrl, amenity, {
      headers: this.getAuthHeaders()
    });
    return response.data;
  }

  async updateAmenity(id: string, amenity: Partial<Amenity>): Promise<Amenity> {
    const response = await axios.put(`${this.baseUrl}/${id}`, amenity, {
      headers: this.getAuthHeaders()
    });
    return response.data;
  }

  async deleteAmenity(id: string): Promise<void> {
    await axios.delete(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  async reorderAmenities(amenityOrders: { id: string; displayOrder: number }[]): Promise<void> {
    await axios.post(`${this.baseUrl}/reorder`, amenityOrders, {
      headers: this.getAuthHeaders()
    });
  }

  getCategoryName(category: AmenityCategory): string {
    const categoryNames: Record<AmenityCategory, string> = {
      [AmenityCategory.RoomFeatures]: 'Room Features',
      [AmenityCategory.Bathroom]: 'Bathroom',
      [AmenityCategory.Entertainment]: 'Entertainment',
      [AmenityCategory.Connectivity]: 'Connectivity',
      [AmenityCategory.FoodAndDrink]: 'Food & Drink',
      [AmenityCategory.Services]: 'Services',
      [AmenityCategory.Accessibility]: 'Accessibility',
      [AmenityCategory.Views]: 'Views',
      [AmenityCategory.Safety]: 'Safety',
      [AmenityCategory.Other]: 'Other'
    };
    return categoryNames[category] || 'Unknown';
  }

}

export const amenityService = new AmenityService();