// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/SPORT.sol";

contract DeploySport is Script {
    function run() external {
        // Llave privada de la Cuenta 0 de Anvil (Admin Supremo)
        uint256 deployerPrivateKey = 0x981199ed656be8a0b8f6bde68a66716cbf051a68cb5a730d647dbbe2a023b345;
        
        // Le indicamos a Foundry que use esta llave para firmar la transacción
        vm.startBroadcast(deployerPrivateKey);

        // Direcciones públicas de la Cuenta 1 y 2 de Anvil (Jueces)
        address juez1 = 0x7FF250d8D3f9F106e917713e3773e1BAC7deB52C;
        address juez2 = 0x2422Bf851FA571c16c52fACC8E21276C3621E23B;

        // Desplegamos el contrato pasando los jueces como argumentos
        new SportChain(juez1, juez2);

        vm.stopBroadcast();
    }
}