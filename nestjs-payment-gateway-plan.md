# NestJS Stablecoin Payment Gateway - Complete Implementation Plan

## 📋 Project Overview

A complete NestJS-based payment gateway SDK for USDT and USDC on Ethereum and Binance Smart Chain (BSC).

### Supported Networks & Tokens

- **Ethereum Mainnet (Chain ID: 1)**
  - USDT: `0xdAC17F958D2ee523a2206206994597C13D831ec7`
  - USDC: `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`

- **BSC Mainnet (Chain ID: 56)**
  - USDT: `0x55d398326f99059fF775485246999027B3197955`
  - USDC: `0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d`

- **Test Networks**
  - Sepolia (Ethereum Testnet)
  - BSC Testnet

---

## 🏗️ Project Structure

```
payment-gateway/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/
│   │   ├── decorators/
│   │   │   ├── api-key.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── guards/
│   │   │   ├── api-key.guard.ts
│   │   │   ├── rate-limit.guard.ts
│   │   │   └── auth.guard.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── interceptors/
│   │   │   └── logging.interceptor.ts
│   │   └── interfaces/
│   │       ├── payment.interface.ts
│   │       ├── transaction.interface.ts
│   │       └── wallet.interface.ts
│   ├── config/
│   │   ├── database.config.ts
│   │   ├── blockchain.config.ts
│   │   └── app.config.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── login.dto.ts
│   │   │   │   └── api-key.dto.ts
│   │   │   └── entities/
│   │   │       └── api-key.entity.ts
│   │   ├── wallet/
│   │   │   ├── wallet.module.ts
│   │   │   ├── wallet.controller.ts
│   │   │   ├── wallet.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-wallet.dto.ts
│   │   │   │   ├── import-wallet.dto.ts
│   │   │   │   └── get-balance.dto.ts
│   │   │   └── entities/
│   │   │       └── wallet.entity.ts
│   │   ├── payment/
│   │   │   ├── payment.module.ts
│   │   │   ├── payment.controller.ts
│   │   │   ├── payment.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-payment.dto.ts
│   │   │   │   ├── verify-payment.dto.ts
│   │   │   │   └── list-payments.dto.ts
│   │   │   └── entities/
│   │   │       └── payment.entity.ts
│   │   ├── transaction/
│   │   │   ├── transaction.module.ts
│   │   │   ├── transaction.controller.ts
│   │   │   ├── transaction.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── send-stablecoin.dto.ts
│   │   │   │   ├── estimate-gas.dto.ts
│   │   │   │   └── get-transaction.dto.ts
│   │   │   └── entities/
│   │   │       └── transaction.entity.ts
│   │   ├── webhook/
│   │   │   ├── webhook.module.ts
│   │   │   ├── webhook.controller.ts
│   │   │   ├── webhook.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── register-webhook.dto.ts
│   │   │   │   └── webhook-event.dto.ts
│   │   │   └── entities/
│   │   │       └── webhook.entity.ts
│   │   ├── blockchain/
│   │   │   ├── blockchain.module.ts
│   │   │   ├── blockchain.service.ts
│   │   │   ├── providers/
│   │   │   │   ├── ethereum.provider.ts
│   │   │   │   └── bsc.provider.ts
│   │   │   ├── listeners/
│   │   │   │   ├── block.listener.ts
│   │   │   │   └── transaction.listener.ts
│   │   │   └── contracts/
│   │   │       ├── erc20.abi.ts
│   │   │       └── contract.service.ts
│   │   └── queue/
│   │       ├── queue.module.ts
│   │       ├── processors/
│   │       │   ├── transaction.processor.ts
│   │       │   ├── webhook.processor.ts
│   │       │   └── confirmation.processor.ts
│   │       └── producers/
│   │           ├── transaction.producer.ts
│   │           └── webhook.producer.ts
│   └── database/
│       ├── migrations/
│       └── seeds/
├── prisma/
│   └── schema.prisma
├── test/
│   ├── unit/
│   └── e2e/
├── .env.example
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 📊 Database Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Users & Authentication
model User {
  id            String   @id @default(uuid())
  email         String   @unique
  passwordHash  String
  role          Role     @default(MERCHANT)
  apiKeys       ApiKey[]
  wallets       Wallet[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@map("users")
}

model ApiKey {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  key         String   @unique
  name        String
  isActive    Boolean  @default(true)
  lastUsedAt  DateTime?
  expiresAt   DateTime?
  createdAt   DateTime @default(now())
  
  @@map("api_keys")
}

// Wallets
model Wallet {
  id                    String        @id @default(uuid())
  userId                String
  user                  User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  address               String        @unique
  encryptedPrivateKey   String
  network               Network
  type                  WalletType    @default(HOT)
  label                 String?
  isActive              Boolean       @default(true)
  createdAt             DateTime      @default(now())
  updatedAt             DateTime      @updatedAt
  
  transactionsFrom      Transaction[] @relation("FromWallet")
  transactionsTo        Transaction[] @relation("ToWallet")
  payments              Payment[]
  
  @@map("wallets")
}

// Payments
model Payment {
  id              String        @id @default(uuid())
  merchantId      String
  orderId         String?
  amount          Decimal       @db.Decimal(20, 8)
  currency        Currency
  network         Network
  status          PaymentStatus @default(PENDING)
  
  walletId        String
  wallet          Wallet        @relation(fields: [walletId], references: [id])
  depositAddress  String
  
  transactionHash String?
  confirmations   Int           @default(0)
  
  webhookUrl      String?
  metadata        Json?
  
  expiresAt       DateTime
  paidAt          DateTime?
  confirmedAt     DateTime?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  
  webhooks        Webhook[]
  
  @@index([merchantId, status])
  @@index([depositAddress])
  @@map("payments")
}

// Transactions
model Transaction {
  id              String            @id @default(uuid())
  txHash          String            @unique
  
  fromWalletId    String?
  fromWallet      Wallet?           @relation("FromWallet", fields: [fromWalletId], references: [id])
  fromAddress     String
  
  toWalletId      String?
  toWallet        Wallet?           @relation("ToWallet", fields: [toWalletId], references: [id])
  toAddress       String
  
  amount          Decimal           @db.Decimal(20, 8)
  currency        Currency
  network         Network
  
  status          TransactionStatus @default(PENDING)
  blockNumber     BigInt?
  confirmations   Int               @default(0)
  
  gasUsed         BigInt?
  gasPrice        BigInt?
  gasFee          Decimal?          @db.Decimal(20, 8)
  
  type            TransactionType   @default(PAYMENT)
  metadata        Json?
  
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
  completedAt     DateTime?
  
  @@index([txHash])
  @@index([fromAddress])
  @@index([toAddress])
  @@index([status])
  @@map("transactions")
}

// Webhooks
model Webhook {
  id            String        @id @default(uuid())
  paymentId     String?
  payment       Payment?      @relation(fields: [paymentId], references: [id])
  
  url           String
  event         WebhookEvent
  payload       Json
  
  status        WebhookStatus @default(PENDING)
  attempts      Int           @default(0)
  maxAttempts   Int           @default(5)
  
  lastAttemptAt DateTime?
  nextRetryAt   DateTime?
  deliveredAt   DateTime?
  
  responseCode  Int?
  responseBody  String?
  
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  
  @@index([status, nextRetryAt])
  @@map("webhooks")
}

// Enums
enum Role {
  ADMIN
  MERCHANT
}

enum Network {
  ETH
  BSC
  SEPOLIA
  BSC_TESTNET
}

enum Currency {
  USDT
  USDC
}

enum WalletType {
  HOT
  COLD
  DEPOSIT
}

enum PaymentStatus {
  PENDING
  DETECTED
  CONFIRMING
  CONFIRMED
  EXPIRED
  FAILED
}

enum TransactionStatus {
  PENDING
  BROADCASTING
  CONFIRMED
  FAILED
}

enum TransactionType {
  PAYMENT
  PAYOUT
  INTERNAL
}

enum WebhookEvent {
  PAYMENT_CREATED
  PAYMENT_DETECTED
  PAYMENT_CONFIRMING
  PAYMENT_CONFIRMED
  PAYMENT_EXPIRED
  PAYMENT_FAILED
  PAYOUT_INITIATED
  PAYOUT_COMPLETED
  PAYOUT_FAILED
}

enum WebhookStatus {
  PENDING
  DELIVERING
  DELIVERED
  FAILED
}
```

---

## 🔌 API Endpoints

### 1. Authentication Module

#### `POST /auth/register`
Register a new merchant account

**Request Body:**
```json
{
  "email": "merchant@example.com",
  "password": "SecurePassword123!",
  "name": "My Store"
}
```

**Response:**
```json
{
  "id": "uuid",
  "email": "merchant@example.com",
  "role": "MERCHANT",
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

#### `POST /auth/login`
Login and get JWT token

**Request Body:**
```json
{
  "email": "merchant@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

---

#### `POST /auth/api-keys`
Generate a new API key

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Request Body:**
```json
{
  "name": "Production API Key",
  "expiresIn": 365 // days, optional
}
```

**Response:**
```json
{
  "id": "uuid",
  "key": "pk_live_abcdef123456...",
  "name": "Production API Key",
  "isActive": true,
  "expiresAt": "2025-01-20T10:00:00Z",
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

#### `GET /auth/api-keys`
List all API keys

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Production API Key",
      "key": "pk_live_****3456",
      "isActive": true,
      "lastUsedAt": "2024-01-20T09:30:00Z",
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ],
  "total": 1
}
```

---

#### `DELETE /auth/api-keys/:id`
Revoke an API key

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response:**
```json
{
  "message": "API key revoked successfully"
}
```

---

### 2. Wallet Module

#### `POST /wallets`
Create a new wallet

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Request Body:**
```json
{
  "network": "ETH",
  "type": "HOT",
  "label": "Main Hot Wallet"
}
```

**Response:**
```json
{
  "id": "uuid",
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "network": "ETH",
  "type": "HOT",
  "label": "Main Hot Wallet",
  "isActive": true,
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

#### `POST /wallets/import`
Import existing wallet

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Request Body:**
```json
{
  "privateKey": "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
  "network": "ETH",
  "type": "COLD",
  "label": "Cold Storage Wallet"
}
```

**Response:**
```json
{
  "id": "uuid",
  "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "network": "ETH",
  "type": "COLD",
  "label": "Cold Storage Wallet",
  "isActive": true,
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

#### `GET /wallets`
List all wallets

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Query Parameters:**
- `network` (optional): ETH, BSC
- `type` (optional): HOT, COLD, DEPOSIT
- `page` (optional): default 1
- `limit` (optional): default 20

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      "network": "ETH",
      "type": "HOT",
      "label": "Main Hot Wallet",
      "isActive": true,
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

---

#### `GET /wallets/:address/balance`
Get wallet balance

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Query Parameters:**
- `network`: ETH, BSC
- `currency` (optional): USDT, USDC (if not provided, returns all)

**Response:**
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "network": "ETH",
  "balances": [
    {
      "currency": "USDT",
      "balance": "1000.50",
      "decimals": 6,
      "contractAddress": "0xdAC17F958D2ee523a2206206994597C13D831ec7"
    },
    {
      "currency": "USDC",
      "balance": "500.25",
      "decimals": 6,
      "contractAddress": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
    },
    {
      "currency": "ETH",
      "balance": "0.5",
      "decimals": 18
    }
  ],
  "lastUpdated": "2024-01-20T10:00:00Z"
}
```

---

#### `DELETE /wallets/:id`
Deactivate a wallet (soft delete)

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Response:**
```json
{
  "message": "Wallet deactivated successfully"
}
```

---

### 3. Payment Module

#### `POST /payments`
Create a new payment request

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Request Body:**
```json
{
  "amount": "100.50",
  "currency": "USDC",
  "network": "ETH",
  "orderId": "ORDER-123",
  "webhookUrl": "https://mystore.com/webhooks/payment",
  "expiresIn": 900,
  "metadata": {
    "customerId": "CUST-456",
    "productId": "PROD-789"
  }
}
```

**Response:**
```json
{
  "id": "uuid",
  "amount": "100.50",
  "currency": "USDC",
  "network": "ETH",
  "status": "PENDING",
  "depositAddress": "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...",
  "orderId": "ORDER-123",
  "expiresAt": "2024-01-20T10:15:00Z",
  "createdAt": "2024-01-20T10:00:00Z",
  "paymentUrl": "https://pay.gateway.com/p/uuid"
}
```

---

#### `GET /payments/:id`
Get payment details

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Response:**
```json
{
  "id": "uuid",
  "amount": "100.50",
  "currency": "USDC",
  "network": "ETH",
  "status": "CONFIRMED",
  "depositAddress": "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  "orderId": "ORDER-123",
  "transactionHash": "0xabc123...",
  "confirmations": 12,
  "paidAt": "2024-01-20T10:05:00Z",
  "confirmedAt": "2024-01-20T10:10:00Z",
  "expiresAt": "2024-01-20T10:15:00Z",
  "createdAt": "2024-01-20T10:00:00Z",
  "metadata": {
    "customerId": "CUST-456",
    "productId": "PROD-789"
  }
}
```

---

#### `GET /payments`
List payments

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Query Parameters:**
- `status` (optional): PENDING, DETECTED, CONFIRMING, CONFIRMED, EXPIRED, FAILED
- `currency` (optional): USDT, USDC
- `network` (optional): ETH, BSC
- `orderId` (optional)
- `page` (optional): default 1
- `limit` (optional): default 20
- `startDate` (optional): ISO 8601 format
- `endDate` (optional): ISO 8601 format

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "amount": "100.50",
      "currency": "USDC",
      "network": "ETH",
      "status": "CONFIRMED",
      "orderId": "ORDER-123",
      "transactionHash": "0xabc123...",
      "confirmedAt": "2024-01-20T10:10:00Z",
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  },
  "summary": {
    "totalAmount": "10050.00",
    "confirmedAmount": "9500.00",
    "pendingAmount": "550.00"
  }
}
```

---

#### `POST /payments/:id/verify`
Manually verify a payment

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Response:**
```json
{
  "id": "uuid",
  "status": "CONFIRMED",
  "transactionHash": "0xabc123...",
  "confirmations": 12,
  "verifiedAt": "2024-01-20T10:10:00Z"
}
```

---

#### `POST /payments/:id/cancel`
Cancel a pending payment

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Response:**
```json
{
  "id": "uuid",
  "status": "CANCELLED",
  "cancelledAt": "2024-01-20T10:05:00Z"
}
```

---

### 4. Transaction Module

#### `POST /transactions/send`
Send stablecoin to address

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Request Body:**
```json
{
  "fromWalletId": "uuid",
  "toAddress": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
  "amount": "50.00",
  "currency": "USDC",
  "network": "ETH",
  "type": "PAYOUT",
  "metadata": {
    "merchantId": "MERCH-123",
    "reason": "Seller payout"
  }
}
```

**Response:**
```json
{
  "id": "uuid",
  "txHash": "0xdef456...",
  "fromAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "toAddress": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
  "amount": "50.00",
  "currency": "USDC",
  "network": "ETH",
  "status": "PENDING",
  "type": "PAYOUT",
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

#### `GET /transactions/:hash`
Get transaction by hash

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Response:**
```json
{
  "id": "uuid",
  "txHash": "0xdef456...",
  "fromAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "toAddress": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
  "amount": "50.00",
  "currency": "USDC",
  "network": "ETH",
  "status": "CONFIRMED",
  "blockNumber": "19000000",
  "confirmations": 25,
  "gasUsed": "65000",
  "gasPrice": "30000000000",
  "gasFee": "0.00195",
  "type": "PAYOUT",
  "createdAt": "2024-01-20T10:00:00Z",
  "completedAt": "2024-01-20T10:05:00Z",
  "explorerUrl": "https://etherscan.io/tx/0xdef456..."
}
```

---

#### `GET /transactions`
List transactions

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Query Parameters:**
- `status` (optional): PENDING, BROADCASTING, CONFIRMED, FAILED
- `type` (optional): PAYMENT, PAYOUT, INTERNAL
- `currency` (optional): USDT, USDC
- `network` (optional): ETH, BSC
- `address` (optional): from or to address
- `page` (optional): default 1
- `limit` (optional): default 20

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "txHash": "0xdef456...",
      "fromAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      "toAddress": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
      "amount": "50.00",
      "currency": "USDC",
      "network": "ETH",
      "status": "CONFIRMED",
      "type": "PAYOUT",
      "completedAt": "2024-01-20T10:05:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

---

#### `POST /transactions/estimate-gas`
Estimate gas for transaction

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Request Body:**
```json
{
  "fromAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "toAddress": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
  "amount": "50.00",
  "currency": "USDC",
  "network": "ETH"
}
```

**Response:**
```json
{
  "gasLimit": "65000",
  "gasPrice": "30000000000",
  "gasPriceGwei": "30",
  "estimatedGasFee": "0.00195",
  "estimatedGasFeeUSD": "4.50",
  "network": "ETH",
  "currency": "USDC"
}
```

---

### 5. Webhook Module

#### `POST /webhooks`
Register webhook endpoint

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Request Body:**
```json
{
  "url": "https://mystore.com/webhooks/payment",
  "events": [
    "PAYMENT_CREATED",
    "PAYMENT_CONFIRMED",
    "PAYOUT_COMPLETED"
  ],
  "secret": "whsec_abc123..." // optional, auto-generated if not provided
}
```

**Response:**
```json
{
  "id": "uuid",
  "url": "https://mystore.com/webhooks/payment",
  "events": [
    "PAYMENT_CREATED",
    "PAYMENT_CONFIRMED",
    "PAYOUT_COMPLETED"
  ],
  "secret": "whsec_abc123...",
  "isActive": true,
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

#### `GET /webhooks`
List webhook configurations

**Headers:**
```
X-API-Key: pk_live_abcdef123456...
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "url": "https://mystore.com/webhooks/payment",
      "events": [
        "PAYMENT_CREATED",
        "PAYMENT_CONFIRMED"
      ],
      "isActive": true,
      "lastTriggeredAt": "2024-01-20T09:50:00Z",
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ],
  "total": 1
}
```

---

#### `GET /webhooks/:id/deliveries`
Get webhook delivery logs

**Headers:**
```
X