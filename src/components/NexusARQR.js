import React, { useRef, useEffect, useState } from "react";
import jsQR from "jsqr";

function NexusARQR() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [qrData, setQrData] = useState(null);
  const lastQrTimeout = useRef(null);

  useEffect(() => {
    let animationFrameId;

    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute("playsinline", true); // iOS
          await videoRef.current.play();
        }
        scanFrame();
      } catch (err) {
        console.error("No se pudo acceder a la cámara:", err);
      }
    };

    const scanFrame = () => {
      if (!videoRef.current || !canvasRef.current) {
        animationFrameId = requestAnimationFrame(scanFrame);
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          // QR detectado
          setQrData(code.data);
          if (lastQrTimeout.current) {
            clearTimeout(lastQrTimeout.current);
            lastQrTimeout.current = null;
          }
        } else if (qrData && !lastQrTimeout.current) {
          // Mantener datos 3 segundos
          lastQrTimeout.current = setTimeout(() => {
            setQrData(null);
            lastQrTimeout.current = null;
          }, 3000);
        }
      }

      animationFrameId = requestAnimationFrame(scanFrame);
    };

    startVideo();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [qrData]);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <video ref={videoRef} style={{ width: "100%", height: "100%", objectFit: "cover" }}>
        <track kind="captions" src="" label="Captions" />
      </video>
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {qrData && (
        <div style={{
          position: "absolute",
          top: "20%",
          left: "10%",
          backgroundColor: "rgba(0,0,0,0.6)",
          color: "white",
          padding: "10px",
          borderRadius: "8px"
        }}>
          <h2>Máquina detectada</h2>
          <p>ID: {qrData}</p>
          <p>Estado: Activa</p>
        </div>
      )}
    </div>
  );
}

export default NexusARQR;
