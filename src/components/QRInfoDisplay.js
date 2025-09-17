import React from "react";
import "./QRInfoDisplay.css";
import { FaMicrochip, FaMapMarkerAlt, FaClock, FaExclamationTriangle } from "react-icons/fa";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

// Datos de ejemplo de bombas con historial de mantenimientos
const bombasData = {
  "QR123": {
    id: "BOMBA-001",
    nombre: "Bomba de Agua Principal",
    estado: "Activa",
    ubicacion: "Planta 1 - Sala de bombas",
    ultimoMantenimiento: "2025-09-10",
    alertas: ["Nivel de aceite bajo", "Vibración alta"],
    historialMantenimiento: [
      { mes: "Ene", mantenimientos: 1 },
      { mes: "Feb", mantenimientos: 0 },
      { mes: "Mar", mantenimientos: 2 },
      { mes: "Abr", mantenimientos: 1 },
      { mes: "May", mantenimientos: 0 },
      { mes: "Jun", mantenimientos: 1 },
    ]
  },
  "QR456": {
    id: "BOMBA-002",
    nombre: "Bomba de Agua Secundaria",
    estado: "Inactiva",
    ubicacion: "Planta 2 - Sala de bombas",
    ultimoMantenimiento: "2025-08-22",
    alertas: ["Bomba en reparaciones"],
    historialMantenimiento: [
      { mes: "Ene", mantenimientos: 1 },
      { mes: "Feb", mantenimientos: 2 },
      { mes: "Mar", mantenimientos: 1 },
      { mes: "Abr", mantenimientos: 2 },
      { mes: "May", mantenimientos: 1 },
      { mes: "Jun", mantenimientos: 0 },
    ]
  }
};

function QRInfoDisplay({ qrData, onClose }) {
  if (!qrData) return null;

  const bomba = bombasData[qrData] || null;
  if (!bomba) return (
    <div className="qr-modal-backdrop" onClick={onClose}>
      <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>QR no reconocido</h2>
        <p>No se encontraron datos para este código QR.</p>
      </div>
    </div>
  );

  return (
    <div className="qr-modal-backdrop" onClick={onClose}>
      <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>Máquina detectada</h2>

        {/* Información principal */}
        <div className="info-card">
          <p><FaMicrochip /> <strong>ID:</strong> {bomba.id}</p>
          <p><strong>Nombre:</strong> {bomba.nombre}</p>
          <p>
            <strong>Estado:</strong>{" "}
            <span className={`status ${bomba.estado.toLowerCase()}`}>{bomba.estado}</span>
          </p>
        </div>

        <div className="info-card">
          <p><FaMapMarkerAlt /> <strong>Ubicación:</strong> {bomba.ubicacion}</p>
          <p><FaClock /> <strong>Último mantenimiento:</strong> {bomba.ultimoMantenimiento}</p>
        </div>

        {bomba.alertas.length > 0 && (
          <div className="info-card">
            <p><FaExclamationTriangle /> <strong>Alertas:</strong></p>
            <ul>
              {bomba.alertas.map((alerta, idx) => (
                <li key={idx}>{alerta}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Nueva sección: gráfica */}
        <div className="info-card">
          <h3>Historial de Mantenimientos</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bomba.historialMantenimiento}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="mantenimientos" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default QRInfoDisplay;
