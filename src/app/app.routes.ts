import { Routes } from '@angular/router';
import { Home } from './home/home';
import { McpInfo } from './mcp-info/mcp-info';
import { Product } from './product/product';
import { Checkout } from './checkout/checkout';

export const routes: Routes = [
  { path: '', component: Home, title: 'Home' },
  { path: 'mcp-info', component: McpInfo, title: 'MCP Information' },
  { path: 'product', component: Product, title: 'Products' },
  { path: 'checkout', component: Checkout, title: 'Checkout' },
  { path: '**', redirectTo: '' }
];
