"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/** Next lanza UnrecognizedActionError cuando el servidor ya no conoce la acción que la página intenta llamar. */
function isStaleAction(reason: unknown) {
  const e = reason as { name?: string; message?: string } | null;
  return e?.name === "UnrecognizedActionError" || /Server Action .* was not found on the server/i.test(e?.message ?? "");
}

/**
 * Tras publicar una versión nueva, una pestaña que seguía abierta (o restaurada con «atrás») conserva el JavaScript
 * anterior y sus acciones del servidor ya no existen: iniciar sesión, pagar, etc. fallaban sin ninguna explicación.
 * Aquí se detecta ese caso y se pide recargar, en lugar de dejar el formulario sin respuesta.
 */
export function StaleVersionGuard() {
  useEffect(() => {
    const onRejection = (ev: PromiseRejectionEvent) => {
      if (!isStaleAction(ev.reason)) return;
      ev.preventDefault();
      toast.error("Actualizamos la tienda", {
        id: "stale-version", // una sola notificación aunque fallen varias llamadas
        description: "Esta página quedó desactualizada. Recárgala para continuar; tu carrito se conserva.",
        duration: Infinity,
        action: { label: "Recargar", onClick: () => window.location.reload() },
      });
    };
    window.addEventListener("unhandledrejection", onRejection);
    return () => window.removeEventListener("unhandledrejection", onRejection);
  }, []);
  return null;
}
