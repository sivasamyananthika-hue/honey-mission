# Permissioned Blockchain Architecture & Technology Specification

---

## 1. Core Blockchain Principles & Data Model

A **blockchain** is a decentralized, immutable, append-only distributed database shared across a network of computers (nodes).

### Block Data Structure
Blocks maintain integrity through cryptographic links:
$$\text{[Block N-1]} \longleftarrow \text{[Block N]} \longleftarrow \text{[Block N+1]}$$

Each block contains four core components:
* **Data:** The verified transaction records.
* **Timestamp:** The exact time the block was created.
* **Previous Hash:** The cryptographic digital fingerprint of the prior block.
* **Current Hash:** The unique digital fingerprint calculated from the current block's contents.

### The Four Pillars
* **Immutable Ledger:** Once a transaction is recorded into a block, it cannot be edited, altered, or deleted by any participant—not even system administrators.
* **Cryptographic Linking:** Each block contains a unique hash of its own data plus the hash of the previous block, creating an unbroken, tamper-evident chain.
* **Smart Contracts:** Self-executing code stored on the blockchain that automatically validates business logic and updates the state of assets without intermediaries.
* **World State:** A database snapshot that reflects the current value of all assets on the ledger at any given moment for instant lookups.

---

## 2. 3-Tier System Architecture & Technology Breakdown

The system is organized into three distinct layers, eliminating tables in favor of direct component definitions:

```
[ PRESENTATION LAYER: Frontend UI ]
              │
              ▼  (HTTP / REST / JSON)
[ APPLICATION LAYER: Backend API ]
              │
              ▼  (gRPC Protocol)
[ BLOCKCHAIN LAYER: Distributed Ledger ]
```

### Layer 1: Presentation Layer (Frontend UI)
* **React.js / Web Interface / Mobile Apps**
  * **What it does:** Serves as the user interface for desktop and mobile devices.
  * **Reason:** Communicates user actions and allows users to submit transactions or view audited records.
* **HTTP / REST / JSON**
  * **What it does:** Standard network communication format.
  * **Reason:** Sends user requests from the frontend UI to the backend API.

### Layer 2: Application Layer (Backend API)
* **Node.js & Express API Gateway**
  * **What it does:** Exposes backend API endpoints.
  * **Reason:** Bridges the web interface and the ledger, routing requests and returning parsed responses.
* **Blockchain SDK**
  * **What it does:** The official programmatic library connecting the server to the blockchain.
  * **Reason:** Allows the backend to submit transaction proposals and listen for block confirmations.
* **Cryptographic Identity Wallet**
  * **What it does:** Stores secure cryptographic credentials.
  * **Reason:** Manages user identities and signs transaction proposals before submitting them to the network.
* **gRPC Protocol**
  * **What it does:** High-performance, low-latency communication framework.
  * **Reason:** Connects the backend API directly to the blockchain nodes with minimal delay.

### Layer 3: Blockchain Layer (Distributed Network & Ledger)
* **Peer Nodes**
  * **What they do:** Host smart contracts and store a local copy of the ledger.
  * **Reason:** Execute smart contract logic and validate transactions across organizations.
* **Orderer Nodes**
  * **What they do:** Sequence and package validated transactions into chronological blocks.
  * **Reason:** Guarantees strict ordering and consensus across all network nodes.
* **Certificate Authority (CA)**
  * **What it does:** Issues and verifies digital certificates.
  * **Reason:** Enforces access control so only known, invited, and verified participants can interact with the network.
* **Smart Contracts (Chaincode in JavaScript / Go / Java)**
  * **What it does:** Self-executing business rules deployed directly on-chain.
  * **Reason:** Autonomously validates business rules and updates asset values without human middlemen.
* **CouchDB / LevelDB**
  * **What they do:** Underlying databases powering the World State.
  * **Reason:** Stores the latest state of all assets for fast, efficient querying.
* **Docker (Containerized Environments)**
  * **What it does:** Container deployment and execution runtime.
  * **Reason:** Runs all blockchain nodes and smart contracts in isolated, secure containers across participating organizations.

---

## 3. Public vs. Permissioned Blockchain

Blockchains fall into two main categories depending on **network access**, **privacy requirements**, and **governance models**:

### Network Access
* **Public (e.g., Ethereum, Bitcoin):** Open to anyone globally without approval.
* **Permissioned (e.g., Hyperledger Fabric):** Restricted to verified, invited organizations.

### User Identity
* **Public:** Anonymous or pseudonymous addresses.
* **Permissioned:** Known identities managed and verified by Certificate Authorities (CA).

### Data Privacy
* **Public:** All transactions are visible to every participant on the network.
* **Permissioned:** Granular access control and private data channels to keep sensitive data confidential.

### Consensus Mechanism
* **Public:** Resource-intensive mechanisms like Proof of Work (PoW) or Proof of Stake (PoS).
* **Permissioned:** Lightweight, high-performance consensus (Raft / BFT) with rapid transaction finality.

### Transaction Fees
* **Public:** Requires volatile cryptocurrency ("Gas" fees) for every action.
* **Permissioned:** **Zero transaction gas fees.**

### Primary Use Case
* **Public:** Cryptocurrencies, public DeFi, and public NFTs.
* **Permissioned:** Enterprise supply chains, trade finance, and healthcare systems.

---

## 4. Simple Flowchart (Non-Technical)

```
[ User on Mobile / Web App ]
            │
            ▼ (HTTP / REST / JSON)
[ Backend Gateway (Node.js & Express) ]
            │  • Uses Cryptographic Wallet to sign the transaction
            │  • Uses Blockchain SDK to prepare the request
            ▼ (gRPC Protocol)
[ Blockchain Network (Docker Containers) ]
   ├── Certificate Authority (CA) ── Verifies user identity & access
   ├── Peer Nodes ────────────────── Run Smart Contract rules (Go / JS / Java)
   └── Orderer Nodes ─────────────── Seal approved transactions into a Block
            │
            ▼
[ Final Storage ]
   ├── Append-Only Ledger ────────── Permanent, unchangeable transaction history
   └── CouchDB / LevelDB ─────────── Current state of assets (World State)
```
