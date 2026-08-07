# System Architecture

This document describes the software architecture design for **Sathyabama Cafe - Smart Campus Coffee Management and Pre-Booking System**.

---

## 📊 System Architecture Diagram

```mermaid
graph TD
    %% Styling Definitions
    classDef client fill:#d1e8ff,stroke:#3b82f6,stroke-width:2px,color:#1e293b;
    classDef comm fill:#d1fae5,stroke:#10b981,stroke-width:2px,color:#064e3b;
    classDef app fill:#ffedd5,stroke:#f97316,stroke-width:2px,color:#7c2d12;
    classDef data fill:#f3e8ff,stroke:#a855f7,stroke-width:2px,color:#581c87;

    %% Client Layer
    subgraph ClientLayer ["1. CLIENT LAYER (React.js Frontend - port 5173)"]
        A[Navbar & UI Router]
        B[Menu Browser & Voting]
        C[Order Cart & Checkout]
        D[Real-time Order Tracker]
        E[Table Reservation Form]
        F[Contact & Feedback Form]
    end
    class ClientLayer,A,B,C,D,E,F client;

    %% Communication Layer
    subgraph CommLayer ["2. COMMUNICATION LAYER"]
        G[REST API - HTTP/HTTPS]
        H[WebSockets - Socket.io]
    end
    class CommLayer,G,H comm;

    %% Application Layer
    subgraph AppLayer ["3. APPLICATION LAYER (Express.js Backend - port 3001)"]
        I[Express.js Router]
        J[Coffee Controller]
        K[Order Controller]
        L[Reservation Controller]
        M[Feedback Controller]
    end
    class AppLayer,I,J,K,L,M app;

    %% Data Layer
    subgraph DataLayer ["4. DATA LAYER"]
        N[(MongoDB / Mongoose ODM)]
        O[(In-Memory Fallback Store)]
    end
    class DataLayer,N,O data;

    %% Flow Connections
    A & B & C & D & E & F -->|REST Requests| G
    A & D -->|Real-time Events| H
    
    G -->|API Routes| I
    H -->|Socket Events| I
    
    I --> J
    I --> K
    I --> L
    I --> M
    
    J & K & L & M -->|DB Connect Success| N
    J & K & L & M -.->|DB Connect Fail Fallback| O
```

---

## ⚙️ Architectural Layer Breakdown

### 1. Client Layer (Frontend UI)
* **Technology**: React.js 18, Vite, Vanilla CSS.
* **Location**: `/frontend`
* **Features**:
  * **MenuSection.jsx**: Search and filter items, select categories.
  * **OrderCart.jsx**: Live shopping cart.
  * **OrderTracker.jsx**: Updates status dynamically using Socket.io client hooks.
  * **ReservationForm.jsx**: Interactive table reservations layout.
  * **FeedbackForm.jsx**: Contact / feedback panel.
  * **AdminDashboard.jsx**: Live admin management portal.

### 2. Communication Layer
* **REST API**: Standard endpoints for data transmission (`GET`, `POST`, `PUT`, `DELETE`).
* **Socket.io**: Real-time push connections. Emits event streams whenever orders change status or new bookings are placed.

### 3. Application Layer (Backend Logic)
* **Technology**: Node.js, Express.js.
* **Location**: `/backend`
* **Features**:
  * **server.js**: Entry point, cors mapping, routing.
  * **coffeeController.js**: Feeds coffee list, tracks coffee score/votes.
  * **orderController.js**: Creates orders, pushes socket signals to clients.
  * **reservationController.js**: Books table locations.
  * **feedbackController.js**: Collects customer queries.

### 4. Data Layer
* **Primary (MongoDB)**: Saves models in `campus_coffee` database.
* **Fallback (In-Memory)**: Automatically handles CRUD transactions inside temporary JavaScript arrays (`mockStore.js`) if MongoDB connection fails. Perfect for demonstration environments.
