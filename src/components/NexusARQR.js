import React, { useRef, useEffect, useState } from "react";
import jsQR from "jsqr";
import QRInfoDisplay from "./QRInfoDisplay";

function NexusARQR() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [qrData, setQrData] = useState(null);
  const lastQrTimeout = useRef(null);

  useEffect(() => {
    let animationFrameId;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (video) {
          video.srcObject = stream;
          video.setAttribute("playsinline", true); // iOS
          await video.play();
        }
        scanFrame();
      } catch (err) {
        console.error("No se pudo acceder a la cámara:", err);
      }
    };

    const scanFrame = () => {
      if (!video || !canvas) {
        animationFrameId = requestAnimationFrame(scanFrame);
        return;
      }

      const ctx = canvas.getContext("2d");

      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          ctx.strokeStyle = "red";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(
            code.location.topLeftCorner.x,
            code.location.topLeftCorner.y
          );
          ctx.lineTo(
            code.location.topRightCorner.x,
            code.location.topRightCorner.y
          );
          ctx.lineTo(
            code.location.bottomRightCorner.x,
            code.location.bottomRightCorner.y
          );
          ctx.lineTo(
            code.location.bottomLeftCorner.x,
            code.location.bottomLeftCorner.y
          );
          ctx.closePath();
          ctx.stroke();

          if (code.data !== qrData) {
            setQrData(code.data);
          }
          if (lastQrTimeout.current) {
            clearTimeout(lastQrTimeout.current);
            lastQrTimeout.current = null;
          }
        } else if (qrData && !lastQrTimeout.current) {
          lastQrTimeout.current = setTimeout(() => {
            setQrData(null);
            lastQrTimeout.current = null;
          }, 90000);
        }
      }

      animationFrameId = requestAnimationFrame(scanFrame);
    };

    startVideo();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (video?.srcObject) {
        video.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, [qrData]);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <video ref={videoRef} style={{ display: "none" }}>
        <track kind="captions" label="Camera Feed" src="" default />
      </video>
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      />
      <QRInfoDisplay
        qrData={qrData}
        onClose={() => setQrData(null)} // <--- esto cierra el modal
      />
    </div>
  );
}

export default NexusARQR;
