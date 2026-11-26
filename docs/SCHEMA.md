# ParkEasy — Database Schema & ER Diagram

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ LOT : manages
    USER ||--o{ RESERVATION : books
    LOT ||--o{ SLOT : contains
    LOT ||--o{ RESERVATION : hosts
    SLOT ||--o{ RESERVATION : reserved_in

    USER {
        ObjectId _id PK
        String name
        String email UK
        String password
        String role "driver | manager | admin"
        String refreshToken
        Date createdAt
        Date updatedAt
    }

    LOT {
        ObjectId _id PK
        String name
        String address
        Number hourlyRate
        ObjectId manager FK "ref: User"
        Date createdAt
        Date updatedAt
    }

    SLOT {
        ObjectId _id PK
        String slotNumber
        ObjectId lot FK "ref: Lot (indexed)"
        Date createdAt
        Date updatedAt
    }

    RESERVATION {
        ObjectId _id PK
        ObjectId user FK "ref: User"
        ObjectId slot FK "ref: Slot (indexed)"
        ObjectId lot FK "ref: Lot (indexed)"
        String vehicleNumber
        Date startTime
        Date endTime
        String status "active | completed | cancelled"
        Number fee
        Date createdAt
        Date updatedAt
    }
```

## Indexes
- `users`: unique index on `email`
- `lots`: index on `manager`
- `slots`: index on `lot`, compound unique index on `{ lot: 1, slotNumber: 1 }`
- `reservations`: index on `slot`, compound index on `{ lot: 1, status: 1 }`
