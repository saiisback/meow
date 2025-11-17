"use client";

import { useState, useEffect } from "react";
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

interface PetInteractionScreenProps {
  pet: Pet;
  onBack: () => void;
  onAction: () => void;
}

export default function PetInteractionScreen({ pet, onBack, onAction }: PetInteractionScreenProps) {
  const [canFeed, setCanFeed] = useState(false);
  const [canShowLove, setCanShowLove] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    checkCooldowns();
  }, [pet]);

  const checkCooldowns = async () => {
    try {
      // Use read-only contract for checking cooldowns (no transaction needed)
      const gameContract = await getCoParentGameContract(true);
      const feed = await gameContract.canFeed(pet.tokenId);
      const love = await gameContract.canShowLove(pet.tokenId);
      setCanFeed(feed);
      setCanShowLove(love);
    } catch (err) {
      console.error("Error checking cooldowns:", err);
    }
  };

  const handleFeed = async () => {
    setLoading(true);
    setError("");
    try {
      const gameContract = await getCoParentGameContract();
      const tx = await gameContract.feedPet(pet.tokenId);
      await tx.wait();
      onAction();
    } catch (err: any) {
      console.error("Feed error:", err);
      setError(err.message || "Failed to feed pet");
    } finally {
      setLoading(false);
    }
  };

  const handleShowLove = async () => {
    setLoading(true);
    setError("");
    try {
      const gameContract = await getCoParentGameContract();
      const tx = await gameContract.showLove(pet.tokenId);
      await tx.wait();
      onAction();
    } catch (err: any) {
      console.error("Show love error:", err);
      setError(err.message || "Failed to show love");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cute-card p-8 max-w-md mx-auto relative overflow-hidden">
      <button
        onClick={onBack}
        className="cute-button bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm font-semibold border-2 border-gray-200 mb-6"
      >
        <span className="mr-2">←</span>
        Back Home
      </button>

      <div className="text-center mb-8">
        <div className="text-9xl mb-4 hover:animate-bounce transition-all duration-300 cursor-pointer">🐱</div>
        <h2 className="text-4xl font-bold mb-3 text-gray-900" style={{fontFamily: 'Fredoka, cursive'}}>
          {pet.name}
        </h2>
        <div className="polkadot-badge">Token ID: {pet.tokenId} 🏷️</div>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <span className="text-lg font-semibold text-gray-700">Happiness Level</span>
          <span className="text-2xl font-bold text-gray-900">{pet.happiness}%</span>
        </div>
        <div className="happiness-bar h-6 relative mb-3">
          <div
            className="happiness-fill h-full"
            style={{ width: `${pet.happiness}%` }}
          ></div>
        </div>
        <div className="text-center">
          {pet.happiness >= 80 ? (
            <div className="text-green-600 font-bold text-lg">😸 Absolutely Delighted!</div>
          ) : pet.happiness >= 60 ? (
            <div className="text-yellow-600 font-bold text-lg">😊 Very Happy!</div>
          ) : pet.happiness >= 40 ? (
            <div className="text-orange-600 font-bold text-lg">😐 Content</div>
          ) : pet.happiness >= 20 ? (
            <div className="text-red-500 font-bold text-lg">😔 Needs Attention</div>
          ) : (
            <div className="text-red-600 font-bold text-lg">😿 Very Sad</div>
          )}
        </div>
      </div>

      <div className="space-y-4 mb-6">
        <button
          onClick={handleFeed}
          disabled={!canFeed || loading}
          className="w-full cute-button cute-success py-4 px-6 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed relative"
        >
          <span className="mr-3 text-xl">🍽️</span>
          <span>{loading ? "Feeding..." : "Feed Your Pet"}</span>
          {!canFeed && <div className="absolute top-1 right-3 text-xs">⏰</div>}
        </button>

        <button
          onClick={handleShowLove}
          disabled={!canShowLove || loading}
          className="w-full cute-button polkadot-primary py-4 px-6 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed relative"
        >
          <span className="mr-3 text-xl">💝</span>
          <span>{loading ? "Showing Love..." : "Show Love & Affection"}</span>
          {!canShowLove && <div className="absolute top-1 right-3 text-xs">⏰</div>}
        </button>
      </div>

      {(!canFeed || !canShowLove) && (
        <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-4 mb-6">
          <h4 className="font-semibold text-purple-800 mb-2">⏰ Cooldown Info</h4>
          {!canFeed && (
            <p className="text-sm text-purple-700 mb-1">
              🍽️ Feed available in: 1 minute
            </p>
          )}
          {!canShowLove && (
            <p className="text-sm text-purple-700">
              💝 Love available in: 30 seconds
            </p>
          )}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-6">
          <div className="flex items-center gap-2">
            <span>❌</span>
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-2xl p-4 border-2 border-gray-100">
        <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <span>👥</span>
          Co-Parents
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="polkadot-badge">Parent 1</span>
            <code className="bg-white px-2 py-1 rounded font-mono text-xs">
              {pet.parent1.slice(0, 6)}...{pet.parent1.slice(-4)}
            </code>
          </div>
          {pet.parent2 !== "0x0000000000000000000000000000000000000000" && (
            <div className="flex items-center gap-2">
              <span className="polkadot-badge">Parent 2</span>
              <code className="bg-white px-2 py-1 rounded font-mono text-xs">
                {pet.parent2.slice(0, 6)}...{pet.parent2.slice(-4)}
              </code>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
