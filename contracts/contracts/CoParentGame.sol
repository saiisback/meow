// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./PetNFT.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CoParentGame
 * @dev Main game contract managing co-parenting, pet interactions, and happiness
 */
contract CoParentGame is Ownable {
    PetNFT public petNFT;
    
    // Pet data structure
    struct PetData {
        uint256 tokenId;
        address parent1;
        address parent2;
        uint256 happiness; // 0-100
        uint256 lastFed;
        uint256 lastLoved;
        bool exists;
    }
    
    // Mapping from token ID to pet data
    mapping(uint256 => PetData) public pets;
    
    // Mapping from address to their pet token IDs
    mapping(address => uint256[]) public userPets;
    
    // Cooldown periods (in seconds) - REDUCED FOR TESTING
    uint256 public constant FEED_COOLDOWN = 60; // 1 minute (was 1 hour)
    uint256 public constant LOVE_COOLDOWN = 30; // 30 seconds (was 30 minutes)
    
    // Happiness changes
    uint256 public constant FEED_HAPPINESS = 10;
    uint256 public constant LOVE_HAPPINESS = 5;
    uint256 public constant HAPPINESS_DECAY = 1; // per hour
    
    event PetRegistered(uint256 indexed tokenId, address indexed parent1, address indexed parent2);
    event ParentAdded(uint256 indexed tokenId, address indexed newParent);
    event PetFed(uint256 indexed tokenId, address indexed feeder, uint256 newHappiness);
    event PetLoved(uint256 indexed tokenId, address indexed lover, uint256 newHappiness);
    
    constructor(address _petNFTAddress) Ownable(msg.sender) {
        petNFT = PetNFT(_petNFTAddress);
    }
    
    /**
     * @dev Register a pet with two co-parents
     * @param tokenId The NFT token ID
     * @param parent2 The second parent address
     */
    function registerPet(uint256 tokenId, address parent2) public {
        require(petNFT.ownerOf(tokenId) == msg.sender, "Not the pet owner");
        require(!pets[tokenId].exists, "Pet already registered");
        require(parent2 != address(0), "Invalid parent address");
        require(parent2 != msg.sender, "Cannot be your own co-parent");
        
        pets[tokenId] = PetData({
            tokenId: tokenId,
            parent1: msg.sender,
            parent2: parent2,
            happiness: 50, // Start at 50%
            lastFed: 0,
            lastLoved: 0,
            exists: true
        });
        
        userPets[msg.sender].push(tokenId);
        userPets[parent2].push(tokenId);
        
        emit PetRegistered(tokenId, msg.sender, parent2);
    }
    
    /**
     * @dev Add another parent to an existing pet
     * @param tokenId The NFT token ID
     * @param newParent The new parent address
     */
    function addParent(uint256 tokenId, address newParent) public {
        require(pets[tokenId].exists, "Pet not registered");
        require(
            pets[tokenId].parent1 == msg.sender || pets[tokenId].parent2 == msg.sender,
            "Not a registered parent"
        );
        require(newParent != address(0), "Invalid parent address");
        require(pets[tokenId].parent2 == address(0), "Co-parent already exists");
        
        pets[tokenId].parent2 = newParent;
        userPets[newParent].push(tokenId);
        
        emit ParentAdded(tokenId, newParent);
    }
    
    /**
     * @dev Feed the pet (increases happiness)
     */
    function feedPet(uint256 tokenId) public {
        require(pets[tokenId].exists, "Pet not registered");
        require(
            pets[tokenId].parent1 == msg.sender || pets[tokenId].parent2 == msg.sender,
            "Not a registered parent"
        );
        require(
            block.timestamp >= pets[tokenId].lastFed + FEED_COOLDOWN,
            "Feed cooldown not expired"
        );
        
        updateHappiness(tokenId);
        pets[tokenId].lastFed = block.timestamp;
        
        if (pets[tokenId].happiness < 100) {
            pets[tokenId].happiness = pets[tokenId].happiness + FEED_HAPPINESS > 100 
                ? 100 
                : pets[tokenId].happiness + FEED_HAPPINESS;
        }
        
        emit PetFed(tokenId, msg.sender, pets[tokenId].happiness);
    }
    
    /**
     * @dev Show love to the pet (increases happiness)
     */
    function showLove(uint256 tokenId) public {
        require(pets[tokenId].exists, "Pet not registered");
        require(
            pets[tokenId].parent1 == msg.sender || pets[tokenId].parent2 == msg.sender,
            "Not a registered parent"
        );
        require(
            block.timestamp >= pets[tokenId].lastLoved + LOVE_COOLDOWN,
            "Love cooldown not expired"
        );
        
        updateHappiness(tokenId);
        pets[tokenId].lastLoved = block.timestamp;
        
        if (pets[tokenId].happiness < 100) {
            pets[tokenId].happiness = pets[tokenId].happiness + LOVE_HAPPINESS > 100 
                ? 100 
                : pets[tokenId].happiness + LOVE_HAPPINESS;
        }
        
        emit PetLoved(tokenId, msg.sender, pets[tokenId].happiness);
    }
    
    /**
     * @dev Update happiness based on time decay
     */
    function updateHappiness(uint256 tokenId) internal {
        PetData storage pet = pets[tokenId];
        uint256 hoursPassed = (block.timestamp - pet.lastFed) / 3600;
        
        if (hoursPassed > 0 && pet.happiness > 0) {
            uint256 decay = hoursPassed * HAPPINESS_DECAY;
            pet.happiness = decay >= pet.happiness ? 0 : pet.happiness - decay;
        }
    }
    
    /**
     * @dev Get pet data
     */
    function getPetData(uint256 tokenId) public view returns (PetData memory) {
        require(pets[tokenId].exists, "Pet not registered");
        PetData memory pet = pets[tokenId];
        
        // Calculate current happiness with decay
        uint256 hoursPassed = (block.timestamp - pet.lastFed) / 3600;
        if (hoursPassed > 0 && pet.happiness > 0) {
            uint256 decay = hoursPassed * HAPPINESS_DECAY;
            pet.happiness = decay >= pet.happiness ? 0 : pet.happiness - decay;
        }
        
        return pet;
    }
    
    /**
     * @dev Get user's pets
     */
    function getUserPets(address user) public view returns (uint256[] memory) {
        return userPets[user];
    }
    
    /**
     * @dev Check if user can feed
     */
    function canFeed(uint256 tokenId) public view returns (bool) {
        if (!pets[tokenId].exists) return false;
        return block.timestamp >= pets[tokenId].lastFed + FEED_COOLDOWN;
    }
    
    /**
     * @dev Check if user can show love
     */
    function canShowLove(uint256 tokenId) public view returns (bool) {
        if (!pets[tokenId].exists) return false;
        return block.timestamp >= pets[tokenId].lastLoved + LOVE_COOLDOWN;
    }
}

