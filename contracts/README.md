# DotMeow Smart Contracts

## Contracts

### PetNFT.sol
ERC-721 NFT contract for creating pet NFTs.

**Features**:
- Mint new pet NFTs
- Store pet names and birth times
- Standard ERC-721 functionality

### CoParentGame.sol
Main game contract managing co-parenting and pet interactions.

**Features**:
- Register pets with co-parents
- Add additional parents
- Feed pets (increases happiness)
- Show love to pets (increases happiness)
- Happiness decay over time
- Cooldown periods for actions

## Compilation

```bash
npm install
npx hardhat compile
```

## Testing

```bash
npx hardhat test
```

## Deployment

See [DEPLOYMENT.md](../DEPLOYMENT.md) for detailed instructions.

## Contract Addresses

After deployment, update addresses in `frontend/src/config/contracts.js`

