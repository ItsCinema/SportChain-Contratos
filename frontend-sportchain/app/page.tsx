"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "./config"; // Asegúrate de que la ruta sea correcta

export default function Home() {
  const [costo, setCosto] = useState("");
  const [estado, setEstado] = useState("");

  const crearNuevoEvento = async () => {
    try {
      if (!window.ethereum) {
        setEstado("🦊 ¡MetaMask no está instalado!");
        return;
      }
      if (!costo || Number(costo) <= 0) {
        setEstado("🚨 Por favor, ingresa un costo válido en ETH.");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      setEstado("📝 Confirma la creación del evento en MetaMask...");

      const costoEnWei = ethers.parseEther(costo);
      const transaccion = await contrato.crearEvento(costoEnWei);

      setEstado("⚙️ Desplegando el evento en la blockchain Sepolia...");
      await transaccion.wait();

      setEstado("✅ ¡Evento creado exitosamente!");
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error: " + (error.shortMessage || "La transacción falló. ¿Eres el Administrador?"));
    }
  };

  return (
    // Agregamos 'relative' al contenedor principal para poder posicionar el logo
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-8 relative">
      
      {/* --- NUEVO LOGO SUPERIOR IZQUIERDO --- */}
      <div className="absolute top-0 left-0 p-6 md:p-8 flex items-center gap-3">
        {/* Reemplaza el texto en 'src' por el link real de la imagen */}
        <img 
          src="uai.png" 
          alt="Logo UAI" 
          className="h-20 w-auto object-contain brightness-0 invert" 
        />
        <h1 className="text-3xl font-black tracking-tighter border-l border-green-900/50 pl-3">
          <span className="text-green-500">SportChain - Admin</span>
        </h1>
      </div>
      {/* --------------------------------------- */}

      <div className="bg-gray-900 border border-green-900/40 p-8 rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.05)] w-full max-w-md">
        <div className="text-center mb-8">
          {/* Reemplazamos el span del emoji por la imagen */}
          <img 
            src="sports.png" 
            alt="Icono Nuevo Evento" 
            className="h-20 w-auto mx-auto mb-4 object-contain drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]" 
          />
          <h2 className="text-3xl font-bold text-green-400">Bienvenido al Panel de Administración</h2>
          <p className="text-gray-400 mt-2 text-sm">Despliega un nuevo evento deportivo en SportChain.</p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Costo de Inscripción (Sepolia ETH)
            </label>
            <input
              type="number"
              step="0.001"
              placeholder="Ej: 0.05"
              value={costo}
              onChange={(e) => setCosto(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
            />
          </div>

          <button
            onClick={crearNuevoEvento}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-lg shadow-green-900/20"
          >
            Lanzar Evento Oficial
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