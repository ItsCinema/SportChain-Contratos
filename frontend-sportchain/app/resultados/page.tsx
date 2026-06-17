"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "../config";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function Resultados() {
  const [idBusqueda, setIdBusqueda] = useState("");
  const [estado, setEstado] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [podioOficial, setPodioOficial] = useState<string[] | null>(null);

  const consultarResultados = async () => {
    try {
      setEstado("");
      setPodioOficial(null);

      if (!idBusqueda || Number(idBusqueda) <= 0) {
        setEstado("🚨 Ingresa un ID de evento válido.");
        return;
      }

      if (!window.ethereum) {
        setEstado("🦊 MetaMask es necesario como puente para leer la red Sepolia.");
        return;
      }

      setBuscando(true);

      const provider = new ethers.BrowserProvider(window.ethereum);
      const contrato = new ethers.Contract(contractAddress, contractABI, provider);

      const totalEventos = await contrato.totalEventos();
      if (Number(idBusqueda) > Number(totalEventos)) {
        setEstado("❌ Este evento aún no ha sido creado en SportChain.");
        setBuscando(false);
        return;
      }

      const datosEvento = await contrato.eventos(idBusqueda);
      const estaFinalizado = datosEvento[1]; 

      if (!estaFinalizado) {
        setEstado("⏳ El evento #" + idBusqueda + " sigue activo. Los jueces aún no dictan el resultado.");
        setBuscando(false);
        return;
      }

      const ranking = await contrato.obtenerRanking(idBusqueda);
      setPodioOficial(Array.from(ranking));
      setEstado("✅ Resultados inmutables obtenidos desde la blockchain.");

    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error al consultar la red. Intenta nuevamente.");
    } finally {
      setBuscando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center py-10 px-4 relative">
      
      {/* --- LOGO INSTITUCIONAL FIJO --- */}
      <div className="absolute top-0 left-0 p-6 md:p-8 flex items-center gap-3 w-full md:w-auto bg-gray-950/80 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none z-50">
        <img 
          src="uai.png" 
          alt="Logo UAI" 
          className="h-20 w-auto object-contain brightness-0 invert" 
        />
        <h1 className="text-3xl font-black tracking-tighter border-l border-green-900/50 pl-3">
          <span className="text-green-500">SportChain - Resultados</span>
        </h1>
      </div>
      {/* ------------------------------- */}

      {/* Contenedor principal con margen superior para no chocar con el logo */}
      <div className="w-full max-w-lg mt-24 md:mt-16 bg-gray-900 border border-green-900/40 p-8 rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.05)]">
        
        <div className="text-center mb-8">
          <img 
            src="podio.png" 
            alt="podio legendario" 
            className="h-20 w-auto mx-auto mb-4 object-contain drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]" 
          />
          <h1 className="text-3xl font-bold text-green-400">Bienvenido al Panel de Resultados</h1>
          <p className="text-gray-400 mt-3 text-sm leading-relaxed">
            Verifica el podio oficial de cualquier competencia. Los datos mostrados aquí son inmutables y están respaldados directamente por el contrato inteligente en Sepolia.
          </p>
        </div>

        <div className="flex gap-3 mb-6">
          <input
            type="number"
            placeholder="ID del Evento (Ej: 1)"
            value={idBusqueda}
            onChange={(e) => setIdBusqueda(e.target.value)}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
          />
          <button
            onClick={consultarResultados}
            disabled={buscando}
            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg shadow-green-900/20"
          >
            {buscando ? "Buscando..." : "Auditar"}
          </button>
        </div>

        {estado && !podioOficial && (
          <div className="p-4 bg-gray-800 border border-green-900/40 rounded-lg text-center text-sm font-medium text-green-300">
            {estado}
          </div>
        )}

        {/* --- RESULTADOS OFICIALES --- */}
        {podioOficial && (
          <div className="mt-8 animate-fade-in border-t border-gray-800 pt-6">
            <h3 className="text-center text-xs font-bold text-green-500 uppercase tracking-widest mb-5 flex items-center justify-center gap-2">
              <span>📜</span> Certificado Oficial - Evento #{idBusqueda}
            </h3>
            
            <div className="space-y-4">
              {/* ORO */}
              <div className="bg-gray-950/50 border border-yellow-600/40 p-4 rounded-lg flex items-center gap-4 transition-transform hover:scale-[1.02]">
                <div className="text-3xl drop-shadow-lg">🥇</div>
                <div className="min-w-0 overflow-hidden">
                  <p className="text-xs text-yellow-500 font-bold uppercase mb-1">Primer Lugar</p>
                  <p className="font-mono text-sm break-all text-gray-300">{podioOficial[0]}</p>
                </div>
              </div>

              {/* PLATA */}
              <div className="bg-gray-950/50 border border-gray-400/40 p-4 rounded-lg flex items-center gap-4 transition-transform hover:scale-[1.02]">
                <div className="text-3xl drop-shadow-lg">🥈</div>
                <div className="min-w-0 overflow-hidden">
                  <p className="text-xs text-gray-400 font-bold uppercase mb-1">Segundo Lugar</p>
                  <p className="font-mono text-sm break-all text-gray-300">{podioOficial[1]}</p>
                </div>
              </div>

              {/* BRONCE */}
              <div className="bg-gray-950/50 border border-amber-700/40 p-4 rounded-lg flex items-center gap-4 transition-transform hover:scale-[1.02]">
                <div className="text-3xl drop-shadow-lg">🥉</div>
                <div className="min-w-0 overflow-hidden">
                  <p className="text-xs text-amber-600 font-bold uppercase mb-1">Tercer Lugar</p>
                  <p className="font-mono text-sm break-all text-gray-300">{podioOficial[2]}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}