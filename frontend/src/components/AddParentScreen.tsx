"use client";

import { useState } from "react";
import { getCoParentGameContract } from "@/utils/web3";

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
    <div className="cute-card p-8 max-w-lg mx-auto relative overflow-hidden">
      <div className="absolute top-4 right-4 text-4xl opacity-20">👥</div>
      
      <div className="text-center mb-6">
        <div className="text-6xl mb-4 animate-bounce">👨‍👩‍👧‍👦</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Fredoka, cursive'}}>
          Add Co-Parent
        </h2>
        <p className="text-gray-600">Expand your pet family circle</p>
      </div>
      
      <form onSubmit={handleAddParent} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            🐱 Select Pet
          </label>
          <select
            value={selectedPet}
            onChange={(e) => setSelectedPet(e.target.value)}
            className="w-full px-4 py-3 cute-select font-medium"
            required
          >
            <option value="">Choose your adorable pet...</option>
            {petsWithoutSecondParent.map((pet) => (
              <option key={pet.tokenId} value={pet.tokenId}>
                🐾 {pet.name} (ID: {pet.tokenId}) - Happiness: {pet.happiness}%
              </option>
            ))}
          </select>
          {petsWithoutSecondParent.length === 0 ? (
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-700 font-medium">
                🎉 All your pets already have co-parents! Great job!
              </p>
            </div>
          ) : (
            <p className="text-xs text-gray-500 mt-1">
              Select which pet needs a new co-parent! 🏷️
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            🤝 New Co-Parent Wallet Address
          </label>
          <input
            type="text"
            value={newParentAddress}
            onChange={(e) => setNewParentAddress(e.target.value)}
            className="w-full px-4 py-3 cute-input font-mono text-sm"
            placeholder="0x..."
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            They'll be able to care for your pet together with you
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-2xl">
            <div className="flex items-center gap-2">
              <span>❌</span>
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 cute-button bg-gray-100 text-gray-700 hover:bg-gray-200 py-3 px-4 font-semibold border-2 border-gray-200"
          >
            <span className="mr-2">←</span>
            Back
          </button>
          <button
            type="submit"
            disabled={loading || petsWithoutSecondParent.length === 0}
            className="flex-1 cute-button polkadot-secondary py-3 px-4 font-bold disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="inline-block animate-spin mr-2">🔄</span>
                Adding Parent...
              </>
            ) : (
              <>
                <span className="mr-2">👥</span>
                Add Co-Parent
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
