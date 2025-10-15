"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AttendantsPage() {
  const router = useRouter();

  useEffect(() => {
    // Redireciona para a lista de agentes, já que attendants são um tipo de agente
    router.replace("/agents");
  }, [router]);

  return null;
}
