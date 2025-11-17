"use client";

import { useState } from "react";
import { getCoParentGameContract } from "@/utils/web3";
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

interface AddParentScreenProps {
  userPets: Pet[];
  onBack: () => void;
  onSuccess: () => void;
}

export default function AddParentScreen({ userPets, onBack, onSuccess }: AddParentScreenProps) {
  const [selectedPet, setSelectedPet] = useState("");
  const [newParentAddress, setNewParentAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAddParent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!selectedPet) {
        throw new Error("Please select a pet");
      }
      if (!newParentAddress.trim()) {
        throw new Error("Parent address is required");
      }

      const gameContract = await getCoParentGameContract();
      const tx = await gameContract.addParent(
        parseInt(selectedPet),
        newParentAddress
      );
      await tx.wait();

      onSuccess();
    } catch (err: any) {
      console.error("Add parent error:", err);
      setError(err.message || "Failed to add parent");
    } finally {
      setLoading(false);
    }
  };

  const petsWithoutSecondParent = userPets.filter(
    (pet) => pet.parent2 === "0x0000000000000000000000000000000000000000"
  );

  return (
    <div className="min-h-screen pixel-grid flex items-center justify-center py-8">
      <div className="retro-panel p-10 max-w-lg w-full mx-4 relative overflow-hidden">
        <div className="retro-decorations"></div>
        
        <div className="text-center mb-8">
          <div className="relative mb-6">
            <div className="w-24 h-24 mx-auto mb-6 bg-storm-700 border-4 border-polkadot-white flex items-center justify-center animate-retro-float overflow-hidden">
              <Image
                src="/CatPackPaid/Sprites/Classical/Individual/Waiting.png"
                alt="Add Parent"
                width={70}
                height={70}
                style={{ imageRendering: 'pixelated' }}
                className="scale-125"
              />
            </div>
          </div>
          <h2 className="font-retro text-4xl font-bold text-foreground mb-3">
            ADD CO-PARENT
          </h2>
          <p className="text-muted font-game text-lg">
            INVITE SOMEONE SPECIAL TO HELP CARE FOR YOUR PET TOGETHER!
          </p>
        </div>
      
      <form onSubmit={handleAddParent} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-foreground mb-2 font-retro">
            SELECT PET
          </label>
          <select
            value={selectedPet}
            onChange={(e) => setSelectedPet(e.target.value)}
            className="w-full px-4 py-3 retro-select font-medium"
            required
          >
            <option value="">CHOOSE YOUR PET...</option>
            {petsWithoutSecondParent.map((pet) => (
              <option key={pet.tokenId} value={pet.tokenId}>
                {pet.name.toUpperCase()} (ID: {pet.tokenId}) - HAPPINESS: {pet.happiness}%
              </option>
            ))}
          </select>
          {petsWithoutSecondParent.length === 0 ? (
            <div className="mt-2 p-3 bg-polkadot-lime border-2 border-polkadot-black">
              <p className="text-sm text-polkadot-black font-game font-bold">
                ALL YOUR PETS ALREADY HAVE CO-PARENTS! GREAT JOB!
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted mt-1 font-game">
              SELECT WHICH PET NEEDS A NEW CO-PARENT!
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-foreground mb-2 font-retro">
            NEW CO-PARENT WALLET ADDRESS
          </label>
          <input
            type="text"
            value={newParentAddress}
            onChange={(e) => setNewParentAddress(e.target.value)}
            className="w-full px-4 py-3 retro-input font-game text-sm"
            placeholder="0X..."
            required
          />
          <p className="text-xs text-muted mt-1 font-game">
            THEY&apos;LL BE ABLE TO CARE FOR YOUR PET TOGETHER WITH YOU
          </p>
        </div>

        {error && (
          <div className="retro-panel p-4 bg-polkadot-pink border-4 border-polkadot-white">
            <div className="flex items-center gap-2 text-white">
              <div className="w-4 h-4 bg-white"></div>
              <span className="font-game font-medium">ERROR: {error.toUpperCase()}</span>
            </div>
          </div>
        )}

            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 retro-button btn-muted py-4 px-6 font-semibold"
              >
                <span className="mr-2">←</span>
                BACK
              </button>
              <button
                type="submit"
                disabled={loading || petsWithoutSecondParent.length === 0}
                className="flex-1 retro-button btn-secondary py-4 px-6 font-bold disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="inline-block animate-glitch mr-2">ADDG</span>
                    ADDING PARENT...
                  </>
                ) : (
                  <>
                    ADD CO-PARENT
                  </>
                )}
              </button>
            </div>
            
            <div className="text-center mt-6">
              <p className="text-sm text-muted font-game">
                CO-PARENTS CAN FEED, LOVE, AND CARE FOR PETS TOGETHER
              </p>
            </div>
      </form>
    </div>
    </div>
  );
}
