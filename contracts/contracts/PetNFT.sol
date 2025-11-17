// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title PetNFT
 * @dev ERC-721 contract for creating pet NFTs in the co-parent game
 */
contract PetNFT is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIds;
    
    // Mapping from token ID to pet metadata
    mapping(uint256 => string) private _petNames;
    mapping(uint256 => uint256) private _petBirthTime;
    
    event PetCreated(uint256 indexed tokenId, address indexed owner, string name);
    
    constructor() ERC721("DotMeow Pet", "DMPET") Ownable(msg.sender) {}
    
    /**
     * @dev Mint a new pet NFT
     * @param to Address to mint the NFT to
     * @param name Name of the pet
     * @param tokenURI URI for the pet's metadata
     */
    function mintPet(address to, string memory name, string memory tokenURI) public onlyOwner returns (uint256) {
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        _mint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        _petNames[newTokenId] = name;
        _petBirthTime[newTokenId] = block.timestamp;
        
        emit PetCreated(newTokenId, to, name);
        
        return newTokenId;
    }
    
    /**
     * @dev Get pet name
     */
    function getPetName(uint256 tokenId) public view returns (string memory) {
        return _petNames[tokenId];
    }
    
    /**
     * @dev Get pet birth time
     */
    function getPetBirthTime(uint256 tokenId) public view returns (uint256) {
        return _petBirthTime[tokenId];
    }
    
    /**
     * @dev Get total number of pets minted
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIds.current();
    }
}

