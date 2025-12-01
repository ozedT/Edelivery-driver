# eDelivery - Architecture Backend

## Stack Technologique Recommandée

| Composant | Technologie | Justification |
|-----------|-------------|---------------|
| **Base de données** | PostgreSQL | Robuste, support géospatial (PostGIS), transactions ACID |
| **API** | Node.js + Express | Écosystème riche, performance, TypeScript support |
| **Auth** | Firebase Auth | SMS OTP, gestion des sessions, sécurité intégrée |
| **Push Notifications** | Firebase Cloud Messaging | Multi-plateforme, fiable, gratuit |
| **Stockage fichiers** | Firebase Storage ou S3 | Documents des livreurs, photos |
| **Cache** | Redis | Sessions, géolocalisation temps réel, rate limiting |
| **WebSocket** | Socket.io | Notifications temps réel, tracking livreur |

---

## Structure de la Base de Données PostgreSQL

### Tables Principales

```sql
-- Extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ==========================================
-- UTILISATEURS & AUTHENTIFICATION
-- ==========================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    country_code VARCHAR(5) NOT NULL DEFAULT '+226',
    email VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'driver', -- 'driver', 'admin', 'support'
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'verified', 'active', 'suspended', 'banned'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_status ON users(status);

-- ==========================================
-- PROFIL LIVREUR
-- ==========================================

CREATE TABLE drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    address VARCHAR(255),
    city VARCHAR(100),
    profile_photo_url TEXT,

    -- Pièce d'identité
    id_type VARCHAR(20) NOT NULL, -- 'permis', 'cnib', 'passeport'
    id_number VARCHAR(50) NOT NULL,
    id_expiry_date DATE NOT NULL,
    id_front_url TEXT,
    id_back_url TEXT,

    -- Expérience et compétences
    experience_level VARCHAR(20), -- 'none', 'less_1', '1_3', 'more_3'
    equipment TEXT[], -- ['delivery_bag', 'phone_holder', 'gps', ...]
    fragile_experience VARCHAR(20), -- 'yes', 'sometimes', 'no'
    fragile_handling VARCHAR(20), -- 'careful', 'standard', 'unsure'
    large_items_capable VARCHAR(20), -- 'yes', 'depends', 'no'
    availability TEXT[], -- ['morning', 'afternoon', 'evening', 'night', 'weekend']

    -- Statistiques
    rating DECIMAL(3,2) DEFAULT 5.00,
    total_ratings INTEGER DEFAULT 0,
    total_deliveries INTEGER DEFAULT 0,
    total_earnings DECIMAL(12,2) DEFAULT 0,
    total_distance_km DECIMAL(10,2) DEFAULT 0,

    -- Vérification
    verification_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'under_review', 'approved', 'rejected'
    verification_notes TEXT,
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID REFERENCES users(id),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(user_id)
);

CREATE INDEX idx_drivers_user_id ON drivers(user_id);
CREATE INDEX idx_drivers_verification_status ON drivers(verification_status);
CREATE INDEX idx_drivers_rating ON drivers(rating);

-- ==========================================
-- VÉHICULES
-- ==========================================

CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    vehicle_type VARCHAR(20) NOT NULL, -- 'moto', 'tricycle', 'voiture', 'minibus', 'poids_lourds'
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INTEGER NOT NULL,
    plate_number VARCHAR(20) NOT NULL,
    photo_url TEXT,
    registration_url TEXT,

    is_active BOOLEAN DEFAULT TRUE,
    verified BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vehicles_driver_id ON vehicles(driver_id);
CREATE INDEX idx_vehicles_plate ON vehicles(plate_number);

-- ==========================================
-- DOCUMENTS
-- ==========================================

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL, -- 'id_front', 'id_back', 'vehicle_photo', 'vehicle_registration', 'selfie'
    file_url TEXT NOT NULL,
    file_name VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(100),

    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    rejection_reason TEXT,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by UUID REFERENCES users(id),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_driver_id ON documents(driver_id);
CREATE INDEX idx_documents_status ON documents(status);

-- ==========================================
-- ZONES DE LIVRAISON
-- ==========================================

CREATE TABLE delivery_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    polygon GEOMETRY(POLYGON, 4326), -- Zone géographique
    is_active BOOLEAN DEFAULT TRUE,
    base_fee DECIMAL(10,2) DEFAULT 500, -- Frais de base en FCFA
    per_km_fee DECIMAL(10,2) DEFAULT 100, -- Frais par km

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_zones_polygon ON delivery_zones USING GIST(polygon);

-- ==========================================
-- SHIFTS / CRÉNEAUX
-- ==========================================

CREATE TABLE shifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_id UUID REFERENCES delivery_zones(id),
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_drivers INTEGER DEFAULT 10,
    current_drivers INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shifts_date ON shifts(date);
CREATE INDEX idx_shifts_zone ON shifts(zone_id);

CREATE TABLE driver_shifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    shift_id UUID NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'booked', -- 'booked', 'started', 'completed', 'cancelled', 'no_show'

    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(driver_id, shift_id)
);

CREATE INDEX idx_driver_shifts_driver ON driver_shifts(driver_id);
CREATE INDEX idx_driver_shifts_status ON driver_shifts(status);

-- ==========================================
-- COMMANDES
-- ==========================================

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(20) UNIQUE NOT NULL, -- 'CMD-2024-XXXXX'

    -- Client (peut venir d'une autre app ou être anonyme)
    client_name VARCHAR(100),
    client_phone VARCHAR(20),

    -- Adresses
    pickup_address TEXT NOT NULL,
    pickup_location GEOMETRY(POINT, 4326),
    pickup_instructions TEXT,

    delivery_address TEXT NOT NULL,
    delivery_location GEOMETRY(POINT, 4326),
    delivery_instructions TEXT,

    -- Calculs
    distance_km DECIMAL(6,2),
    estimated_duration_minutes INTEGER,

    -- Tarification
    base_fee DECIMAL(10,2) NOT NULL,
    distance_fee DECIMAL(10,2) DEFAULT 0,
    surge_fee DECIMAL(10,2) DEFAULT 0, -- Heure de pointe
    total_fee DECIMAL(10,2) NOT NULL,
    tip DECIMAL(10,2) DEFAULT 0,

    -- Livreur assigné
    driver_id UUID REFERENCES drivers(id),
    assigned_at TIMESTAMP WITH TIME ZONE,

    -- Statuts
    status VARCHAR(30) DEFAULT 'pending',
    -- 'pending', 'searching', 'assigned', 'accepted', 'pickup_arrived',
    -- 'picked_up', 'delivering', 'delivered', 'cancelled', 'failed'

    -- Timestamps clés
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    accepted_at TIMESTAMP WITH TIME ZONE,
    picked_up_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,

    cancellation_reason TEXT,
    cancelled_by VARCHAR(20), -- 'client', 'driver', 'system', 'admin'

    -- Évaluation
    driver_rating INTEGER CHECK (driver_rating >= 1 AND driver_rating <= 5),
    driver_feedback TEXT,

    zone_id UUID REFERENCES delivery_zones(id)
);

CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_driver ON orders(driver_id);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_orders_pickup_location ON orders USING GIST(pickup_location);
CREATE INDEX idx_orders_number ON orders(order_number);

-- ==========================================
-- HISTORIQUE DE TRACKING
-- ==========================================

CREATE TABLE order_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    driver_id UUID REFERENCES drivers(id),

    location GEOMETRY(POINT, 4326),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),

    status VARCHAR(30),
    event_type VARCHAR(50), -- 'location_update', 'status_change', 'eta_update'
    event_data JSONB,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tracking_order ON order_tracking(order_id);
CREATE INDEX idx_tracking_created ON order_tracking(created_at);

-- ==========================================
-- PAIEMENTS & TRANSACTIONS
-- ==========================================

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    order_id UUID REFERENCES orders(id),

    type VARCHAR(20) NOT NULL, -- 'earning', 'tip', 'bonus', 'penalty', 'withdrawal'
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'XOF', -- Franc CFA

    status VARCHAR(20) DEFAULT 'completed', -- 'pending', 'completed', 'failed', 'cancelled'

    description TEXT,
    metadata JSONB,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_driver ON transactions(driver_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_created ON transactions(created_at);

-- ==========================================
-- WALLET LIVREUR
-- ==========================================

CREATE TABLE driver_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID UNIQUE NOT NULL REFERENCES drivers(id),

    balance DECIMAL(12,2) DEFAULT 0,
    pending_balance DECIMAL(12,2) DEFAULT 0, -- En attente de validation
    total_earned DECIMAL(12,2) DEFAULT 0,
    total_withdrawn DECIMAL(12,2) DEFAULT 0,

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- NOTIFICATIONS
-- ==========================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    type VARCHAR(50), -- 'order', 'payment', 'system', 'promotion'

    data JSONB, -- Données supplémentaires

    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- ==========================================
-- TOKENS FCM (Push Notifications)
-- ==========================================

CREATE TABLE fcm_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    device_type VARCHAR(20), -- 'ios', 'android', 'web'
    device_info JSONB,

    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(user_id, token)
);

CREATE INDEX idx_fcm_user ON fcm_tokens(user_id);

-- ==========================================
-- SESSIONS LIVREUR (Online/Offline)
-- ==========================================

CREATE TABLE driver_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id),

    status VARCHAR(20) DEFAULT 'online', -- 'online', 'offline', 'busy'
    current_location GEOMETRY(POINT, 4326),
    last_location_update TIMESTAMP WITH TIME ZONE,

    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE,

    total_online_seconds INTEGER DEFAULT 0,
    deliveries_during_session INTEGER DEFAULT 0
);

CREATE INDEX idx_sessions_driver ON driver_sessions(driver_id);
CREATE INDEX idx_sessions_status ON driver_sessions(status);
CREATE INDEX idx_sessions_location ON driver_sessions USING GIST(current_location);
```

---

## Structure des APIs REST

### Base URL
```
Production: https://api.edelivery.bf/v1
Staging: https://api-staging.edelivery.bf/v1
```

### Headers Standard
```
Authorization: Bearer <firebase_id_token>
Content-Type: application/json
Accept: application/json
X-App-Version: 1.0.0
X-Device-Type: ios|android
```

---

## Endpoints API

### 1. Authentification

```
POST   /auth/verify-phone          # Envoyer OTP via Firebase
POST   /auth/verify-otp            # Vérifier OTP et créer session
POST   /auth/refresh-token         # Rafraîchir le token
POST   /auth/logout                # Déconnexion
DELETE /auth/account               # Supprimer le compte
```

#### POST /auth/verify-phone
```json
// Request
{
  "phone": "70123456",
  "country_code": "+226"
}

// Response 200
{
  "success": true,
  "message": "Code OTP envoyé",
  "verification_id": "firebase_verification_id"
}
```

#### POST /auth/verify-otp
```json
// Request
{
  "verification_id": "firebase_verification_id",
  "otp": "123456"
}

// Response 200
{
  "success": true,
  "user": {
    "id": "uuid",
    "phone": "+22670123456",
    "status": "active",
    "is_new_user": false
  },
  "driver": {
    "id": "uuid",
    "first_name": "Abdoul",
    "last_name": "Ouedraogo",
    "verification_status": "approved",
    "rating": 4.8
  },
  "tokens": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token",
    "expires_in": 3600
  }
}
```

---

### 2. Inscription Livreur

```
POST   /registration/personal-info     # Étape 1: Infos personnelles
POST   /registration/vehicle-info      # Étape 2: Véhicule & Identité
POST   /registration/experience        # Étape 3: Expérience
POST   /registration/documents         # Étape 4: Upload documents
GET    /registration/status            # Vérifier statut inscription
```

#### POST /registration/personal-info
```json
// Request
{
  "first_name": "Abdoul",
  "last_name": "Ouedraogo",
  "email": "abdoul@email.com",
  "date_of_birth": "1990-05-15",
  "address": "Ouaga 2000",
  "city": "Ouagadougou"
}

// Response 200
{
  "success": true,
  "driver_id": "uuid",
  "next_step": "vehicle-info"
}
```

#### POST /registration/vehicle-info
```json
// Request
{
  "driver_id": "uuid",
  "id_type": "permis",
  "id_number": "B12345678",
  "id_expiry_date": "2028-12-31",
  "vehicle_type": "moto",
  "vehicle_brand": "Yamaha",
  "vehicle_model": "FZ-S",
  "vehicle_year": 2020,
  "vehicle_plate": "11 A 1234 BF"
}

// Response 200
{
  "success": true,
  "vehicle_id": "uuid",
  "next_step": "experience"
}
```

#### POST /registration/experience
```json
// Request
{
  "driver_id": "uuid",
  "experience_level": "1_3",
  "equipment": ["delivery_bag", "phone_holder", "gps"],
  "fragile_experience": "yes",
  "fragile_handling": "careful",
  "large_items_capable": "yes",
  "availability": ["morning", "afternoon", "evening", "weekend"]
}

// Response 200
{
  "success": true,
  "next_step": "documents"
}
```

#### POST /registration/documents
```json
// Request (multipart/form-data)
{
  "driver_id": "uuid",
  "id_front": File,
  "id_back": File,
  "vehicle_photo": File,
  "vehicle_registration": File,
  "selfie": File
}

// Response 200
{
  "success": true,
  "message": "Documents téléversés avec succès",
  "verification_status": "under_review",
  "estimated_review_time": "24-48 heures"
}
```

---

### 3. Profil Livreur

```
GET    /driver/profile                 # Récupérer profil complet
PUT    /driver/profile                 # Mettre à jour profil
GET    /driver/stats                   # Statistiques du livreur
GET    /driver/stats/daily             # Stats journalières
GET    /driver/stats/weekly            # Stats hebdomadaires
GET    /driver/stats/monthly           # Stats mensuelles
PUT    /driver/profile-photo           # Mettre à jour photo
GET    /driver/documents               # Liste des documents
PUT    /driver/documents/:id           # Remplacer un document
```

#### GET /driver/profile
```json
// Response 200
{
  "id": "uuid",
  "user_id": "uuid",
  "first_name": "Abdoul",
  "last_name": "Ouedraogo",
  "phone": "+22670123456",
  "email": "abdoul@email.com",
  "profile_photo_url": "https://...",
  "date_of_birth": "1990-05-15",
  "address": "Ouaga 2000",
  "city": "Ouagadougou",
  "id_type": "permis",
  "id_number": "B12345678",
  "verification_status": "approved",
  "rating": 4.8,
  "total_ratings": 156,
  "total_deliveries": 450,
  "member_since": "2024-01-15",
  "vehicle": {
    "id": "uuid",
    "type": "moto",
    "brand": "Yamaha",
    "model": "FZ-S",
    "year": 2020,
    "plate_number": "11 A 1234 BF",
    "verified": true
  },
  "wallet": {
    "balance": 45000,
    "pending": 5000,
    "currency": "FCFA"
  }
}
```

#### GET /driver/stats
```json
// Response 200
{
  "today": {
    "deliveries": 5,
    "earnings": 12500,
    "tips": 1500,
    "distance_km": 25.5,
    "online_hours": 6.5
  },
  "week": {
    "deliveries": 32,
    "earnings": 85000,
    "tips": 8500,
    "distance_km": 180,
    "online_hours": 45
  },
  "month": {
    "deliveries": 156,
    "earnings": 390000,
    "tips": 35000,
    "distance_km": 890,
    "online_hours": 180
  },
  "all_time": {
    "deliveries": 450,
    "earnings": 1125000,
    "rating": 4.8,
    "total_ratings": 420
  }
}
```

---

### 4. Gestion des Shifts

```
GET    /shifts/available               # Shifts disponibles
GET    /shifts/my-shifts               # Mes shifts réservés
POST   /shifts/:id/book                # Réserver un shift
DELETE /shifts/:id/cancel              # Annuler réservation
POST   /shifts/:id/start               # Démarrer le shift
POST   /shifts/:id/end                 # Terminer le shift
```

#### GET /shifts/available
```json
// Query params: ?date=2024-12-02&zone_id=uuid

// Response 200
{
  "shifts": [
    {
      "id": "uuid",
      "date": "2024-12-02",
      "day_name": "Lundi",
      "start_time": "08:00",
      "end_time": "12:00",
      "zone": {
        "id": "uuid",
        "name": "Ouaga 2000"
      },
      "available_spots": 5,
      "total_spots": 10,
      "estimated_earnings": "15000-25000 FCFA"
    }
  ]
}
```

#### POST /shifts/:id/book
```json
// Response 200
{
  "success": true,
  "booking": {
    "id": "uuid",
    "shift_id": "uuid",
    "status": "booked",
    "date": "2024-12-02",
    "start_time": "08:00",
    "end_time": "12:00",
    "zone": "Ouaga 2000"
  }
}
```

---

### 5. Gestion des Sessions (Online/Offline)

```
POST   /session/start                  # Commencer session (Go Online)
POST   /session/end                    # Terminer session (Go Offline)
GET    /session/current                # Session actuelle
PUT    /session/location               # Mettre à jour position
```

#### POST /session/start
```json
// Request
{
  "location": {
    "latitude": 12.3714,
    "longitude": -1.5197
  }
}

// Response 200
{
  "success": true,
  "session": {
    "id": "uuid",
    "status": "online",
    "started_at": "2024-12-01T08:00:00Z"
  },
  "searching": true,
  "search_radius_km": 5
}
```

#### PUT /session/location
```json
// Request
{
  "latitude": 12.3720,
  "longitude": -1.5200,
  "accuracy": 10,
  "speed": 25,
  "heading": 180
}

// Response 200
{
  "success": true,
  "nearby_orders": 2  // Nombre de commandes à proximité
}
```

---

### 6. Gestion des Commandes

```
GET    /orders/available               # Commandes disponibles à proximité
GET    /orders/current                 # Commande en cours
GET    /orders/history                 # Historique des commandes
GET    /orders/:id                     # Détails d'une commande
POST   /orders/:id/accept              # Accepter une commande
POST   /orders/:id/reject              # Refuser une commande
POST   /orders/:id/arrive-pickup       # Arrivé au point de collecte
POST   /orders/:id/pickup              # Colis récupéré
POST   /orders/:id/arrive-delivery     # Arrivé au point de livraison
POST   /orders/:id/deliver             # Livraison effectuée
POST   /orders/:id/cancel              # Annuler (avec raison)
POST   /orders/:id/report              # Signaler un problème
```

#### GET /orders/available
```json
// Response 200
{
  "orders": [
    {
      "id": "uuid",
      "order_number": "CMD-2024-00156",
      "pickup": {
        "address": "Restaurant Le Délice, Ouaga 2000",
        "distance_km": 0.8,
        "eta_minutes": 3
      },
      "delivery": {
        "address": "Résidence Palm, Zone du Bois",
        "distance_km": 3.2,
        "eta_minutes": 12
      },
      "total_distance_km": 4.0,
      "estimated_duration_minutes": 15,
      "earnings": {
        "base_fee": 1500,
        "distance_fee": 400,
        "total": 1900
      },
      "expires_in_seconds": 30  // Temps pour accepter
    }
  ]
}
```

#### POST /orders/:id/accept
```json
// Response 200
{
  "success": true,
  "order": {
    "id": "uuid",
    "order_number": "CMD-2024-00156",
    "status": "accepted",
    "client": {
      "name": "Aminata K.",
      "phone": "+22670987654"
    },
    "pickup": {
      "address": "Restaurant Le Délice, Ouaga 2000",
      "location": { "lat": 12.3750, "lng": -1.5100 },
      "instructions": "Demander le colis au comptoir",
      "contact_phone": "+22676543210"
    },
    "delivery": {
      "address": "Résidence Palm, Zone du Bois",
      "location": { "lat": 12.3890, "lng": -1.4950 },
      "instructions": "Appartement 12, 2ème étage"
    },
    "items_description": "Repas chaud - Manipuler avec précaution",
    "earnings": 1900
  }
}
```

#### POST /orders/:id/deliver
```json
// Request
{
  "delivery_photo_url": "https://...",  // Photo preuve de livraison (optionnel)
  "signature": "base64_signature",       // Signature client (optionnel)
  "notes": "Livré à la réception"
}

// Response 200
{
  "success": true,
  "order": {
    "id": "uuid",
    "status": "delivered",
    "delivered_at": "2024-12-01T14:45:00Z"
  },
  "earnings": {
    "base_fee": 1500,
    "distance_fee": 400,
    "tip": 500,
    "total": 2400
  },
  "wallet_balance": 47400
}
```

#### GET /orders/history
```json
// Query params: ?page=1&limit=20&status=completed&from=2024-11-01&to=2024-12-01

// Response 200
{
  "orders": [
    {
      "id": "uuid",
      "order_number": "CMD-2024-00156",
      "date": "2024-12-01",
      "time": "14:30",
      "pickup_address": "Restaurant Le Délice, Ouaga 2000",
      "delivery_address": "Résidence Palm, Zone du Bois",
      "client_name": "Aminata K.",
      "amount": 1900,
      "tip": 500,
      "distance_km": 3.2,
      "duration_minutes": 15,
      "status": "completed",
      "rating": 5
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "total_pages": 8
  },
  "summary": {
    "total_earnings": 425000,
    "total_tips": 35000,
    "total_deliveries": 156
  }
}
```

---

### 7. Wallet & Transactions

```
GET    /wallet                         # Solde du wallet
GET    /wallet/transactions            # Historique transactions
POST   /wallet/withdraw                # Demande de retrait
GET    /wallet/withdraw/:id            # Statut d'un retrait
```

#### GET /wallet
```json
// Response 200
{
  "balance": 45000,
  "pending": 5000,
  "currency": "FCFA",
  "total_earned": 1125000,
  "total_withdrawn": 1080000,
  "withdrawal_methods": [
    {
      "type": "mobile_money",
      "provider": "Orange Money",
      "account": "**** 3456",
      "is_default": true
    }
  ]
}
```

#### POST /wallet/withdraw
```json
// Request
{
  "amount": 40000,
  "method": "mobile_money",
  "provider": "orange_money",
  "account_number": "70123456"
}

// Response 200
{
  "success": true,
  "withdrawal": {
    "id": "uuid",
    "amount": 40000,
    "fee": 500,
    "net_amount": 39500,
    "status": "pending",
    "estimated_arrival": "2024-12-01T16:00:00Z"
  },
  "new_balance": 5000
}
```

---

### 8. Notifications

```
GET    /notifications                  # Liste des notifications
PUT    /notifications/:id/read         # Marquer comme lue
PUT    /notifications/read-all         # Tout marquer comme lu
DELETE /notifications/:id              # Supprimer
POST   /notifications/fcm-token        # Enregistrer token FCM
DELETE /notifications/fcm-token        # Supprimer token FCM
```

#### GET /notifications
```json
// Response 200
{
  "notifications": [
    {
      "id": "uuid",
      "title": "Nouvelle commande disponible",
      "body": "Une commande est disponible à 0.5km de vous",
      "type": "order",
      "data": {
        "order_id": "uuid"
      },
      "is_read": false,
      "created_at": "2024-12-01T14:30:00Z"
    }
  ],
  "unread_count": 5
}
```

---

### 9. Support & Signalements

```
GET    /support/faq                    # Questions fréquentes
POST   /support/ticket                 # Créer un ticket
GET    /support/tickets                # Mes tickets
GET    /support/tickets/:id            # Détails ticket
POST   /support/tickets/:id/message    # Ajouter message au ticket
```

---

## WebSocket Events (Socket.io)

### Connexion
```javascript
// Client
const socket = io('wss://api.edelivery.bf', {
  auth: { token: 'firebase_id_token' }
});
```

### Events émis par le serveur
```javascript
// Nouvelle commande disponible
socket.on('order:new', (order) => {
  // Afficher la commande
});

// Commande expirée (temps écoulé)
socket.on('order:expired', (orderId) => {
  // Retirer de la liste
});

// Commande annulée par client
socket.on('order:cancelled', (orderId, reason) => {
  // Notification
});

// Mise à jour de statut
socket.on('order:status_update', (orderId, status) => {
  // Mettre à jour UI
});

// Notification push
socket.on('notification', (notification) => {
  // Afficher notification
});

// Demande de position
socket.on('location:request', () => {
  // Envoyer position actuelle
});
```

### Events émis par le client
```javascript
// Mise à jour position
socket.emit('location:update', {
  latitude: 12.3714,
  longitude: -1.5197,
  accuracy: 10,
  speed: 25
});

// Accepter commande
socket.emit('order:accept', orderId);

// Refuser commande
socket.emit('order:reject', orderId, reason);

// Changer statut
socket.emit('order:status', orderId, newStatus);

// Aller en ligne
socket.emit('session:online');

// Aller hors ligne
socket.emit('session:offline');
```

---

## Structure des Dossiers Backend (Node.js + Express)

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts          # Configuration PostgreSQL
│   │   ├── firebase.ts          # Configuration Firebase Admin
│   │   ├── redis.ts             # Configuration Redis
│   │   └── index.ts             # Export des configs
│   │
│   ├── middleware/
│   │   ├── auth.ts              # Vérification JWT/Firebase
│   │   ├── validation.ts        # Validation des requêtes
│   │   ├── rateLimiter.ts       # Rate limiting
│   │   ├── errorHandler.ts      # Gestion globale des erreurs
│   │   └── logger.ts            # Logging des requêtes
│   │
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── registration.routes.ts
│   │   ├── driver.routes.ts
│   │   ├── shifts.routes.ts
│   │   ├── session.routes.ts
│   │   ├── orders.routes.ts
│   │   ├── wallet.routes.ts
│   │   ├── notifications.routes.ts
│   │   └── support.routes.ts
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── registration.controller.ts
│   │   ├── driver.controller.ts
│   │   ├── shifts.controller.ts
│   │   ├── session.controller.ts
│   │   ├── orders.controller.ts
│   │   ├── wallet.controller.ts
│   │   ├── notifications.controller.ts
│   │   └── support.controller.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── driver.service.ts
│   │   ├── order.service.ts
│   │   ├── matching.service.ts  # Algorithme d'assignation commandes
│   │   ├── pricing.service.ts   # Calcul des tarifs
│   │   ├── notification.service.ts
│   │   ├── upload.service.ts    # Upload fichiers
│   │   └── sms.service.ts       # Envoi SMS
│   │
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── driver.model.ts
│   │   ├── vehicle.model.ts
│   │   ├── document.model.ts
│   │   ├── shift.model.ts
│   │   ├── order.model.ts
│   │   ├── transaction.model.ts
│   │   └── notification.model.ts
│   │
│   ├── repositories/
│   │   ├── user.repository.ts
│   │   ├── driver.repository.ts
│   │   ├── order.repository.ts
│   │   └── ...
│   │
│   ├── socket/
│   │   ├── index.ts             # Configuration Socket.io
│   │   ├── handlers/
│   │   │   ├── location.handler.ts
│   │   │   ├── order.handler.ts
│   │   │   └── session.handler.ts
│   │   └── middleware/
│   │       └── auth.socket.ts
│   │
│   ├── jobs/
│   │   ├── orderExpiry.job.ts   # Expiration des commandes
│   │   ├── sessionCleanup.job.ts
│   │   └── statsAggregation.job.ts
│   │
│   ├── utils/
│   │   ├── geo.ts               # Calculs géographiques
│   │   ├── validators.ts
│   │   ├── helpers.ts
│   │   └── constants.ts
│   │
│   ├── types/
│   │   ├── express.d.ts
│   │   ├── models.ts
│   │   └── api.ts
│   │
│   ├── app.ts                   # Configuration Express
│   └── server.ts                # Point d'entrée
│
├── prisma/
│   ├── schema.prisma            # Schéma Prisma (alternative à SQL brut)
│   └── migrations/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── .env
├── docker-compose.yml
├── Dockerfile
├── package.json
└── tsconfig.json
```

---

## Variables d'Environnement

```env
# Server
NODE_ENV=production
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/edelivery
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL=redis://localhost:6379

# Firebase
FIREBASE_PROJECT_ID=edelivery-bf
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@edelivery-bf.iam.gserviceaccount.com
FIREBASE_STORAGE_BUCKET=edelivery-bf.appspot.com

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d

# SMS Provider (Orange SMS API, Twilio, etc.)
SMS_PROVIDER=orange
SMS_API_KEY=xxx
SMS_SENDER_ID=eDelivery

# Storage (Firebase Storage ou AWS S3)
STORAGE_PROVIDER=firebase
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
AWS_S3_BUCKET=edelivery-documents

# Pricing
BASE_DELIVERY_FEE=500
PER_KM_FEE=100
SURGE_MULTIPLIER_PEAK=1.5
SURGE_MULTIPLIER_NIGHT=1.3

# Matching
ORDER_SEARCH_RADIUS_KM=5
ORDER_ACCEPT_TIMEOUT_SECONDS=30
MAX_CONCURRENT_ORDERS=1
```

---

## Recommandations

### Sécurité
1. **Authentification**: Toujours valider le token Firebase côté serveur
2. **Rate Limiting**: Limiter les requêtes par IP et par utilisateur
3. **Validation**: Valider toutes les entrées avec Joi ou Zod
4. **HTTPS**: Toujours utiliser HTTPS en production
5. **SQL Injection**: Utiliser des requêtes paramétrées ou un ORM (Prisma)

### Performance
1. **Redis Cache**: Mettre en cache les positions des livreurs
2. **Indexation**: Créer des index sur les colonnes fréquemment requêtées
3. **Pagination**: Toujours paginer les listes
4. **Compression**: Activer gzip pour les réponses API
5. **Connection Pooling**: Utiliser un pool de connexions PostgreSQL

### Scalabilité
1. **Microservices**: Séparer en services si la charge augmente
2. **Load Balancing**: Utiliser PM2 ou Kubernetes
3. **Queue**: Bull/Redis pour les tâches asynchrones (notifications, emails)
4. **CDN**: Servir les assets statiques via CDN

### Monitoring
1. **Logging**: Winston ou Pino pour les logs structurés
2. **APM**: New Relic ou Datadog pour le monitoring
3. **Health Checks**: Endpoints `/health` et `/ready`
4. **Alertes**: Configurer des alertes sur les erreurs critiques

---

## Prochaines Étapes

1. [ ] Initialiser le projet Node.js avec TypeScript
2. [ ] Configurer PostgreSQL et Redis
3. [ ] Implémenter l'authentification Firebase
4. [ ] Créer les migrations de base de données
5. [ ] Développer les endpoints d'inscription
6. [ ] Implémenter le système de shifts
7. [ ] Développer la gestion des commandes
8. [ ] Intégrer Socket.io pour le temps réel
9. [ ] Implémenter le système de paiement/wallet
10. [ ] Tests et documentation API (Swagger)
