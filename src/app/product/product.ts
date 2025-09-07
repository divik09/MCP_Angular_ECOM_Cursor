

import { Component, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// Product Interface
export interface ProductItem {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  category: string;
  vendor: string;
  location: string;
  availability: 'in-stock' | 'out-of-stock' | 'limited';
  rating: number;
  reviews: number;
  features: string[];
}

// Filter Options
export interface FilterOptions {
  priceRange: { min: number; max: number };
  availability: string[];
  vendors: string[];
  locations: string[];
  categories: string[];
}

@Component({
  selector: 'app-product',
  imports: [CommonModule, FormsModule],
  templateUrl: './product.html',
  styleUrl: './product.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Product {
  // Math object for template access
  Math = Math;
  
  // Sample product data
  private productsData: ProductItem[] = [
    {
      id: 1,
      name: 'MacBook Pro 16" M3',
      price: 2499,
      originalPrice: 2699,
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
      description: 'Powerful laptop with M3 chip, 16GB RAM, 512GB SSD',
      category: 'Laptop',
      vendor: 'Apple Store',
      location: 'New York',
      availability: 'in-stock',
      rating: 4.8,
      reviews: 1247,
      features: ['M3 Chip', '16GB RAM', '512GB SSD', 'Retina Display']
    },
    {
      id: 2,
      name: 'iPhone 15 Pro',
      price: 999,
      originalPrice: 1099,
      image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
      description: 'Latest iPhone with A17 Pro chip and titanium design',
      category: 'Mobile',
      vendor: 'Apple Store',
      location: 'California',
      availability: 'in-stock',
      rating: 4.7,
      reviews: 2156,
      features: ['A17 Pro Chip', 'Titanium Design', '48MP Camera', '5G']
    },
    {
      id: 3,
      name: 'Samsung Galaxy S24 Ultra',
      price: 1199,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
      description: 'Premium Android smartphone with S Pen',
      category: 'Mobile',
      vendor: 'Samsung Store',
      location: 'Texas',
      availability: 'limited',
      rating: 4.6,
      reviews: 1893,
      features: ['S Pen', '200MP Camera', 'S Pen', 'AI Features']
    },
    {
      id: 4,
      name: 'Wireless Charger Pro',
      price: 49,
      image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400',
      description: 'Fast wireless charging pad with LED indicator',
      category: 'Mobile Charger',
      vendor: 'TechGear',
      location: 'Florida',
      availability: 'in-stock',
      rating: 4.3,
      reviews: 892,
      features: ['15W Fast Charge', 'LED Indicator', 'Anti-Slip Design']
    },
    {
      id: 5,
      name: 'Sony 65" 4K OLED TV',
      price: 1899,
      originalPrice: 2199,
      image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
      description: 'Premium OLED TV with Dolby Vision and HDR',
      category: 'TV',
      vendor: 'Sony Store',
      location: 'New York',
      availability: 'in-stock',
      rating: 4.9,
      reviews: 567,
      features: ['4K OLED', 'Dolby Vision', 'HDR10', 'Smart TV']
    },
    {
      id: 6,
      name: 'JBL Bluetooth Speaker',
      price: 129,
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
      description: 'Portable Bluetooth speaker with deep bass',
      category: 'Radio',
      vendor: 'JBL Store',
      location: 'California',
      availability: 'in-stock',
      rating: 4.4,
      reviews: 1234,
      features: ['Bluetooth 5.0', '12hr Battery', 'Waterproof', 'Deep Bass']
    },
    {
      id: 7,
      name: 'Dell XPS 13',
      price: 1299,
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
      description: 'Ultrabook with 13.4" InfinityEdge display',
      category: 'Laptop',
      vendor: 'Dell Store',
      location: 'Texas',
      availability: 'in-stock',
      rating: 4.5,
      reviews: 756,
      features: ['13.4" Display', 'Intel i7', '16GB RAM', '512GB SSD']
    },
    {
      id: 8,
      name: 'LG 55" Smart TV',
      price: 899,
      originalPrice: 1099,
      image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
      description: 'Smart TV with webOS and AI ThinQ',
      category: 'TV',
      vendor: 'LG Store',
      location: 'Florida',
      availability: 'out-of-stock',
      rating: 4.2,
      reviews: 445,
      features: ['4K UHD', 'webOS', 'AI ThinQ', 'HDR10']
    }
  ];

  // Signals for state management
  products = signal<ProductItem[]>(this.productsData);
  searchTerm = signal<string>('');
  sortBy = signal<string>('name');
  sortOrder = signal<'asc' | 'desc'>('asc');
  
  // Filter signals
  selectedCategory = signal<string>('all');
  selectedVendor = signal<string>('all');
  selectedLocation = signal<string>('all');
  selectedAvailability = signal<string>('all');
  priceRange = signal<{ min: number; max: number }>({ min: 0, max: 3000 });

  // Computed properties
  filteredProducts = computed(() => {
    let filtered = this.products();
    
    // Search filter
    const search = this.searchTerm().toLowerCase();
    if (search) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search)
      );
    }
    
    // Category filter
    if (this.selectedCategory() !== 'all') {
      filtered = filtered.filter(product => product.category === this.selectedCategory());
    }
    
    // Vendor filter
    if (this.selectedVendor() !== 'all') {
      filtered = filtered.filter(product => product.vendor === this.selectedVendor());
    }
    
    // Location filter
    if (this.selectedLocation() !== 'all') {
      filtered = filtered.filter(product => product.location === this.selectedLocation());
    }
    
    // Availability filter
    if (this.selectedAvailability() !== 'all') {
      filtered = filtered.filter(product => product.availability === this.selectedAvailability());
    }
    
    // Price range filter
    const priceRange = this.priceRange();
    filtered = filtered.filter(product => 
      product.price >= priceRange.min && product.price <= priceRange.max
    );
    
    // Sorting
    const sortBy = this.sortBy();
    const sortOrder = this.sortOrder();
    
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'rating':
          aValue = a.rating;
          bValue = b.rating;
          break;
        case 'reviews':
          aValue = a.reviews;
          bValue = b.reviews;
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    return filtered;
  });

  // Unique values for filter dropdowns
  categories = computed(() => ['all', ...new Set(this.products().map(p => p.category))]);
  vendors = computed(() => ['all', ...new Set(this.products().map(p => p.vendor))]);
  locations = computed(() => ['all', ...new Set(this.products().map(p => p.location))]);
  availabilityOptions = computed(() => ['all', 'in-stock', 'out-of-stock', 'limited']);

  constructor(private router: Router) {}

  // Methods
  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  onSortChange(sortBy: string): void {
    if (this.sortBy() === sortBy) {
      this.sortOrder.update(order => order === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(sortBy);
      this.sortOrder.set('asc');
    }
  }

  onCategoryChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedCategory.set(target.value);
  }

  onVendorChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedVendor.set(target.value);
  }

  onLocationChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedLocation.set(target.value);
  }

  onAvailabilityChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedAvailability.set(target.value);
  }

  onPriceRangeChange(min: number, max: number): void {
    this.priceRange.set({ min, max });
  }

  buyProduct(product: ProductItem): void {
    // Store selected product in sessionStorage for checkout (only in browser)
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.setItem('selectedProduct', JSON.stringify(product));
    }
    this.router.navigate(['/checkout']);
  }

  getAvailabilityClass(availability: string): string {
    switch (availability) {
      case 'in-stock': return 'availability-in-stock';
      case 'out-of-stock': return 'availability-out-of-stock';
      case 'limited': return 'availability-limited';
      default: return '';
    }
  }

  getAvailabilityText(availability: string): string {
    switch (availability) {
      case 'in-stock': return 'In Stock';
      case 'out-of-stock': return 'Out of Stock';
      case 'limited': return 'Limited Stock';
      default: return availability;
    }
  }
}