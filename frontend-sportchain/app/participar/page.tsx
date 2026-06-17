"use client";

import { useState } from "react";
import { ethers } from "ethers";
// Importamos la misma configuración que ya funciona en Sepolia
import { contractAddress, contractABI } from "../config"; 
import { useEffect } from "react";


// --- AGREGAR ESTO PARA QUITAR EL ERROR DE TYPESCRIPT ---
declare global {
  interface Window {
    ethereum?: any;
  }
}
// -------------------------------------------------------
export default function Participar() {
  const [idEvento, setIdEvento] = useState("");
  const [costo, setCosto] = useState("");
  const [estado, setEstado] = useState("");
  // ... tus estados anteriores ...
  const [misEventos, setMisEventos] = useState<any[]>([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  const registrarPerfil = async () => {
    try {
      if (!window.ethereum) return setEstado("🦊 ¡MetaMask no está instalado!");

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      setEstado("📝 Confirma el registro de tu perfil en MetaMask...");

      // Creamos un hash de 32 bytes a partir de un nombre de prueba
      const hashIdentidad = ethers.id("Atleta_Prueba_01");

      // Llamamos a la función del contrato
      const transaccion = await contrato.registrarParticipante(hashIdentidad);

      setEstado("⚙️ Registrando tu perfil en la blockchain...");
      await transaccion.wait();

      setEstado("✅ ¡Perfil registrado exitosamente! Ahora puedes inscribirte al evento.");
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error: " + (error.shortMessage || "El registro falló."));
    }
  };

  const inscribirseEnEvento = async () => {
    try {
      // 1. Validación básica
      if (!idEvento || !costo || Number(costo) <= 0) {
        setEstado("🚨 Por favor, ingresa el ID del evento y un costo válido.");
        return;
      }

      if (!window.ethereum) {
        setEstado("🦊 ¡MetaMask no está instalado!");
        return;
      }

      // 2. Conexión a MetaMask
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // 3. Instancia del contrato
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      // 4. Convertimos el costo a Wei
      const costoEnWei = ethers.parseEther(costo);

      setEstado("📝 Confirma la transacción en MetaMask...");

      // 5. EJECUCIÓN VITAL: Llamamos a la función y le "adjuntamos" el pago
      // IMPORTANTE: Revisa en tu Solidity cómo se llama exactamente esta función 
      // (ej: participar, inscribirse, joinEvent, etc.) y cuántos parámetros pide.
      const transaccion = await contrato.inscripcionEvento(idEvento, { 
        value: costoEnWei 
      });

      setEstado("⚙️ Procesando pago e inscripción en la blockchain...");
      
      // 6. Esperamos a que el bloque se mine en Sepolia
      await transaccion.wait();

      setEstado("✅ ¡Inscripción exitosa! Ya eres parte del evento.");
      
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error: " + (error.shortMessage || "La transacción falló. Verifica el costo o el ID."));
    }
  };
  const cargarMiHistorial = async () => {
    try {
      if (!window.ethereum) return;
      setCargandoHistorial(true);

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const miDireccion = await signer.getAddress();
      const contrato = new ethers.Contract(contractAddress, contractABI, provider);

      const totalEventos = await contrato.totalEventos();
      const historial = [];

      // Escaneamos todos los eventos para ver en cuáles participó el usuario
      for (let i = 1; i <= Number(totalEventos); i++) {
        const participo = await contrato.inscritosAEvento(i, miDireccion);
        
        if (participo) {
          const datosEvento = await contrato.eventos(i);
          const estaFinalizado = datosEvento[1];
          let podio = null;

          // Si el evento ya terminó, traemos el resultado
          if (estaFinalizado) {
            const ranking = await contrato.obtenerRanking(i);
            podio = Array.from(ranking);
          }

          historial.push({
            id: i,
            finalizado: estaFinalizado,
            podio: podio
          });
        }
      }

      setMisEventos(historial.reverse()); // Los más recientes primero
    } catch (error) {
      console.error("Error cargando historial:", error);
    } finally {
      setCargandoHistorial(false);
    }
  };
  const reclamarMiReembolso = async (idEvento: number) => {
    try {
      if (!window.ethereum) return;
      setEstado("📝 Confirma el reembolso en MetaMask...");
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      const transaccion = await contrato.reclamarReembolso(idEvento);
      setEstado("⚙️ Procesando la devolución de tu ETH...");
      await transaccion.wait();
      
      setEstado("💸 ¡Reembolso exitoso! Revisa el saldo de tu billetera.");
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error al reclamar el reembolso. ¿Ya lo cobraste?");
    }
  };

  const reclamarMiMedalla = async (idEvento: number) => {
    try {
      if (!window.ethereum) return;
      setEstado("📝 Confirma el reclamo de tu medalla en MetaMask...");
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      const transaccion = await contrato.reclamarMedalla(idEvento);
      setEstado("⚙️ Acuñando tu medalla en la blockchain...");
      await transaccion.wait();
      
      setEstado("🏅 ¡Medalla reclamada exitosamente!");
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error al reclamar medalla. ¿Ya la tienes?");
    }
  };
  useEffect(() => {
    cargarMiHistorial();
  }, []); // Se ejecuta al cargar la página

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-8">
      <div className="bg-gray-900 border border-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md">
        {/* --- NUEVA SECCIÓN: HISTORIAL DEL ATLETA --- */}
      <div className="w-full max-w-4xl mt-12">
        <div className="flex justify-between items-end mb-6 border-b border-gray-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-blue-400">Mi Historial de Competencias</h2>
            <p className="text-gray-400 text-sm mt-1">Eventos en los que estás inscrito y sus resultados oficiales.</p>
          </div>
          <button 
            onClick={cargarMiHistorial}
            className="text-sm bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors"
          >
            {cargandoHistorial ? "Buscando..." : "🔄 Actualizar Historial"}
          </button>
        </div>

        {cargandoHistorial ? (
          <p className="text-center text-gray-500 py-8">Consultando tu registro en Sepolia...</p>
        ) : misEventos.length === 0 ? (
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-8 text-center">
            <p className="text-gray-400">Aún no te has inscrito en ningún evento.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {misEventos.map((evento) => (
              <div key={evento.id} className="bg-gray-900 border border-gray-800 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-gray-300">Evento #{evento.id}</span>
                  <span className={`text-xs font-bold px-2 py-1 rounded-md ${evento.finalizado ? "bg-purple-900/50 text-purple-400" : "bg-emerald-900/50 text-emerald-400"}`}>
                    {evento.finalizado ? "Resultados Listos" : "En Espera"}
                  </span>
                </div>

                {evento.finalizado && evento.podio ? (
                  <div className="space-y-2 text-sm mt-4 pt-4 border-t border-gray-800">
                    <p className="text-gray-400">Resultados Oficiales:</p>
                    <p className="font-mono truncate"><span className="text-yellow-500 mr-2">🥇</span> {evento.podio[0]}</p>
                    <p className="font-mono truncate"><span className="text-gray-400 mr-2">🥈</span> {evento.podio[1]}</p>
                    <p className="font-mono truncate"><span className="text-amber-600 mr-2">🥉</span> {evento.podio[2]}</p>
                    
                    {/* NUEVOS BOTONES DE ACCIÓN */}
                    <div className="flex gap-2 mt-4 pt-4">
                      <button 
                        onClick={() => reclamarMiReembolso(evento.id)}
                        className="flex-1 bg-green-700 hover:bg-green-600 text-white font-bold py-2 px-2 rounded text-xs transition-colors"
                      >
                        💸 Cobrar Reembolso
                      </button>
                      <button 
                        onClick={() => reclamarMiMedalla(evento.id)}
                        className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 px-2 rounded text-xs transition-colors"
                      >
                        🏅 Reclamar Medalla
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 mt-4 pt-4 border-t border-gray-800">
                    Los jueces aún no determinan el podio.
                  </p>
                )}
                
                {/* Botón rápido para ir al auditor público */}
                <a 
                  href={`/resultados`} 
                  className="block text-center w-full mt-4 text-xs text-blue-500 hover:text-blue-400"
                >
                  Ver Certificado Público →
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
        {/* --- NUEVA SECCIÓN DE REGISTRO --- */}
        <div className="mb-8 p-4 bg-gray-800 border border-gray-700 rounded-lg">
          <h2 className="text-xl font-bold mb-2 text-green-400">1. Crear Perfil</h2>
          <p className="text-sm text-gray-400 mb-4">Debes estar registrado en la plataforma antes de competir.</p>
          <button
            onClick={registrarPerfil}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            Registrar mi Billetera
          </button>
        </div>
        {/* --------------------------------- */}
        <h1 className="text-3xl font-bold mb-2 text-blue-400">Panel de Atletas</h1>
        <p className="text-gray-400 mb-6">Inscríbete en un evento activo pagando la cuota de entrada.</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              ID del Evento
            </label>
            <input
              type="number"
              placeholder="Ej: 0, 1, 2..."
              value={idEvento}
              onChange={(e) => setIdEvento(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Costo de Inscripción (Sepolia ETH)
            </label>
            <input
              type="number"
              step="0.001"
              placeholder="Ej: 0.05"
              value={costo}
              onChange={(e) => setCosto(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={inscribirseEnEvento}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg transition-colors mt-4"
          >
            Pagar e Inscribirse
          </button>
        </div>

        {estado && (
          <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-gray-700">
            <p className="text-sm text-center font-medium">{estado}</p>
          </div>
        )}
      </div>
    </div>
  );
}