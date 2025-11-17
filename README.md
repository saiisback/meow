# DotMeow - Co-Parent Pet Game

A co-parenting game built on Moonbase Alpha where two parents can care for a virtual pet NFT together. Features a clean, professional design following Polkadot's design principles.

## Features

- 🎨 **Clean UI Design**: Professional interface following [Polkadot's Unbounded design system](https://unbounded.polkadot.network/)
- 🐱 **NFT Pet Creation**: ERC-721 based virtual pets with custom names
- 👥 **Co-parent System**: Share pet ownership and responsibilities  
- 💝 **Pet Interactions**: Feed pets and show love with cooldown timers
- 😊 **Happiness Tracking**: Visual progress bars with real-time updates
- 🔐 **MetaMask Integration**: Seamless wallet connection and network switching
- 🌙 **Moonbase Alpha**: Built on Polkadot's Ethereum-compatible testnet

## Contracts

**Network**: Moonbase Alpha Testnet
- **PetNFT**: `0x3e81A4A9D40d2e5de172639d0C1Af41CF923Bfd9`
- **CoParentGame**: `0x3BFbC647D8809eD43246Efd79F2aeB44eFd2E3d5`

## Setup

1. **Install dependencies:**
   ```bash
   cd frontend && npm install
   ```

2. **Configure environment:**
   ```bash
   cp frontend/.env.example frontend/.env.local
   ```

3. **Run the app:**
   ```bash
   npm run dev
   ```

## Network Configuration

Add Moonbase Alpha to MetaMask:
- **Network Name**: Moonbase Alpha
- **RPC URL**: `https://rpc.api.moonbase.moonbeam.network`
- **Chain ID**: `1287`
- **Currency**: DEV
- **Explorer**: https://moonbase.moonscan.io
- **Faucet**: https://apps.moonbeam.network/moonbase-alpha/faucet/

## Game Mechanics

- **Feed Pet**: +10 happiness, 60-second cooldown
- **Show Love**: +5 happiness, 30-second cooldown  
- **Co-parenting**: Both parents can interact with pets
- **Happiness**: Visual progress bar (0-100%)

## Tech Stack

- **Frontend**: Next.js + TypeScript + Tailwind CSS
- **Design**: Clean white background with strategic Polkadot pink accents
- **Blockchain**: Moonbase Alpha (Ethereum-compatible Polkadot parachain)
- **Wallet**: MetaMask integration with automatic network switching
- **Contracts**: Solidity smart contracts (PetNFT + CoParentGame)
