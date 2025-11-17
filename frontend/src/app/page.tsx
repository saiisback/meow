"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@/contexts/WalletContext";
import { getCoParentGameContract, getPetNFTContract } from "@/utils/web3";
import HomeScreen from "@/components/HomeScreen";
import RegisterScreen from "@/components/RegisterScreen";
import AddParentScreen from "@/components/AddParentScreen";
import PetInteractionScreen from "@/components/PetInteractionScreen";
import Image from "next/image";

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
      <div className="min-h-screen pixel-grid flex items-center justify-center relative">
        <div className="retro-panel p-12 max-w-lg w-full mx-4 relative z-10">
          <div className="retro-decorations"></div>
          <div className="text-center">
            <div className="relative mb-8">
              <div className="w-32 h-32 mx-auto mb-6 bg-storm-700 rounded-full border-4 border-polkadot-white flex items-center justify-center animate-retro-float overflow-hidden">
                <Image
                  src="/CatPackPaid/Sprites/Classical/Individual/Idle.png"
                  alt="Welcome Cat"
                  width={100}
                  height={100}
                  style={{ imageRendering: 'pixelated' }}
                  className="scale-150"
                />
              </div>
            </div>
            
            <h1 className="font-retro text-6xl font-bold mb-6 text-foreground animate-neon">
              MEOW
            </h1>
            
            <div className="retro-badge mb-8 text-sm animate-pulse">
              POWERED BY POLKADOT
            </div>
            
            <p className="text-muted mb-8 text-lg font-game leading-relaxed">
              Co-parent your virtual pets with friends on Moonbase Alpha! 
              Create, feed, love, and play together in this retro pet universe.
            </p>
            
            <button
              onClick={connect}
              disabled={isConnecting}
              className="retro-button btn-primary w-full py-4 px-8 text-lg font-bold disabled:opacity-50 mb-6"
            >
              {isConnecting ? (
                <>
                  <span className="inline-block animate-glitch mr-3">CONN</span>
                  CONNECTING TO WALLET...
                </>
              ) : (
                <>
                  CONNECT METAMASK
                </>
              )}
            </button>
            
            <div className="text-center">
              <p className="text-sm text-muted font-game">
                Make sure you&apos;re on <strong>MOONBASE ALPHA</strong> testnet
              </p>
              <p className="text-xs text-muted mt-2 font-game">
                Need testnet tokens? Get them from the{' '}
                <a 
                  href="https://apps.moonbeam.network/moonbase-alpha/faucet/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-accent hover:underline font-bold"
                >
                  FAUCET
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pixel-grid">
      <div className="container mx-auto px-4 py-6">
        {/* Retro Gaming Header */}
        <div className="retro-panel p-6 mb-8 relative overflow-hidden">
          <div className="retro-decorations"></div>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-storm-700 border-4 border-polkadot-white flex items-center justify-center animate-retro-float overflow-hidden">
                <Image
                  src="/CatPackPaid/Sprites/Classical/Individual/Dance.png"
                  alt="Header Cat"
                  width={48}
                  height={48}
                  style={{ imageRendering: 'pixelated' }}
                  className="scale-125"
                />
              </div>
              <div className="text-center sm:text-left">
                <h1 className="font-retro text-4xl font-bold text-foreground mb-2">
                  MEOW
                </h1>
                <div className="retro-badge text-xs">MOONBASE ALPHA</div>
              </div>
            </div>
            
            <div className="text-center sm:text-right">
              <div className="text-sm text-muted font-game mb-2">CONNECTED WALLET</div>
              <div className="retro-panel px-4 py-2 inline-block">
                <div className="font-game text-sm text-foreground">
                  {account.slice(0, 8)}...{account.slice(-6)}
                </div>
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

