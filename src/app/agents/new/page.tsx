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
    <div className="container max-w-4xl py-8 px-6">
      <Card variant="liquid" className="glass-reflect">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-sm">+</span>
            </div>
            <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Novo Agente
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-6">
              <Alert variant="destructive" className="liquid-glass border-red-500/30">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}
          <AgentForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Criar Agente" />
        </CardContent>
      </Card>
    </div>
  );
}
