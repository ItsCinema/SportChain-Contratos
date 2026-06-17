"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "../config"; 

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function Jueces() {
  const [idEvento, setIdEvento] = useState("");
  const [podio, setPodio] = useState({ oro: "", plata: "", bronce: "" });
  const [estado, setEstado] = useState("");

  const finalizarCompetencia = async () => {
    try {
      if (!idEvento || !podio.oro || !podio.plata || !podio.bronce) {
        setEstado("🚨 Faltan datos. Ingresa el ID y las tres direcciones del podio.");
        return;
      }

      if (!ethers.isAddress(podio.oro) || !ethers.isAddress(podio.plata) || !ethers.isAddress(podio.bronce)) {
        setEstado("🚨 Una o más direcciones no tienen el formato correcto (0x...).");
        return;
      }

      if (!window.ethereum) {
        setEstado("🦊 ¡MetaMask no está instalado!");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      setEstado("📝 Confirma el dictamen oficial en MetaMask...");

      const transaccion = await contrato.finalizarEvento(idEvento, [
        podio.oro,
        podio.plata,
        podio.bronce
      ]);

      setEstado("⚙️ Registrando el podio inmutable en la blockchain...");
      
      await transaccion.wait();

      setEstado("🏆 ¡Evento finalizado exitosamente! El podio ya es público.");
      
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error: " + (error.shortMessage || "La transacción falló. ¿Estás conectado con una cuenta de Juez?"));
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-8 relative">
      
      {/* --- LOGO INSTITUCIONAL FIJO --- */}
      <div className="absolute top-0 left-0 p-6 md:p-8 flex items-center gap-3">
        <img 
          src="uai.png" 
          alt="Logo UAI" 
          className="h-20 w-auto object-contain brightness-0 invert" 
        />
        <h1 className="text-3xl font-black tracking-tighter border-l border-green-900/50 pl-3">
          <span className="text-green-500">SportChain - Jueces</span>
        </h1>
      </div>
      {/* ------------------------------- */}

      <div className="bg-gray-900 border border-green-900/40 p-8 rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.05)] w-full max-w-lg mt-12 md:mt-0">
        <div className="flex items-center gap-3 mb-2 justify-center md:justify-start">
          <span className="text-3xl">⚖️</span>
          <h2 className="text-3xl font-bold text-green-400">Panel de Jueces</h2>
        </div>
        <p className="text-gray-400 mb-6 text-center md:text-left text-sm mt-1">
          Determina los ganadores y cierra oficialmente un evento activo.
        </p>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              ID del Evento a Finalizar
            </label>
            <input
              type="number"
              placeholder="Ej: 1"
              value={idEvento}
              onChange={(e) => setIdEvento(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
            />
          </div>

          <div className="pt-4 border-t border-gray-800">
            <h3 className="text-sm font-bold text-gray-300 mb-4 uppercase tracking-wider">PODIO OFICIAL DEL EVENTO</h3>
            
            <div className="space-y-3">
              {/* Oro */}
              <div className="flex items-center gap-3">
                <span className="text-2xl drop-shadow-md">🥇</span>
                <input
                  type="text"
                  placeholder="Dirección 1° Lugar (0x...)"
                  value={podio.oro}
                  onChange={(e) => setPodio({ ...podio, oro: e.target.value })}
                  className="w-full bg-gray-800/50 border border-yellow-600/30 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-yellow-500 transition-colors"
                />
              </div>

              {/* Plata */}
              <div className="flex items-center gap-3">
                <span className="text-2xl drop-shadow-md">🥈</span>
                <input
                  type="text"
                  placeholder="Dirección 2° Lugar (0x...)"
                  value={podio.plata}
                  onChange={(e) => setPodio({ ...podio, plata: e.target.value })}
                  className="w-full bg-gray-800/50 border border-gray-400/30 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-gray-300 transition-colors"
                />
              </div>

              {/* Bronce */}
              <div className="flex items-center gap-3">
                <span className="text-2xl drop-shadow-md">🥉</span>
                <input
                  type="text"
                  placeholder="Dirección 3° Lugar (0x...)"
                  value={podio.bronce}
                  onChange={(e) => setPodio({ ...podio, bronce: e.target.value })}
                  className="w-full bg-gray-800/50 border border-amber-700/30 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-amber-600 transition-colors"
                />
              </div>
            </div>
          </div>

          <button
            onClick={finalizarCompetencia}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded-lg transition-colors mt-6 shadow-lg shadow-green-900/20"
          >
            Sellar Resultados del Evento
          </button>
        </div>

        {estado && (
          <div className={`mt-6 p-4 rounded-lg border text-sm text-center font-medium ${
            estado.includes("❌") || estado.includes("🚨") 
              ? "bg-red-950/40 border-red-900 text-red-400" 
              : "bg-gray-800 border-green-900/50 text-green-300"
          }`}>
            {estado}
          </div>
        )}
      </div>
    </div>
  );
}