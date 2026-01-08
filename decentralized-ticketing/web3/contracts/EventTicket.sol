// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract EventTicket is ERC721, Ownable {
    // REPLACED Counters.sol with a simple integer (OZ v5 standard)
    uint256 private _nextTokenId;

    event TicketMinted(address indexed owner, uint256 tokenId, uint256 eventId);

    constructor() ERC721("DecentralizedTicket", "DTIX") Ownable(msg.sender) {}

    // Soulbound Logic: Block transfers
    // We override _update (new in OZ 5.0) to prevent movement
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = super._update(to, tokenId, auth);
        
        // If 'from' is not 0 (not minting) AND 'to' is not 0 (not burning), it's a transfer.
        // We revert to block it.
        if (from != address(0) && to != address(0)) {
            revert("Soulbound: Ticket is not transferable");
        }
        return from;
    }

    function mintTicket(address to, uint256 eventId) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        emit TicketMinted(to, tokenId, eventId);
    }
}