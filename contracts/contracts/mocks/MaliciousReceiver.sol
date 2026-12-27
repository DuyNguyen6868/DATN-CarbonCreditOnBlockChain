// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import {CarbonPool} from "../CarbonPool.sol";

/**
 * @title MaliciousReceiver
 * @notice CHỈ DÙNG CHO KIỂM THỬ, không triển khai. Ví nhận là hợp đồng, lợi dụng onERC721Received để gọi ngược
 *         (reentrancy) vào CarbonCreditNFT hoặc CarbonPool khi đang nhận NFT.
 */
contract MaliciousReceiver is IERC721Receiver {
    enum Mode {
        None,
        ForwardNft, // chuyển NFT đi ngay trong lúc mint
        ReenterRedeem, // gọi lại redeem trong lúc đang redeem
        ReenterRetire, // gọi lại retire trong lúc đang redeem
        DepositBack // nạp lại chính NFT vừa rút vào pool
    }

    IERC721 public immutable nft;
    CarbonPool public immutable pool;
    Mode public mode;
    address public accomplice;
    uint256 public targetId;

    constructor(IERC721 nft_, CarbonPool pool_) {
        nft = nft_;
        pool = pool_;
    }

    function arm(Mode mode_, address accomplice_, uint256 targetId_) external {
        mode = mode_;
        accomplice = accomplice_;
        targetId = targetId_;
    }

    function redeem(uint256 tokenId) external {
        pool.redeem(tokenId);
    }

    function onERC721Received(address, address, uint256 tokenId, bytes calldata) external override returns (bytes4) {
        Mode m = mode;
        mode = Mode.None;
        if (m == Mode.ForwardNft) nft.transferFrom(address(this), accomplice, tokenId);
        else if (m == Mode.ReenterRedeem) pool.redeem(targetId);
        else if (m == Mode.ReenterRetire) pool.retire(targetId, 1, "attacker", "");
        else if (m == Mode.DepositBack) nft.safeTransferFrom(address(this), address(pool), tokenId);
        return IERC721Receiver.onERC721Received.selector;
    }
}
