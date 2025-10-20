"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/api";
import { AgentForm } from "@/components/pages/AgentForm";
import { CreateAgentRequest } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function NewAgentPage() {
  const { isAuthenticated, token, initialized } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialized) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [initialized, isAuthenticated, router]);

  if (!initialized) return null;

  const handleSubmit = async (data: CreateAgentRequest) => {
    if (!token) return;
    setSubmitting(true);
    setError(null);

    try {
      await apiService.createAgent(data, token);
      router.push("/agents");
    } catch (err: any) {
      setError(err?.message || "Erro ao criar agente");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {error && (
        <div className="mb-6">
          <Alert variant="destructive" className="liquid-glass border-red-500/30">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}
      <AgentForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Criar Agente" />
    </>
  );
}
