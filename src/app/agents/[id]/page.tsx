"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/api";
import { AgentForm } from "@/components/pages/AgentForm";
import { AgentDetail, UpdateAgentRequest } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loading } from "@/components/ui/Loading";

export default function EditAgentPage({ params }: { params: { id: string } }) {
  const { isAuthenticated, token, initialized } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [agent, setAgent] = useState<AgentDetail | null>(null);

  useEffect(() => {
    if (!initialized) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [initialized, isAuthenticated, router]);

  useEffect(() => {
    const loadAgent = async () => {
      if (!token || !isAuthenticated || !params.id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await apiService.getAgent(params.id, token);
        setAgent(data);
      } catch (err: any) {
        setError(err?.message || "Erro ao carregar agente");
      } finally {
        setLoading(false);
      }
    };
    loadAgent();
  }, [params.id, token, isAuthenticated]);

  if (!initialized) return null;

  const handleSubmit = async (data: UpdateAgentRequest) => {
    if (!token) return;
    setSubmitting(true);
    setError(null);

    try {
      await apiService.updateAgent(params.id, data, token);
      router.push("/agents");
    } catch (err: any) {
      setError(err?.message || "Erro ao atualizar agente");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container max-w-4xl py-8 px-6">
      <Card variant="liquid" className="glass-reflect">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-sm">✏️</span>
            </div>
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Editar Agente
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
          {loading ? (
            <div className="py-10 flex justify-center">
              <Loading />
            </div>
          ) : agent ? (
            <AgentForm initial={agent} onSubmit={handleSubmit} submitting={submitting} submitLabel="Salvar Alterações" />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
