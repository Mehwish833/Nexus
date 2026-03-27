import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import socket from "../socket";
import { connectSocket } from "../socket";

export const VideoCallPage = () => {
  const { meetingId } = useParams();

  const localVideo = useRef<HTMLVideoElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  useEffect(() => {
    const startCall = async () => {
      try {

        connectSocket(); // ✅ ensure connection

        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

        streamRef.current = stream;

        if (localVideo.current) {
          localVideo.current.srcObject = stream;
        }

        peerRef.current = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
        });

        stream.getTracks().forEach(track => {
          peerRef.current?.addTrack(track, stream);
        });

        peerRef.current.ontrack = (event) => {
          if (remoteVideo.current) {
            remoteVideo.current.srcObject = event.streams[0];
          }
        };

        peerRef.current.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit("ice-candidate", {
              roomId: meetingId,
              candidate: event.candidate
            });
          }
        };

        // ✅ LISTENERS FIRST
        socket.on("user-joined", async () => {
          console.log("User joined");

          const offer = await peerRef.current?.createOffer();
          await peerRef.current?.setLocalDescription(offer);

          socket.emit("offer", { roomId: meetingId, offer });
        });

        socket.on("offer", async (offer) => {
          console.log("Offer received");

          await peerRef.current?.setRemoteDescription(offer);

          const answer = await peerRef.current?.createAnswer();
          await peerRef.current?.setLocalDescription(answer);

          socket.emit("answer", { roomId: meetingId, answer });
        });

        socket.on("answer", async (answer) => {
          console.log("Answer received");

          await peerRef.current?.setRemoteDescription(answer);
        });

        socket.on("ice-candidate", async (candidate) => {
          try {
            await peerRef.current?.addIceCandidate(candidate);
          } catch (err) {
            console.log("ICE error:", err);
          }
        });

        // ✅ JOIN AFTER LISTENERS
        socket.emit("join-room", meetingId);

        // ✅ FALLBACK OFFER (VERY IMPORTANT)
        setTimeout(async () => {
          if (peerRef.current?.signalingState === "stable") {
            console.log("Creating fallback offer");

            const offer = await peerRef.current.createOffer();
            await peerRef.current.setLocalDescription(offer);

            socket.emit("offer", {
              roomId: meetingId,
              offer
            });
          }
        }, 1000);

      } catch (error) {
        console.log(error);
      }
    };

    startCall();

    return () => {
      socket.off("user-joined");
      socket.off("offer");
      socket.off("answer");
      socket.off("ice-candidate");

      peerRef.current?.close();
      streamRef.current?.getTracks().forEach(track => track.stop());
    };

  }, [meetingId]);

  // 🎤 MUTE
  const toggleMute = () => {
    if (!streamRef.current) return;

    streamRef.current.getAudioTracks().forEach(track => {
      track.enabled = !track.enabled;
    });

    setIsMuted(prev => !prev);
  };

  // 🎥 CAMERA
  const toggleCamera = () => {
    if (!streamRef.current) return;

    streamRef.current.getVideoTracks().forEach(track => {
      track.enabled = !track.enabled;
    });

    setIsCameraOff(prev => !prev);
  };

  // 📞 LEAVE
  const leaveCall = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    peerRef.current?.close();
    socket.disconnect();

    window.location.href = "/dashboard";
  };

  return (
    <div className="flex flex-col items-center gap-4">

      <h1 className="text-xl font-bold">
        Video Call Room: {meetingId}
      </h1>

      <div className="flex gap-4">

        <video
          ref={localVideo}
          autoPlay
          playsInline
          muted
          className="w-80 border rounded"
        />

        <video
          ref={remoteVideo}
          autoPlay
          playsInline
          className="w-80 border rounded"
        />

      </div>

      <div className="flex gap-4 mt-4">

        <button
          onClick={toggleMute}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {isMuted ? "Unmute" : "Mute"}
        </button>

        <button
          onClick={toggleCamera}
          className="bg-yellow-500 text-white px-4 py-2 rounded"
        >
          {isCameraOff ? "Camera On" : "Camera Off"}
        </button>

        <button
          onClick={leaveCall}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Leave Call
        </button>

      </div>

    </div>
  );
};