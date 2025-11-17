// Contract addresses for Moonbase Alpha Testnet
export const CONTRACT_ADDRESSES = {
  moonbase: {
    PET_NFT: process.env.NEXT_PUBLIC_PET_NFT_MOONBASE || "0x3e81A4A9D40d2e5de172639d0C1Af41CF923Bfd9",
    CO_PARENT_GAME: process.env.NEXT_PUBLIC_CO_PARENT_GAME_MOONBASE || "0x3BFbC647D8809eD43246Efd79F2aeB44eFd2E3d5",
  },
};

// Helper to get contract address
export const getContractAddressForNetwork = (contract: string): string => {
  return CONTRACT_ADDRESSES.moonbase[contract as keyof typeof CONTRACT_ADDRESSES.moonbase] || "0x0000000000000000000000000000000000000000";
};

// ABI for PetNFT contract
export const PET_NFT_ABI = [
  "function mintPet(address to, string memory name, string memory tokenURI) external returns (uint256)",
  "function getPetName(uint256 tokenId) external view returns (string memory)",
  "function getPetBirthTime(uint256 tokenId) external view returns (uint256)",
  "function ownerOf(uint256 tokenId) external view returns (address)",
  "function tokenURI(uint256 tokenId) external view returns (string memory)",
  "function totalSupply() external view returns (uint256)",
  "event PetCreated(uint256 indexed tokenId, address indexed owner, string name)",
];

// ABI for CoParentGame contract
export const CO_PARENT_GAME_ABI = [
  "function registerPet(uint256 tokenId, address parent2) external",
  "function addParent(uint256 tokenId, address newParent) external",
  "function feedPet(uint256 tokenId) external",
  "function showLove(uint256 tokenId) external",
  "function getPetData(uint256 tokenId) external view returns (tuple(uint256 tokenId, address parent1, address parent2, uint256 happiness, uint256 lastFed, uint256 lastLoved, bool exists))",
  "function getUserPets(address user) external view returns (uint256[])",
  "function canFeed(uint256 tokenId) external view returns (bool)",
  "function canShowLove(uint256 tokenId) external view returns (bool)",
  "event PetRegistered(uint256 indexed tokenId, address indexed parent1, address indexed parent2)",
  "event ParentAdded(uint256 indexed tokenId, address indexed newParent)",
  "event PetFed(uint256 indexed tokenId, address indexed feeder, uint256 newHappiness)",
  "event PetLoved(uint256 indexed tokenId, address indexed lover, uint256 newHappiness)",
];

// Moonbase Alpha Testnet configuration
export const MOONBEAM_NETWORK = {
  chainId: "0x507", // 1287
  chainName: "Moonbase Alpha",
  nativeCurrency: {
    name: "DEV",
    symbol: "DEV",
    decimals: 18,
  },
  rpcUrls: ["https://rpc.api.moonbase.moonbeam.network"],
  blockExplorerUrls: ["https://moonbase.moonscan.io"],
};
