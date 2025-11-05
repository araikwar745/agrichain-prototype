// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ProductChain
 * @dev Comprehensive blockchain contract for agricultural supply chain management
 * Tracks products from farm to consumer with immutable records
 */
contract ProductChain {
    struct Product {
        string name;
        string origin;
        uint256 created;
        address manufacturer;
    }

    struct TxEntry {
        string action;
        string data;
        uint256 timestamp;
        address actor;
        string stage;
    }

    struct SupplyChainStage {
        string stageName;
        address currentOwner;
        uint256 timestamp;
        string location;
        string certification;
    }

    // productId => Product details
    mapping(uint256 => Product) public products;
    
    // productId => array of transactions
    mapping(uint256 => TxEntry[]) private history;
    
    // productId => array of supply chain stages
    mapping(uint256 => SupplyChainStage[]) public supplyChain;
    
    // productId => current stage index
    mapping(uint256 => uint256) public currentStage;
    
    // Track if product exists
    mapping(uint256 => bool) public productExists;

    // Events
    event ProductRegistered(uint256 indexed productId, address indexed manufacturer, string name, uint256 timestamp);
    event TransactionRecorded(uint256 indexed productId, string action, string data, uint256 timestamp, address indexed actor, string stage);
    event StageUpdated(uint256 indexed productId, string stageName, address indexed owner, string location, uint256 timestamp);
    event OwnershipTransferred(uint256 indexed productId, address indexed from, address indexed to, string stage);

    /**
     * @dev Register a new product on the blockchain
     */
    function registerProduct(
        uint256 productId,
        string calldata name,
        string calldata origin
    ) external {
        require(!productExists[productId], "Product already exists");
        
        products[productId] = Product({
            name: name,
            origin: origin,
            created: block.timestamp,
            manufacturer: msg.sender
        });
        
        productExists[productId] = true;

        // Initialize with first stage
        supplyChain[productId].push(SupplyChainStage({
            stageName: "Farm",
            currentOwner: msg.sender,
            timestamp: block.timestamp,
            location: origin,
            certification: "ORGANIC"
        }));
        
        currentStage[productId] = 0;

        // Record initial transaction
        history[productId].push(TxEntry({
            action: "REGISTER",
            data: "Product registered on blockchain",
            timestamp: block.timestamp,
            actor: msg.sender,
            stage: "Farm"
        }));

        emit ProductRegistered(productId, msg.sender, name, block.timestamp);
        emit StageUpdated(productId, "Farm", msg.sender, origin, block.timestamp);
    }

    /**
     * @dev Record a transaction for a product (immutable log)
     */
    function recordTransaction(
        uint256 productId,
        string calldata action,
        string calldata data,
        string calldata stage
    ) external {
        require(productExists[productId], "Product does not exist");
        
        TxEntry memory entry = TxEntry({
            action: action,
            data: data,
            timestamp: block.timestamp,
            actor: msg.sender,
            stage: stage
        });
        
        history[productId].push(entry);
        emit TransactionRecorded(productId, action, data, block.timestamp, msg.sender, stage);
    }

    /**
     * @dev Update supply chain stage and transfer ownership
     */
    function updateStage(
        uint256 productId,
        string calldata newStage,
        address newOwner,
        string calldata location,
        string calldata certification
    ) external {
        require(productExists[productId], "Product does not exist");
        
        address previousOwner = supplyChain[productId][currentStage[productId]].currentOwner;
        
        supplyChain[productId].push(SupplyChainStage({
            stageName: newStage,
            currentOwner: newOwner,
            timestamp: block.timestamp,
            location: location,
            certification: certification
        }));
        
        currentStage[productId]++;

        // Record transaction
        history[productId].push(TxEntry({
            action: "STAGE_UPDATE",
            data: string(abi.encodePacked("Stage updated to: ", newStage)),
            timestamp: block.timestamp,
            actor: msg.sender,
            stage: newStage
        }));

        emit StageUpdated(productId, newStage, newOwner, location, block.timestamp);
        emit OwnershipTransferred(productId, previousOwner, newOwner, newStage);
    }

    /**
     * @dev Get product information
     */
    function getProduct(uint256 productId) external view returns (
        string memory name,
        string memory origin,
        uint256 created,
        address manufacturer
    ) {
        require(productExists[productId], "Product does not exist");
        Product storage p = products[productId];
        return (p.name, p.origin, p.created, p.manufacturer);
    }

    /**
     * @dev Get current stage information
     */
    function getCurrentStage(uint256 productId) external view returns (
        string memory stageName,
        address owner,
        uint256 timestamp,
        string memory location,
        string memory certification
    ) {
        require(productExists[productId], "Product does not exist");
        uint256 stageIdx = currentStage[productId];
        SupplyChainStage storage stage = supplyChain[productId][stageIdx];
        return (stage.stageName, stage.currentOwner, stage.timestamp, stage.location, stage.certification);
    }

    /**
     * @dev Get all supply chain stages
     */
    function getAllStages(uint256 productId) external view returns (
        string[] memory stageNames,
        address[] memory owners,
        uint256[] memory timestamps,
        string[] memory locations,
        string[] memory certifications
    ) {
        require(productExists[productId], "Product does not exist");
        uint256 len = supplyChain[productId].length;
        stageNames = new string[](len);
        owners = new address[](len);
        timestamps = new uint256[](len);
        locations = new string[](len);
        certifications = new string[](len);
        
        for (uint i = 0; i < len; i++) {
            SupplyChainStage storage stage = supplyChain[productId][i];
            stageNames[i] = stage.stageName;
            owners[i] = stage.currentOwner;
            timestamps[i] = stage.timestamp;
            locations[i] = stage.location;
            certifications[i] = stage.certification;
        }
        
        return (stageNames, owners, timestamps, locations, certifications);
    }

    /**
     * @dev Return the number of history entries for a product
     */
    function getHistoryCount(uint256 productId) external view returns (uint256) {
        return history[productId].length;
    }

    /**
     * @dev Return a single history entry by index
     */
    function getHistoryEntry(uint256 productId, uint256 index) external view returns (
        string memory action,
        string memory data,
        uint256 timestamp,
        address actor,
        string memory stage
    ) {
        require(index < history[productId].length, "Index out of bounds");
        TxEntry storage e = history[productId][index];
        return (e.action, e.data, e.timestamp, e.actor, e.stage);
    }

    /**
     * @dev Return all history entries
     */
    function getAllHistory(uint256 productId) external view returns (
        string[] memory actions,
        string[] memory datas,
        uint256[] memory timestamps,
        address[] memory actors,
        string[] memory stages
    ) {
        uint256 len = history[productId].length;
        actions = new string[](len);
        datas = new string[](len);
        timestamps = new uint256[](len);
        actors = new address[](len);
        stages = new string[](len);
        
        for (uint i = 0; i < len; i++) {
            TxEntry storage e = history[productId][i];
            actions[i] = e.action;
            datas[i] = e.data;
            timestamps[i] = e.timestamp;
            actors[i] = e.actor;
            stages[i] = e.stage;
        }
        
        return (actions, datas, timestamps, actors, stages);
    }
}
