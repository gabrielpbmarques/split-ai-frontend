"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/api";
import { AttendantForm } from "@/components/pages/AttendantForm";
import { CreateAgentRequest } from "@/types";

export default function NewAttendantPage() {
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
      await apiService.createAttendantAgent(data, token);
      router.push("/agents");
    } catch (err: any) {
      setError(err?.message || "Erro ao criar atendente");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {error && (
        <div className="container max-w-4xl py-4 px-6">
          <div className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        </div>
      )}
      <AttendantForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Criar Atendente" />
    </>
  );
}
