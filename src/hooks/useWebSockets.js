import { useContext } from "react";
import { WebSocketContext } from "@/lib/WebSocketProvider";

export const useWebSockets = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within a WebSocketProvider");
  }
  return context;
};
