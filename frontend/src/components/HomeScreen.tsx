"use client";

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

import { getCoParentGameContract } from "@/utils/web3";
import { useState } from "react";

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
    <div className="space-y-6">
      <div className="cute-card p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 text-6xl opacity-10 pointer-events-none">🐾</div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Fredoka, cursive'}}>
              My Pets 🐱
            </h2>
            <p className="text-gray-600">Take care of your virtual companions together</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onRegister}
              className="cute-button cute-success px-5 py-3 font-semibold text-sm"
            >
              <span className="mr-2">✨</span>
              Register Pet
            </button>
            <button
              onClick={onAddParent}
              className="cute-button cute-info px-5 py-3 font-semibold text-sm"
            >
              <span className="mr-2">👥</span>
              Add Parent
            </button>
            <button
              onClick={onRefresh}
              className="cute-button cute-refresh px-4 py-3 font-semibold text-sm"
            >
              <span className="inline-block animate-spin mr-1">🔄</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4 animate-bounce">🐱</div>
            <p className="text-xl font-semibold text-gray-700" style={{fontFamily: 'Fredoka, cursive'}}>
              Loading your pets...
            </p>
            <div className="mt-4 flex justify-center gap-1">
              <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        ) : unregisteredNFTs.length > 0 ? (
          <div className="mb-8 p-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl">
            <h3 className="text-xl font-bold text-orange-800 mb-3" style={{fontFamily: 'Fredoka, cursive'}}>
              🎉 Unregistered Pets Found!
            </h3>
            <p className="text-orange-700 mb-4">You have pets that aren't registered for co-parenting yet:</p>
            <div className="space-y-3">
              {unregisteredNFTs.map((nft) => (
                <div key={nft.tokenId} className="flex items-center justify-between bg-white p-4 rounded-xl border border-orange-200">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🐱</div>
                    <div>
                      <div className="font-semibold text-gray-800">{nft.name}</div>
                      <div className="text-sm text-gray-600">Token ID: {nft.tokenId}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const coParent = prompt("Enter co-parent wallet address:");
                      if (coParent) handleQuickRegister(nft.tokenId, coParent);
                    }}
                    disabled={registering === nft.tokenId}
                    className="cute-button polkadot-primary px-4 py-2 text-sm font-semibold disabled:opacity-50"
                  >
                    {registering === nft.tokenId ? "Registering..." : "Register Now! 💝"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {userPets.length === 0 && unregisteredNFTs.length === 0 && !loading ? (
          <div className="text-center py-16">
            <div className="text-8xl mb-6 opacity-50">🐾</div>
            <h3 className="text-2xl font-bold text-gray-700 mb-3" style={{fontFamily: 'Fredoka, cursive'}}>
              No pets yet!
            </h3>
            <p className="text-gray-600 mb-6 text-lg">
              Register your first pet to start your co-parenting journey
            </p>
            <button
              onClick={onRegister}
              className="cute-button polkadot-primary px-8 py-4 text-lg font-bold"
            >
              <span className="mr-2">✨</span>
              Create Your First Pet
            </button>
          </div>
        ) : userPets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userPets.map((pet) => (
              <div
                key={pet.tokenId}
                onClick={() => onSelectPet(pet)}
                className="pet-card p-6 cursor-pointer relative"
              >
                <div className="text-center">
                  <div className="text-7xl mb-4 hover:animate-bounce transition-all duration-300">🐱</div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3" style={{fontFamily: 'Fredoka, cursive'}}>
                    {pet.name}
                  </h3>
                  
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-700">Happiness</span>
                      <span className="text-lg font-bold text-gray-900">{pet.happiness}%</span>
                    </div>
                    <div className="happiness-bar h-4 relative">
                      <div
                        className="happiness-fill h-full"
                        style={{ width: `${pet.happiness}%` }}
                      ></div>
                    </div>
                    <div className="mt-2 text-center">
                      {pet.happiness >= 80 ? (
                        <span className="text-green-600 font-semibold">😸 Very Happy!</span>
                      ) : pet.happiness >= 50 ? (
                        <span className="text-yellow-600 font-semibold">😊 Happy</span>
                      ) : pet.happiness >= 20 ? (
                        <span className="text-orange-600 font-semibold">😐 Okay</span>
                      ) : (
                        <span className="text-red-600 font-semibold">😿 Needs Love</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="polkadot-badge">
                    ID: {pet.tokenId} 🏷️
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
