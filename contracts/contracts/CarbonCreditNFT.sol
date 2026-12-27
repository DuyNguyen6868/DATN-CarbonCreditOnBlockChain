// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {
    AccessControlDefaultAdminRules
} from "@openzeppelin/contracts/access/extensions/AccessControlDefaultAdminRules.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title CarbonCreditNFT
 * @notice Mỗi NFT (ERC-721) đại diện cho một lô tín chỉ các-bon (Unit theo CAD Trust V2.0):
 *         một dãy số sê-ri liên tục của một dự án trong một năm giảm phát thải (vintage).
 *         1 sê-ri = 1 tCO2e.
 *
 * Ba điểm chặn tính toán kép trong hợp đồng này:
 *  (1) Phát hành kép: dãy sê-ri của cùng (projectId, vintage) phải tăng dần, không chồng lấn;
 *      mã băm báo cáo thẩm định (documentHash) chỉ được dùng cho một lần cấp.
 *  (2) Sử dụng kép: phần đã hủy bị trừ khỏi lô; lô hủy hết thì NFT bị đốt, không chuyển được nữa.
 *  (3) Tuyên bố kép (trong phạm vi hệ thống): mỗi lần hủy sinh một chứng nhận ghi rõ dãy sê-ri
 *      đã hủy và người thụ hưởng, ai cũng tra cứu được.
 *
 * Giảm thiệt hại khi một khóa bị lộ:
 *  - Quyền quản trị (DEFAULT_ADMIN_ROLE) chỉ có một ví giữ và chỉ chuyển được qua hai bước có thời gian chờ.
 *  - Mỗi ví phát hành có hạn mức mint theo ngày (dailyMintLimit).
 *  - Ví trực sự cố (PAUSER_ROLE) dừng được hợp đồng ngay, nhưng chỉ ví quản trị mới mở lại được.
 */
contract CarbonCreditNFT is ERC721URIStorage, AccessControlDefaultAdminRules, Pausable {
    /// @notice Cơ quan quản lý (mỗi tỉnh/đơn vị một ví): được phép phát hành (mint) lô tín chỉ.
    ///         VVB chỉ thẩm định, phê duyệt off-chain nên không có vai trò on-chain.
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    /// @notice Hợp đồng trung gian (pool) được hủy tín chỉ thay mặt người dùng.
    bytes32 public constant RETIREMENT_AGENT_ROLE = keccak256("RETIREMENT_AGENT_ROLE");
    /// @notice Ví trực sự cố: được tạm dừng hợp đồng, không được mở lại.
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    /// @notice Độ dài tối đa (tính theo byte) của các chuỗi ghi lên chuỗi. Không giới hạn thì người dùng có thể
    ///         nhét dữ liệu rất lớn vào sự kiện và làm hỏng các hệ thống đọc sự kiện.
    uint256 public constant MAX_PROJECT_ID_LENGTH = 100;
    uint256 public constant MAX_BENEFICIARY_LENGTH = 255;
    uint256 public constant MAX_REASON_LENGTH = 500;
    uint256 public constant MAX_URI_LENGTH = 500;

    struct CreditBatch {
        string projectId; // mã dự án trên hệ thống đăng ký gốc (CAD Trust: Project.projectId)
        uint16 vintage; // năm thực hiện giảm phát thải
        uint256 serialFrom; // sê-ri đầu (bao gồm)
        uint256 quantity; // tổng số tCO2e của lô khi cấp
        uint256 retired; // số tCO2e đã hủy (luôn hủy từ đầu dãy sê-ri còn lại)
        bytes32 documentHash; // keccak256 của báo cáo thẩm định lưu off-chain
        address issuer; // ví cơ quan quản lý đã mint
        uint64 issuedAt;
    }

    struct RetirementCertificate {
        uint256 tokenId;
        uint256 serialFrom;
        uint256 serialTo; // bao gồm
        uint256 amount;
        address retiree; // người thực hiện hủy (người đốt token)
        string beneficiary; // tổ chức được ghi nhận bù trừ phát thải
        string reason;
        uint64 retiredAt;
    }

    uint256 private _nextTokenId = 1;
    mapping(uint256 => CreditBatch) private _batches;
    RetirementCertificate[] private _certificates;

    /// keccak256(projectId, vintage) => sê-ri nhỏ nhất còn được phép cấp
    mapping(bytes32 => uint256) public nextAvailableSerial;
    /// documentHash => đã dùng để cấp hay chưa
    mapping(bytes32 => bool) public documentUsed;

    /// @notice Số tCO2e tối đa mỗi ví phát hành được mint trong một ngày (UTC).
    uint256 public dailyMintLimit = 1_000_000;
    /// ví phát hành => ngày (block.timestamp / 1 days) => số tCO2e đã mint
    mapping(address => mapping(uint256 => uint256)) private _mintedOnDay;

    event CreditMinted(
        uint256 indexed tokenId,
        address indexed to,
        address indexed issuer,
        string projectId,
        uint16 vintage,
        uint256 serialFrom,
        uint256 serialTo,
        uint256 quantity,
        bytes32 documentHash
    );

    event CreditRetired(
        uint256 indexed certificateId,
        uint256 indexed tokenId,
        address indexed retiree,
        uint256 amount,
        uint256 serialFrom,
        uint256 serialTo,
        string beneficiary,
        string reason
    );

    event DailyMintLimitChanged(uint256 oldLimit, uint256 newLimit);

    error InvalidQuantity();
    error InvalidDocumentHash();
    error StringTooLong(uint256 length, uint256 maxLength);
    error DailyMintLimitExceeded(uint256 requested, uint256 available);
    error SerialOverlap(uint256 serialFrom, uint256 nextAvailable);
    error DocumentAlreadyUsed(bytes32 documentHash);
    error EmptyBeneficiary();
    error NotOwnerNorApproved(address caller, uint256 tokenId);
    error ExceedsRemaining(uint256 requested, uint256 remaining);
    error NonexistentBatch(uint256 tokenId);

    /// @param adminDelay Thời gian chờ (giây) giữa hai bước chuyển quyền quản trị.
    /// @param admin Ví quản trị ban đầu; đồng thời là ví trực sự cố đầu tiên.
    constructor(uint48 adminDelay, address admin)
        ERC721("Carbon Credit Batch", "CCB")
        AccessControlDefaultAdminRules(adminDelay, admin)
    {
        _grantRole(PAUSER_ROLE, admin);
    }

    // ------------------------------------------------------------------
    // Phát hành
    // ------------------------------------------------------------------

    /**
     * @notice Cơ quan quản lý phát hành một lô tín chỉ sau khi VVB đã thẩm định, phê duyệt hồ sơ off-chain.
     * @param to Ví của chủ dự án nhận lô tín chỉ.
     * @param serialFrom Sê-ri đầu của lô; dãy cấp ra là [serialFrom, serialFrom + quantity - 1].
     * @param uri URI tệp metadata JSON (IPFS hoặc HTTP).
     */
    function mintBatch(
        address to,
        string calldata projectId,
        uint16 vintage,
        uint256 serialFrom,
        uint256 quantity,
        bytes32 documentHash,
        string calldata uri
    ) external onlyRole(ISSUER_ROLE) whenNotPaused returns (uint256 tokenId) {
        if (quantity == 0) revert InvalidQuantity();
        if (documentHash == bytes32(0)) revert InvalidDocumentHash();
        if (documentUsed[documentHash]) revert DocumentAlreadyUsed(documentHash);
        _requireLength(projectId, MAX_PROJECT_ID_LENGTH);
        _requireLength(uri, MAX_URI_LENGTH);

        documentUsed[documentHash] = true;
        _reserveSerials(projectId, vintage, serialFrom, quantity);
        _consumeDailyLimit(quantity);

        tokenId = _nextTokenId++;
        _batches[tokenId] = CreditBatch({
            projectId: projectId,
            vintage: vintage,
            serialFrom: serialFrom,
            quantity: quantity,
            retired: 0,
            documentHash: documentHash,
            issuer: msg.sender,
            issuedAt: uint64(block.timestamp)
        });

        // _safeMint gọi onERC721Received của ví nhận nếu ví đó là hợp đồng, nên phải đứng cuối cùng: ví nhận có thể
        // chuyển hoặc hủy lô ngay trong lời gọi này, và CreditMinted phải có trước các sự kiện đó.
        _setTokenURI(tokenId, uri);
        _emitMinted(tokenId, to);
        _safeMint(to, tokenId);
    }

    /// Giữ chỗ dãy sê-ri [serialFrom, serialFrom + quantity - 1] cho lô mới; từ chối nếu chồng lên lô đã cấp.
    function _reserveSerials(string calldata projectId, uint16 vintage, uint256 serialFrom, uint256 quantity) private {
        bytes32 key = seriesKey(projectId, vintage);
        uint256 nextSerial = nextAvailableSerial[key];
        if (serialFrom < nextSerial || serialFrom == 0) revert SerialOverlap(serialFrom, nextSerial);
        nextAvailableSerial[key] = serialFrom + quantity;
    }

    /// Trừ vào hạn mức mint trong ngày của ví đang gọi.
    function _consumeDailyLimit(uint256 quantity) private {
        uint256 available = remainingDailyMint(msg.sender);
        if (quantity > available) revert DailyMintLimitExceeded(quantity, available);
        _mintedOnDay[msg.sender][block.timestamp / 1 days] += quantity;
    }

    function _requireLength(string calldata value, uint256 maxLength) private pure {
        if (bytes(value).length > maxLength) revert StringTooLong(bytes(value).length, maxLength);
    }

    /// Tách riêng để tránh lỗi "stack too deep" khi phát sự kiện nhiều tham số.
    function _emitMinted(uint256 tokenId, address to) private {
        CreditBatch storage b = _batches[tokenId];
        emit CreditMinted(
            tokenId,
            to,
            b.issuer,
            b.projectId,
            b.vintage,
            b.serialFrom,
            b.serialFrom + b.quantity - 1,
            b.quantity,
            b.documentHash
        );
    }

    // ------------------------------------------------------------------
    // Hủy tín chỉ (retire)
    // ------------------------------------------------------------------

    /// @notice Chủ sở hữu (hoặc người được ủy quyền) hủy `amount` tCO2e từ lô `tokenId`.
    function retire(uint256 tokenId, uint256 amount, string calldata beneficiary, string calldata reason)
        external
        whenNotPaused
        returns (uint256)
    {
        address holder = _requireOwned(tokenId);
        if (!_isAuthorized(holder, msg.sender, tokenId)) revert NotOwnerNorApproved(msg.sender, tokenId);
        return _retire(tokenId, amount, msg.sender, beneficiary, reason);
    }

    /**
     * @notice Pool đang giữ NFT hủy tín chỉ thay mặt `retiree` (người đã đốt token ERC-20 tương ứng).
     *         Chỉ hợp đồng có RETIREMENT_AGENT_ROLE và đang sở hữu NFT mới gọi được.
     */
    function retireFor(
        address retiree,
        uint256 tokenId,
        uint256 amount,
        string calldata beneficiary,
        string calldata reason
    ) external onlyRole(RETIREMENT_AGENT_ROLE) whenNotPaused returns (uint256) {
        if (_requireOwned(tokenId) != msg.sender) revert NotOwnerNorApproved(msg.sender, tokenId);
        return _retire(tokenId, amount, retiree, beneficiary, reason);
    }

    function _retire(
        uint256 tokenId,
        uint256 amount,
        address retiree,
        string calldata beneficiary,
        string calldata reason
    ) private returns (uint256 certificateId) {
        if (amount == 0) revert InvalidQuantity();
        if (bytes(beneficiary).length == 0) revert EmptyBeneficiary();
        _requireLength(beneficiary, MAX_BENEFICIARY_LENGTH);
        _requireLength(reason, MAX_REASON_LENGTH);

        CreditBatch storage b = _batches[tokenId];
        uint256 remaining = b.quantity - b.retired;
        if (amount > remaining) revert ExceedsRemaining(amount, remaining);

        uint256 serialFrom = b.serialFrom + b.retired;
        uint256 serialTo = serialFrom + amount - 1;
        b.retired += amount;

        certificateId = _certificates.length;
        _certificates.push(
            RetirementCertificate({
                tokenId: tokenId,
                serialFrom: serialFrom,
                serialTo: serialTo,
                amount: amount,
                retiree: retiree,
                beneficiary: beneficiary,
                reason: reason,
                retiredAt: uint64(block.timestamp)
            })
        );

        emit CreditRetired(certificateId, tokenId, retiree, amount, serialFrom, serialTo, beneficiary, reason);

        // Lô đã hủy hết: đốt NFT để không thể chuyển nhượng hay hủy lại.
        if (b.retired == b.quantity) _burn(tokenId);
    }

    // ------------------------------------------------------------------
    // Quản trị
    // ------------------------------------------------------------------

    /// @notice Ví trực sự cố tạm dừng phát hành, chuyển nhượng (cả NFT lẫn PCC) và hủy khi phát hiện sự cố.
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /// @notice Chỉ ví quản trị mở lại hợp đồng, sau khi đã xử lý xong sự cố.
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    /// @notice Đổi hạn mức mint theo ngày của mỗi ví phát hành.
    function setDailyMintLimit(uint256 newLimit) external onlyRole(DEFAULT_ADMIN_ROLE) {
        emit DailyMintLimitChanged(dailyMintLimit, newLimit);
        dailyMintLimit = newLimit;
    }

    // ------------------------------------------------------------------
    // Tra cứu
    // ------------------------------------------------------------------

    /// @notice Số tCO2e ví `issuer` còn được mint trong ngày hôm nay (UTC).
    function remainingDailyMint(address issuer) public view returns (uint256) {
        uint256 used = _mintedOnDay[issuer][block.timestamp / 1 days];
        return used >= dailyMintLimit ? 0 : dailyMintLimit - used;
    }

    function seriesKey(string calldata projectId, uint16 vintage) public pure returns (bytes32) {
        return keccak256(abi.encode(projectId, vintage));
    }

    /// @notice Thông tin lô; vẫn tra cứu được sau khi NFT đã bị đốt do hủy hết.
    function getBatch(uint256 tokenId) external view returns (CreditBatch memory) {
        if (_batches[tokenId].quantity == 0) revert NonexistentBatch(tokenId);
        return _batches[tokenId];
    }

    function remainingOf(uint256 tokenId) external view returns (uint256) {
        CreditBatch storage b = _batches[tokenId];
        return b.quantity - b.retired;
    }

    function getCertificate(uint256 certificateId) external view returns (RetirementCertificate memory) {
        return _certificates[certificateId];
    }

    function totalCertificates() external view returns (uint256) {
        return _certificates.length;
    }

    function totalBatches() external view returns (uint256) {
        return _nextTokenId - 1;
    }

    // ------------------------------------------------------------------
    // Ghi đè bắt buộc
    // ------------------------------------------------------------------

    /// Chặn mọi chuyển nhượng khi hợp đồng đang tạm dừng (đốt NFT khi hủy hết đã kiểm tra ở retire).
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        _requireNotPaused();
        return super._update(to, tokenId, auth);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, AccessControlDefaultAdminRules)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
