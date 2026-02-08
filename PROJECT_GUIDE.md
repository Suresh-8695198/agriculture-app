# AgriConnect Project Guide

## Overview
AgriConnect is a multi-portal mobile application designed to bridge the gap between Farmers, Suppliers, and Consumers.

### Portals
1.  **Farmer Portal**:
    *   Buy Inputs: Seeds, Tractors (Rental/Buy), Fertilizers, Manure.
    *   Search: Find nearest suppliers via GPS.
    *   Action: Call suppliers directly. If unavailable, find the next nearest.
    *   Sell Produce: Sell Paddy, Vegetables, Fruits to Consumers.
2.  **Supplier Portal**:
    *   Registration: Full details.
    *   Inventory: List available products (Seeds, Tractors, etc.).
    *   Order Management: View needs from Farmers.
3.  **Consumer Portal**:
    *   Buy Produce: Direct purchase of Vegetables, Fruits, Rice from Farmers.
    *   Search: By location and product.

## Modules Needed

### 1. Authentication & User Management
*   **Role-Based Login**: Separate flows for Farmer, Supplier, Consumer.
*   **OTP Verification**: Secure login via Phone Number.
*   **Profile Management**: Store address, contact details, farm details (for farmers).

### 2. Geolocation & Maps (Core Name: "Map Module")
*   **GPS Tracking**: Get current user location.
*   **Proximity Search**: Calculate distance between Farmer and Supplier.
*   **Navigation**: Show locations on a map (Google Maps/Mapbox).

### 3. Product & Inventory Management
*   **Supplier Catalog**: Managing Seeds, Fertilizers, Machines.
*   **Farmer Marketplace**: Listing harvested crops for sale.
*   **Search & Filter**: Filter by category, price, distance.

### 4. Communication
*   **Click-to-Call**: Integration with the device's dialer.
*   **Notifications**: Order status updates, new requests.

### 5. Order & Transaction System
*   **Cart & Checkout**: Selecting items.
*   **Booking System**: For tractor rentals (Day-based logic).
*   **History**: Past orders and sales.

## Implementation Guide

### Phase 1: Setup & UI Foundation (Current Step)
*   **Splash Screen**: Branding and Loading.
*   **Language Selection**: Localization support (English, Tamil, Hindi).
*   **Navigation**: Setting up the 3-portal structure.

### Phase 2: Authentication
*   Implement `LoginScreen` with Role Selection.
*   Integrate Firebase Auth or Backend API for OTP.

### Phase 3: Core Features by Portal
*   **Supplier**: Build "Add Product" form.
*   **Farmer**: Build "Search Suppliers" list with dummy data first, then real geolocation.
*   **Consumer**: Build "Product Feed".

### Phase 4: Integration
*   Connect to a Backend (Node.js/Python + Database) to persist data.
*   Test "Call Supplier" functionality.

### Phase 5: Polish
*   Refine UI/UX.
*   Optimize Map performance.
