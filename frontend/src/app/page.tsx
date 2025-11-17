"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@/contexts/WalletContext";
import { getCoParentGameContract, getPetNFTContract } from "@/utils/web3";
import HomeScreen from "@/components/HomeScreen";
import RegisterScreen from "@/components/RegisterScreen";
import AddParentScreen from "@/components/AddParentScreen";
import PetInteractionScreen from "@/components/PetInteractionScreen";

interface Pet {
  tokenId: number;
  name: string;
  happiness: number;
  parent1: string;
  parent2: string;
  lastFed: number;
  lastLoved: number;
}

type Screen = "home" | "register" | "addParent" | "interact";

export default function Home() {
  const { account, connect, isConnecting } = useWallet();
  const [screen, setScreen] = useState<Screen>("home");
  const [userPets, setUserPets] = useState<Pet[]>([]);
  const [unregisteredNFTs, setUnregisteredNFTs] = useState<Array<{tokenId: number, name: string}>>([]);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (account) {
      loadUserPets();
      loadUnregisteredNFTs();
    }
  }, [account]);

  const loadUserPets = async () => {
    if (!account) return;
    
    setLoading(true);
    try {
      // Use read-only contracts for better performance
      const gameContract = await getCoParentGameContract(true);
      const petIds = await gameContract.getUserPets(account);
      const pets: Pet[] = [];

      for (const id of petIds) {
        try {
          const petData = await gameContract.getPetData(id);
          const nftContract = await getPetNFTContract(true);
          const name = await nftContract.getPetName(id);
          
          pets.push({
            tokenId: Number(id),
            name,
            happiness: Number(petData.happiness),
            parent1: petData.parent1,
            parent2: petData.parent2,
            lastFed: Number(petData.lastFed),
            lastLoved: Number(petData.lastLoved),
          });
        } catch (err) {
          console.error(`Error loading pet ${id}:`, err);
        }
      }

      setUserPets(pets);
    } catch (error) {
      console.error("Error loading pets:", error);
      if (error instanceof Error && error.message.includes("Contract address not")) {
        alert("Please configure contract addresses. Check deployment.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadUnregisteredNFTs = async () => {
    if (!account) return;

    try {
      // For now, we'll just set empty array since this feature isn't implemented yet
      // In the future, you could implement NFT discovery by checking the wallet's NFTs
      // and comparing them against registered pets in the game contract
      setUnregisteredNFTs([]);
    } catch (error) {
      console.error("Error loading unregistered NFTs:", error);
    }
  };

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center polkadot-dots relative">
        <div className="cute-card p-10 max-w-md w-full mx-4 relative z-10">
          <div className="text-center">
            <div className="text-7xl mb-4 animate-bounce">🐱</div>
            <h1 className="text-5xl font-bold mb-3 text-gray-900" style={{fontFamily: 'Fredoka, cursive'}}>
              DotMeow
            </h1>
            <div className="polkadot-badge mb-4">Powered by Polkadot 🔴</div>
            <p className="text-gray-600 mb-8 text-lg">
              Co-parent your adorable virtual pets on Moonbase Alpha 🌙
            </p>
            <button
              onClick={connect}
              disabled={isConnecting}
              className="w-full cute-button polkadot-primary py-4 px-6 text-lg font-bold disabled:opacity-50 relative overflow-hidden"
            >
              <span className="relative z-10">
                {isConnecting ? (
                  <>
                    <span className="inline-block animate-spin mr-2">🔄</span>
                    Connecting...
                  </>
                ) : (
                  <>
                    <span className="mr-2">🦊</span>
                    Connect MetaMask
                  </>
                )}
              </span>
            </button>
            <p className="text-sm text-gray-500 mt-4">
              Make sure you're on Moonbase Alpha testnet! 🌙
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen polkadot-dots relative">
      <div className="container mx-auto px-4 py-6">
        <div className="cute-card p-6 mb-6 relative overflow-hidden">
          <div className="floating-hearts"></div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="text-4xl animate-pulse">🐱</div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900" style={{fontFamily: 'Fredoka, cursive'}}>
                  DotMeow
                </h1>
                <div className="polkadot-badge text-xs">Moonbase Alpha 🌙</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600 font-medium">Connected Wallet</div>
              <div className="text-sm font-mono bg-gray-100 px-3 py-1 rounded-lg border">
                {account.slice(0, 6)}...{account.slice(-4)}
              </div>
            </div>
          </div>
        </div>

        {screen === "home" && (
          <HomeScreen
            userPets={userPets}
            unregisteredNFTs={unregisteredNFTs}
            loading={loading}
            onRegister={() => setScreen("register")}
            onAddParent={() => setScreen("addParent")}
            onSelectPet={(pet) => {
              setSelectedPet(pet);
              setScreen("interact");
            }}
            onRefresh={() => {
              loadUserPets();
              loadUnregisteredNFTs();
            }}
          />
        )}

        {screen === "register" && (
          <RegisterScreen
            onBack={() => setScreen("home")}
            onSuccess={() => {
              setScreen("home");
              loadUserPets();
            }}
          />
        )}

        {screen === "addParent" && (
          <AddParentScreen
            userPets={userPets}
            onBack={() => setScreen("home")}
            onSuccess={() => {
              setScreen("home");
              loadUserPets();
            }}
          />
        )}

        {screen === "interact" && selectedPet && (
          <PetInteractionScreen
            pet={selectedPet}
            onBack={() => {
              setScreen("home");
              setSelectedPet(null);
            }}
            onAction={() => {
              loadUserPets();
            }}
          />
        )}
      </div>
    </div>
  );
}
