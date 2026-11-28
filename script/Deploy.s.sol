// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";

import {IAgentId, Isusu} from "../src/Isusu.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/// @dev Deployment is pinned to BNB Chain mainnet and its verified 18-decimal
///      USDT / Agent ID contracts. Addresses are read from the environment but
///      must match those exact values.
///
///      USDT_ADDRESS        BEP-20 USDT on BSC
///      AGENT_ID_ADDRESS    Agent ID ERC-721
///
///      forge script script/Deploy.s.sol:Deploy --rpc-url $BSC_RPC_URL --broadcast
contract Deploy is Script {
    uint256 internal constant BSC_CHAIN_ID = 56;
    address internal constant USDT = 0x55d398326f99059fF775485246999027B3197955;
    address internal constant AGENT_ID = 0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F;

    function run() external returns (Isusu isusu) {
        address usdt = vm.envAddress("USDT_ADDRESS");
        address agentId = vm.envAddress("AGENT_ID_ADDRESS");

        require(block.chainid == BSC_CHAIN_ID, "wrong chain: expected BSC mainnet");
        require(usdt == USDT, "wrong USDT address");
        require(agentId == AGENT_ID, "wrong Agent ID address");
        require(IERC20Metadata(usdt).decimals() == 18, "wrong USDT decimals");

        vm.startBroadcast();
        isusu = new Isusu(IERC20Metadata(usdt), IAgentId(agentId));
        vm.stopBroadcast();

        require(isusu.SLOTS() == 5, "unexpected seat count");
        require(isusu.ONE_USDT() == 1e18 && isusu.TWO_USDT() == 2e18, "unexpected contributions");

        console2.log("Isusu deployed at", address(isusu));
        console2.log("USDT", usdt);
        console2.log("Agent ID", agentId);
        console2.log("Seats", isusu.SLOTS());
        console2.log("Contributions (USDT): 1, 2");
        console2.log("Rounds and join windows: 1, 3 or 7 days");
    }
}
