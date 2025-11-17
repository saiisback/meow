"use client";

import { getCoParentGameContract } from "@/utils/web3";
import { useState } from "react";
import { GameControllerIcon, HeartIcon, StarIcon, PetIcon } from "./ui/icons";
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

interface HomeScreenProps {
  userPets: Pet[];
  unregisteredNFTs: Array<{tokenId: number, name: string}>;
  loading: boolean;
  onRegister: () => void;
  onAddParent: () => void;
  onSelectPet: (pet: Pet) => void;
  onRefresh: () => void;
}

export default function HomeScreen({
  userPets,
  unregisteredNFTs,
  loading,
  onRegister,
  onAddParent,
  onSelectPet,
  onRefresh,
}: HomeScreenProps) {
  const [registering, setRegistering] = useState<number | null>(null);

  const handleQuickRegister = async (tokenId: number, coParentAddress: string) => {
    if (!coParentAddress.trim()) {
      alert("Please enter a co-parent address");
      return;
    }

    setRegistering(tokenId);
    try {
      const gameContract = await getCoParentGameContract();
      const tx = await gameContract.registerPet(tokenId, coParentAddress);
      await tx.wait();
      
      alert("Pet registered successfully!");
      onRefresh(); // Refresh to show the newly registered pet
    } catch (error: any) {
      console.error("Registration error:", error);
      alert("Failed to register pet: " + (error.message || "Unknown error"));
    } finally {
      setRegistering(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Gaming Dashboard Header */}
      <div className="retro-panel p-8 relative overflow-hidden">
        <div className="retro-decorations"></div>
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-8 h-8 bg-polkadot-pink border-2 border-polkadot-white animate-pulse"></div>
            <h2 className="font-retro text-4xl font-bold text-foreground">
              PET DASHBOARD
            </h2>
            <div className="w-8 h-8 bg-polkadot-cyan border-2 border-polkadot-white animate-pulse"></div>
          </div>
          <div className="w-full h-1 bg-primary opacity-60"></div>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="text-center sm:text-left">
            <h3 className="font-retro text-xl text-foreground mb-2">
              WELCOME TO YOUR PET WORLD
            </h3>
            <p className="text-muted font-game">
              CARE FOR YOUR VIRTUAL COMPANIONS WITH CO-PARENTS
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onRegister}
              className="retro-button btn-success px-6 py-3 font-semibold"
            >
              CREATE PET
            </button>
            <button
              onClick={onAddParent}
              className="retro-button btn-secondary px-6 py-3 font-semibold"
            >
              ADD CO-PARENT
            </button>
            <button
              onClick={onRefresh}
              className="retro-button btn-warning px-4 py-3 font-semibold animate-pulse"
            >
              REFRESH
            </button>
          </div>
        </div>
      </div>

        {loading ? (
          <div className="retro-panel p-12">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-polkadot-pink to-polkadot-violet border-4 border-polkadot-white flex items-center justify-center animate-retro-float">
                <span className="font-retro text-2xl text-white">LOAD</span>
              </div>
              <h3 className="font-retro text-2xl text-foreground mb-4">
                LOADING YOUR PETS...
              </h3>
              <p className="text-muted font-game mb-6">
                GATHERING YOUR COMPANIONS FROM THE BLOCKCHAIN
              </p>
              <div className="flex justify-center gap-2">
                <div className="w-4 h-4 bg-polkadot-pink animate-bounce"></div>
                <div className="w-4 h-4 bg-polkadot-lime animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-4 h-4 bg-polkadot-cyan animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>          
          </div>
        ) : unregisteredNFTs.length > 0 ? (
          <div className="mb-8 p-6 bg-polkadot-lime border-4 border-polkadot-black">
            <h3 className="text-xl font-bold text-polkadot-black mb-3 font-retro">
              UNREGISTERED PETS FOUND!
            </h3>
            <p className="text-polkadot-black mb-4 font-game">YOU HAVE PETS THAT AREN&apos;T REGISTERED FOR CO-PARENTING YET:</p>
            <div className="space-y-3">
              {unregisteredNFTs.map((nft) => (
                <div key={nft.tokenId} className="flex items-center justify-between bg-storm-700 p-4 border-2 border-polkadot-white">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-polkadot-pink border-2 border-polkadot-white flex items-center justify-center">
                      <span className="font-retro text-xs text-white">PET</span>
                    </div>
                    <div>
                      <div className="font-retro text-foreground">{nft.name.toUpperCase()}</div>
                      <div className="text-sm text-muted font-game">TOKEN ID: {nft.tokenId}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const coParent = prompt("Enter co-parent wallet address:");
                      if (coParent) handleQuickRegister(nft.tokenId, coParent);
                    }}
                    disabled={registering === nft.tokenId}
                    className="retro-button btn-primary px-4 py-2 text-sm font-semibold disabled:opacity-50"
                  >
                    {registering === nft.tokenId ? "REGISTERING..." : "REGISTER NOW"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {userPets.length === 0 && unregisteredNFTs.length === 0 && !loading ? (
          <div className="retro-panel p-16">
            <div className="text-center">
              <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-polkadot-violet to-polkadot-pink border-4 border-polkadot-white flex items-center justify-center animate-retro-float">
                <span className="font-retro text-3xl text-white">NEW</span>
              </div>
              <h3 className="font-retro text-3xl text-foreground mb-4">
                YOUR PET JOURNEY BEGINS HERE
              </h3>
              <p className="text-muted font-game text-lg mb-8 max-w-md mx-auto leading-relaxed">
                CREATE YOUR FIRST VIRTUAL PET AND INVITE A CO-PARENT TO SHARE THE JOY OF CARING FOR YOUR DIGITAL COMPANION
              </p>
              <button
                onClick={onRegister}
                className="retro-button btn-primary px-12 py-4 text-xl font-bold animate-neon"
              >
                CREATE YOUR FIRST PET
              </button>
              <p className="text-sm text-muted mt-6 font-game">
                FREE TO CREATE • SHARE WITH FRIENDS • PLAY TOGETHER
              </p>
            </div>
          </div>
        ) : userPets.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {userPets.map((pet) => (
              <div key={pet.tokenId} className="pet-card p-8 cursor-pointer group transition-all duration-300">
                <div onClick={() => onSelectPet(pet)} className="text-center">
                  {/* Premium Pet Avatar */}
                  <div className="relative mb-6">
                    <div className="w-20 h-20 mx-auto bg-storm-700 border-4 border-polkadot-white flex items-center justify-center animate-retro-float group-hover:animate-glitch overflow-hidden">
                      <Image
                        src={
                          pet.happiness >= 80 ? "/CatPackPaid/Sprites/Classical/Individual/Idle.png" :
                          pet.happiness >= 60 ? "/CatPackPaid/Sprites/Classical/Individual/Idle2.png" :
                          pet.happiness >= 40 ? "/CatPackPaid/Sprites/Classical/Individual/Waiting.png" :
                          pet.happiness >= 20 ? "/CatPackPaid/Sprites/Classical/Individual/Sad.png" :
                          "/CatPackPaid/Sprites/Classical/Individual/Cry.png"
                        }
                        alt={pet.name}
                        width={60}
                        height={60}
                        style={{ imageRendering: 'pixelated' }}
                        className="scale-125"
                      />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full animate-pulse">
                      {pet.happiness >= 80 ? (
                        <div className="w-full h-full bg-polkadot-lime border-2 border-polkadot-black"></div>
                      ) : pet.happiness >= 50 ? (
                        <div className="w-full h-full bg-polkadot-cyan border-2 border-polkadot-black"></div>
                      ) : pet.happiness >= 20 ? (
                        <div className="w-full h-full bg-warning border-2 border-polkadot-black"></div>
                      ) : (
                        <div className="w-full h-full bg-polkadot-pink border-2 border-polkadot-black"></div>
                      )}
                    </div>
                  </div>
                  
                  {/* Pet Name */}
                  <h3 className="font-retro text-2xl font-bold text-foreground mb-4">
                    {pet.name.toUpperCase()}
                  </h3>
                  
                  {/* Happiness Display */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-game text-sm font-semibold text-foreground">HAPPINESS</span>
                      <span className="font-retro text-xl font-bold text-primary">{pet.happiness}%</span>
                    </div>
                    
                    <div className="retro-progress mb-3">
                      <div
                        className="retro-progress-fill transition-all duration-1000"
                        style={{ width: `${pet.happiness}%` }}
                      ></div>
                    </div>
                    
                    <div className="text-center">
                      {pet.happiness >= 80 ? (
                        <span className="text-success font-game font-semibold">ABSOLUTELY DELIGHTED</span>
                      ) : pet.happiness >= 50 ? (
                        <span className="text-accent font-game font-semibold">VERY HAPPY</span>
                      ) : pet.happiness >= 20 ? (
                        <span className="text-warning font-game font-semibold">CONTENT</span>
                      ) : (
                        <span className="text-destructive font-game font-semibold">NEEDS LOVE</span>
                      )}
                    </div>
                  </div>
                  
                  {/* Pet Info */}
                  <div className="space-y-3">
                    <div className="retro-badge">
                      TOKEN ID: {pet.tokenId}
                    </div>
                    
                    <div className="text-xs text-muted font-game">
                      <div>CO-PARENTS: {pet.parent2 !== "0x0000000000000000000000000000000000000000" ? "2" : "1"}</div>
                      <div>LAST ACTIVITY: {new Date(Math.max(pet.lastFed, pet.lastLoved) * 1000).toLocaleDateString()}</div>
                    </div>
                  </div>
                  
                  {/* Action Hint */}
                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-sm text-primary font-game font-semibold">
                      CLICK TO INTERACT
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    
  );
}
