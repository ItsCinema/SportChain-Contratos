"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "../config"; 

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function Participar() {
  const [idEvento, setIdEvento] = useState("");
  const [costo, setCosto] = useState("");
  const [estado, setEstado] = useState("");
  const [misEventos, setMisEventos] = useState<any[]>([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  // 1. FUNCIÓN DE REGISTRO
  const registrarPerfil = async () => {
    try {
      if (!window.ethereum) return setEstado("🦊 ¡MetaMask no está instalado!");

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      setEstado("📝 Confirma el registro de tu perfil en MetaMask...");

      // Hash temporal de prueba
      const hashIdentidad = ethers.id("Atleta_Prueba_01");

      const transaccion = await contrato.registrarParticipante(hashIdentidad);
      setEstado("⚙️ Registrando tu perfil en la blockchain...");
      await transaccion.wait();

      setEstado("✅ ¡Perfil registrado exitosamente! Ahora puedes inscribirte.");
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error: " + (error.shortMessage || "El registro falló."));
    }
  };

  // 2. FUNCIÓN DE INSCRIPCIÓN AL EVENTO
  const inscribirseEnEvento = async () => {
    try {
      if (!idEvento || !costo || Number(costo) <= 0) {
        setEstado("🚨 Ingresa el ID del evento y un costo válido.");
        return;
      }
      if (!window.ethereum) return setEstado("🦊 ¡MetaMask no está instalado!");

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);
      const costoEnWei = ethers.parseEther(costo);

      setEstado("📝 Confirma la transacción en MetaMask...");
      
      const transaccion = await contrato.inscripcionEvento(idEvento, { 
        value: costoEnWei 
      });

      setEstado("⚙️ Procesando pago e inscripción en la blockchain...");
      await transaccion.wait();

      setEstado("✅ ¡Inscripción exitosa! Ya eres parte del evento.");
      cargarMiHistorial(); // Actualizamos la lista automáticamente
      
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error: " + (error.shortMessage || "La transacción falló. Verifica el costo, el ID, o si ya estás registrado."));
    }
  };

  // 3. FUNCIÓN PARA CARGAR EL HISTORIAL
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

      for (let i = 1; i <= Number(totalEventos); i++) {
        const participo = await contrato.inscritosAEvento(i, miDireccion);
        
        if (participo) {
          const datosEvento = await contrato.eventos(i);
          const estaFinalizado = datosEvento[1];
          let podio = null;

          if (estaFinalizado) {
            const ranking = await contrato.obtenerRanking(i);
            podio = Array.from(ranking);
          }

          historial.push({ id: i, finalizado: estaFinalizado, podio: podio });
        }
      }

      setMisEventos(historial.reverse());
    } catch (error) {
      console.error("Error cargando historial:", error);
    } finally {
      setCargandoHistorial(false);
    }
  };

  // 4. FUNCIONES DE RETIRO DE VALOR
  const reclamarMiReembolso = async (id: number) => {
    try {
      if (!window.ethereum) return;
      setEstado(`📝 Confirma el reembolso del Evento #${id} en MetaMask...`);
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      const transaccion = await contrato.reclamarReembolso(id);
      setEstado("⚙️ Procesando la devolución de tu ETH...");
      await transaccion.wait();
      
      setEstado("💸 ¡Reembolso exitoso! Revisa el saldo de tu billetera.");
    } catch (error: any) {
      console.error(error);
      setEstado("❌ Error al reclamar el reembolso. ¿Ya lo cobraste?");
    }
  };

  const reclamarMiMedalla = async (id: number) => {
    try {
      if (!window.ethereum) return;
      setEstado(`📝 Confirma el reclamo de tu medalla del Evento #${id}...`);
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contrato = new ethers.Contract(contractAddress, contractABI, signer);

      const transaccion = await contrato.reclamarMedalla(id);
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
  }, []);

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
          <span className="text-green-500">SportChain - Eventos</span>
        </h1>
      </div>
      {/* ------------------------------- */}

      {/* Contenedor principal con margen superior para no chocar con el logo */}
      <div className="w-full max-w-md mt-24 md:mt-16 flex flex-col items-center">
        
        {/* SECCIÓN 1: REGISTRO */}
        <div className="w-full mb-8 p-6 bg-gray-900 border border-green-900/30 rounded-xl shadow-[0_0_15px_rgba(34,197,94,0.03)]">
          <h2 className="text-xl font-bold mb-2 text-emerald-400 flex items-center gap-2">
            <span>👤</span> 1. Crear Perfil
          </h2>
          <p className="text-sm text-gray-400 mb-5">Debes registrar tu identidad en el contrato antes de competir.</p>
          <button
            onClick={registrarPerfil}
            className="w-full bg-gray-800 hover:bg-gray-700 text-emerald-400 border border-emerald-900/50 font-bold py-3 px-4 rounded-lg transition-colors"
          >
            Registrar mi Billetera
          </button>
        </div>

        {/* SECCIÓN 2: PAGO E INSCRIPCIÓN */}
        <div className="w-full bg-gray-900 border border-green-900/40 p-8 rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.05)]">
          <h1 className="text-3xl font-bold mb-2 text-green-400">Panel de Atletas</h1>
          <p className="text-gray-400 mb-6 text-sm">Inscríbete en un evento activo pagando la cuota de entrada.</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                ID del Evento
              </label>
              <input
                type="number"
                placeholder="Ej: 1"
                value={idEvento}
                onChange={(e) => setIdEvento(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                Costo de Inscripción (ETH)
              </label>
              <input
                type="number"
                step="0.001"
                placeholder="Ej: 0.05"
                value={costo}
                onChange={(e) => setCosto(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              />
            </div>

            <button
              onClick={inscribirseEnEvento}
              className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded-lg transition-colors mt-4 shadow-lg shadow-green-900/20"
            >
              Pagar e Inscribirse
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

      {/* SECCIÓN 3: HISTORIAL DEL ATLETA */}
      <div className="w-full max-w-4xl mt-16 mb-8 px-4 md:px-0">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 border-b border-green-900/30 pb-4 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-green-400">Mi Historial de Competencias</h2>
            <p className="text-gray-400 text-sm mt-1">Eventos en los que estás inscrito y sus resultados oficiales.</p>
          </div>
          <button 
            onClick={cargarMiHistorial}
            className="text-sm bg-gray-900 hover:bg-gray-800 text-green-400 border border-green-900/40 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            {cargandoHistorial ? "Buscando..." : "🔄 Actualizar Historial"}
          </button>
        </div>

        {cargandoHistorial ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
            <p className="text-gray-500 text-sm">Consultando tu registro en Sepolia...</p>
          </div>
        ) : misEventos.length === 0 ? (
          <div className="bg-gray-900/50 border border-green-900/20 rounded-xl p-8 text-center">
            <p className="text-gray-400">Aún no te has inscrito en ningún evento.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {misEventos.map((evento) => (
              <div key={evento.id} className="bg-gray-900 border border-green-900/30 rounded-xl p-6 shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-gray-200">Evento #{evento.id}</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
                    evento.finalizado 
                      ? "bg-emerald-950/50 text-emerald-400 border-emerald-900/50" 
                      : "bg-gray-800 text-gray-400 border-gray-700"
                  }`}>
                    {evento.finalizado ? "Resultados Listos" : "En Espera"}
                  </span>
                </div>

                {evento.finalizado && evento.podio ? (
                  <div className="space-y-2 text-sm mt-4 pt-4 border-t border-gray-800">
                    <p className="text-gray-400 mb-3">Resultados Oficiales:</p>
                    <p className="font-mono truncate"><span className="text-yellow-500 mr-2">🥇</span> {evento.podio[0]}</p>
                    <p className="font-mono truncate"><span className="text-gray-400 mr-2">🥈</span> {evento.podio[1]}</p>
                    <p className="font-mono truncate"><span className="text-amber-600 mr-2">🥉</span> {evento.podio[2]}</p>
                    
                    {/* BOTONES DE ACCIÓN PARA EL USUARIO */}
                    <div className="flex flex-col sm:flex-row gap-2 mt-5 pt-4 border-t border-gray-800/50">
                      <button 
                        onClick={() => reclamarMiReembolso(evento.id)}
                        className="flex-1 bg-gray-800 hover:bg-gray-700 text-emerald-400 border border-emerald-900/40 font-bold py-2.5 px-2 rounded-lg text-xs transition-colors"
                      >
                        💸 Cobrar Reembolso
                      </button>
                      <button 
                        onClick={() => reclamarMiMedalla(evento.id)}
                        className="flex-1 bg-yellow-900/30 hover:bg-yellow-900/50 text-yellow-500 border border-yellow-700/30 font-bold py-2.5 px-2 rounded-lg text-xs transition-colors"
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
                
                <a 
                  href={`/resultados`} 
                  className="block text-center w-full mt-5 text-xs text-green-500 hover:text-green-400 transition-colors"
                >
                  Ver Certificado Público →
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}