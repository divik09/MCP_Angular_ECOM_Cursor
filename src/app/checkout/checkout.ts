import { Component, signal, computed, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductItem } from '../product/product';

// Payment Methods
export interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  description: string;
}

// Order Summary
export interface OrderSummary {
  product: ProductItem;
  quantity: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Checkout implements OnInit {
  // Form
  checkoutForm: FormGroup;
  
  // Signals
  selectedProduct = signal<ProductItem | null>(null);
  selectedPaymentMethod = signal<string>('cash');
  isProcessing = signal<boolean>(false);
  orderComplete = signal<boolean>(false);
  
  // Payment methods
  paymentMethods: PaymentMethod[] = [
    {
      id: 'cash',
      name: 'Cash on Delivery',
      icon: '💰',
      description: 'Pay in cash when product is delivered'
    },
    {
      id: 'credit',
      name: 'Credit Card',
      icon: '💳',
      description: 'Visa, Mastercard, American Express'
    },
    {
      id: 'debit',
      name: 'Debit Card',
      icon: '💳',
      description: 'Pay directly from your bank account'
    }
  ];

  // Computed properties
  orderSummary = computed(() => {
    const product = this.selectedProduct();
    if (!product) return null;
    
    const quantity = 1;
    const subtotal = product.price * quantity;
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 100 ? 0 : 9.99; // Free shipping over $100
    const total = subtotal + tax + shipping;
    
    return {
      product,
      quantity,
      subtotal,
      tax,
      shipping,
      total
    };
  });

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.checkoutForm = this.fb.group({
      // Personal Information
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[\d\s\-\(\)]+$/)]],
      
      // Address Information
      address: ['', [Validators.required]],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      zipCode: ['', [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)]],
      country: ['United States', [Validators.required]],
      
      // Payment Information
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/)]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      cardName: ['', [Validators.required]],
      
      // Additional Options
      saveInfo: [false],
      newsletter: [false],
      termsAccepted: [false, [Validators.requiredTrue]]
    });
  }

  ngOnInit(): void {
    // Load selected product from sessionStorage (only in browser)
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const productData = sessionStorage.getItem('selectedProduct');
      if (productData) {
        try {
          const product = JSON.parse(productData);
          this.selectedProduct.set(product);
        } catch (error) {
          console.error('Error parsing product data:', error);
          this.router.navigate(['/product']);
        }
      } else {
        this.router.navigate(['/product']);
      }
    }
  }

  // Methods
  onPaymentMethodChange(methodId: string): void {
    this.selectedPaymentMethod.set(methodId);
    
    // Clear card validation when switching to cash payment
    if (methodId === 'cash') {
      this.checkoutForm.get('cardNumber')?.clearValidators();
      this.checkoutForm.get('expiryDate')?.clearValidators();
      this.checkoutForm.get('cvv')?.clearValidators();
      this.checkoutForm.get('cardName')?.clearValidators();
    } else {
      // Re-add card validation for credit/debit cards
      this.checkoutForm.get('cardNumber')?.setValidators([Validators.required, Validators.pattern(/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/)]);
      this.checkoutForm.get('expiryDate')?.setValidators([Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]);
      this.checkoutForm.get('cvv')?.setValidators([Validators.required, Validators.pattern(/^\d{3,4}$/)]);
      this.checkoutForm.get('cardName')?.setValidators([Validators.required]);
    }
    
    this.checkoutForm.get('cardNumber')?.updateValueAndValidity();
    this.checkoutForm.get('expiryDate')?.updateValueAndValidity();
    this.checkoutForm.get('cvv')?.updateValueAndValidity();
    this.checkoutForm.get('cardName')?.updateValueAndValidity();
  }

  formatCardNumber(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    if (formattedValue.length > 19) {
      formattedValue = formattedValue.substring(0, 19);
    }
    input.value = formattedValue;
    this.checkoutForm.get('cardNumber')?.setValue(formattedValue);
  }

  formatExpiryDate(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
    this.checkoutForm.get('expiryDate')?.setValue(value);
  }

  onSubmit(): void {
    // For cash payments, only validate non-card fields
    if (this.selectedPaymentMethod() === 'cash') {
      const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'zipCode', 'country', 'termsAccepted'];
      const isValid = requiredFields.every(field => this.checkoutForm.get(field)?.valid);
      
      if (isValid) {
        this.isProcessing.set(true);
        setTimeout(() => {
          this.processPayment();
        }, 2000);
      } else {
        this.markFormGroupTouched();
      }
    } else {
      // For card payments, validate all fields
      if (this.checkoutForm.valid) {
        this.isProcessing.set(true);
        setTimeout(() => {
          this.processPayment();
        }, 2000);
      } else {
        this.markFormGroupTouched();
      }
    }
  }

  private processPayment(): void {
    // Simulate payment gateway integration
    const paymentData = {
      method: this.selectedPaymentMethod(),
      amount: this.orderSummary()?.total || 0,
      orderId: this.generateOrderId(),
      timestamp: new Date().toISOString()
    };
    
    // In a real application, you would integrate with a payment gateway like:
    // - Stripe
    // - PayPal
    // - Square
    // - Razorpay
    // - etc.
    
    console.log('Processing payment:', paymentData);
    
    // Simulate successful payment
    setTimeout(() => {
      this.isProcessing.set(false);
      this.orderComplete.set(true);
      
      // Clear session storage
      sessionStorage.removeItem('selectedProduct');
      
      // In a real app, you might redirect to a success page or show a confirmation
    }, 1500);
  }

  private generateOrderId(): string {
    return 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.checkoutForm.controls).forEach(key => {
      const control = this.checkoutForm.get(key);
      control?.markAsTouched();
    });
  }

  goBackToProducts(): void {
    this.router.navigate(['/product']);
  }

  getFieldError(fieldName: string): string {
    const field = this.checkoutForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['email']) return 'Please enter a valid email';
      if (field.errors['pattern']) return `Please enter a valid ${fieldName}`;
      if (field.errors['minlength']) return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.checkoutForm.get(fieldName);
    return !!(field?.invalid && field.touched);
  }
}