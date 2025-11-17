import { ethers } from "ethers";
import { 
  CONTRACT_ADDRESSES, 
  PET_NFT_ABI, 
  CO_PARENT_GAME_ABI, 
  MOONBEAM_NETWORK,
  getContractAddressForNetwork 
} from "@/config/contracts";

// Moonbase Alpha Testnet RPC endpoint
const RPC_ENDPOINT = "https://rpc.api.moonbase.moonbeam.network";

// Create a JSON-RPC provider for Moonbeam mainnet
export const getJsonRpcProvider = (): ethers.JsonRpcProvider => {
  return new ethers.JsonRpcProvider(RPC_ENDPOINT);
};

// Connect to MetaMask
export const connectWallet = async (): Promise<{
  address: string;
  provider: ethers.BrowserProvider;
  signer: ethers.JsonRpcSigner;
}> => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("MetaMask is not installed");
  }

  try {
    // Request account access
    const accounts = await (window as any).ethereum.request({
      method: "eth_requestAccounts",
    });

    const provider = new ethers.BrowserProvider((window as any).ethereum);
    const signer = await provider.getSigner();
    const network = await provider.getNetwork();

    // Check if connected to Moonbeam network
    const targetChainId = parseInt(MOONBEAM_NETWORK.chainId, 16);

    if (Number(network.chainId) !== targetChainId) {
      // Switch to Moonbeam network
      await switchNetwork();
    }

    return {
      address: accounts[0],
      provider,
      signer,
    };
  } catch (error) {
    console.error("Error connecting wallet:", error);
    throw error;
  }
};

// Switch to Moonbeam network
export const switchNetwork = async (): Promise<void> => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("MetaMask is not installed");
  }

  try {
            await (window as any).ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: MOONBEAM_NETWORK.chainId }],
    });
  } catch (switchError: any) {
    // This error code indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await (window as any).ethereum.request({
          method: "wallet_addEthereumChain",
          params: [MOONBEAM_NETWORK],
        });
      } catch (addError) {
        throw new Error("Failed to add network to MetaMask");
      }
    } else {
      throw switchError;
    }
  }
};

// Get provider and signer
export const getProvider = (): ethers.BrowserProvider | null => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    return null;
  }
  return new ethers.BrowserProvider((window as any).ethereum);
};

export const getSigner = async (): Promise<ethers.JsonRpcSigner> => {
  const provider = getProvider();
  if (!provider) {
    throw new Error("Provider not available");
  }
  return await provider.getSigner();
};

// Get contract instances
export const getPetNFTContract = async (useReadOnly = false): Promise<ethers.Contract> => {
  const address = getContractAddressForNetwork("PET_NFT");
  
  if (address === "0x0000000000000000000000000000000000000000") {
    throw new Error("PetNFT contract address not configured");
  }
  
  if (useReadOnly) {
    const provider = getJsonRpcProvider();
    return new ethers.Contract(address, PET_NFT_ABI, provider);
  }
  
  const signer = await getSigner();
  return new ethers.Contract(address, PET_NFT_ABI, signer);
};

export const getCoParentGameContract = async (useReadOnly = false): Promise<ethers.Contract> => {
  const address = getContractAddressForNetwork("CO_PARENT_GAME");
  
  if (address === "0x0000000000000000000000000000000000000000") {
    throw new Error("CoParentGame contract address not configured");
  }
  
  if (useReadOnly) {
    const provider = getJsonRpcProvider();
    return new ethers.Contract(address, CO_PARENT_GAME_ABI, provider);
  }
  
  const signer = await getSigner();
  return new ethers.Contract(address, CO_PARENT_GAME_ABI, signer);
};

// Helper to call JSON-RPC methods directly
export const callJsonRpc = async (method: string, params: any[] = []): Promise<any> => {
  const response = await fetch(RPC_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method,
      params,
      id: 1,
    }),
  });
  
  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || "JSON-RPC error");
  }
  
  return data.result;
};

// Get current block number
export const getBlockNumber = async (): Promise<string> => {
  return await callJsonRpc("eth_blockNumber", []);
};

// Get balance
export const getBalance = async (address: string): Promise<string> => {
  const blockNumber = await getBlockNumber();
  return await callJsonRpc("eth_getBalance", [address, blockNumber]);
};

// Check if wallet is connected
export const isWalletConnected = async (): Promise<boolean> => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    return false;
  }

  try {
    const accounts = await (window as any).ethereum.request({ method: "eth_accounts" });
    return accounts.length > 0;
  } catch {
    return false;
  }
};

// Get current account
export const getCurrentAccount = async (): Promise<string | null> => {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    return null;
  }

  try {
    const accounts = await (window as any).ethereum.request({ method: "eth_accounts" });
    return accounts[0] || null;
  } catch {
    return null;
  }
};

// Get network info using eth_chainId JSON-RPC method
export const getChainId = async (): Promise<number | null> => {
  if (typeof window !== "undefined" && (window as any).ethereum) {
    try {
      const chainId = await (window as any).ethereum.request({ method: "eth_chainId" });
      return parseInt(chainId, 16);
    } catch (error) {
      console.error("Error getting chain ID:", error);
    }
  }
  return null;
};

// Wait for transaction
export const waitForTransaction = async (txHash: string): Promise<any> => {
  let receipt = null;
  let attempts = 0;
  const maxAttempts = 60;
  
  while (!receipt && attempts < maxAttempts) {
    try {
      receipt = await callJsonRpc("eth_getTransactionReceipt", [txHash]);
      if (receipt) {
        return receipt;
      }
    } catch (error) {
      console.error("Error checking transaction:", error);
    }
    
    await new Promise(resolve => setTimeout(resolve, 5000));
    attempts++;
  }
  
  throw new Error("Transaction timeout");
};

// Get unregistered NFTs that user owns but hasn't registered in game
export const getUnregisteredNFTs = async (userAddress: string): Promise<Array<{tokenId: number, name: string}>> => {
  try {
    const nftContract = await getPetNFTContract(true);
    const gameContract = await getCoParentGameContract(true);
    
    // Get total supply of NFTs
    const totalSupply = await nftContract.totalSupply();
    const unregistered = [];
    
    // Check each NFT
    for (let i = 1; i <= Number(totalSupply); i++) {
      try {
        // Check if user owns this NFT
        const owner = await nftContract.ownerOf(i);
        if (owner.toLowerCase() === userAddress.toLowerCase()) {
          // Check if it's registered in the game
          try {
            await gameContract.getPetData(i);
            // If no error, it's already registered
          } catch {
            // If error, it's not registered - add to list
            const name = await nftContract.getPetName(i);
            unregistered.push({ tokenId: i, name });
          }
        }
      } catch (error) {
        // NFT doesn't exist or other error, skip
      }
    }
    
    return unregistered;
  } catch (error) {
    console.error("Error getting unregistered NFTs:", error);
    return [];
  }
};
