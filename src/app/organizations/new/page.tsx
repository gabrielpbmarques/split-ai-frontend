"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";

export default function NewOrganizationPage() {
  const { isAuthenticated, user, token, initialized } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [emailDomain, setEmailDomain] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!initialized) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [initialized, isAuthenticated, router]);

  if (!initialized) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !user?.id) return;
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await apiService.createOrganization(
        {
          name,
          acronym,
          email_domain: emailDomain,
          contact_name: contactName,
          contact_email: contactEmail,
          created_by: user.id,
          plan: plan || 'free',
        },
        token
      );
      setSuccess("Organização criada com sucesso.");
      setName("");
      setAcronym("");
      setEmailDomain("");
      setContactName("");
      setContactEmail("");
      setPlan("");
    } catch (err: any) {
      setError(err.message || "Erro ao criar organização");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl py-8 px-6">
      <Card variant="liquid">
        <CardHeader>
          <CardTitle className="text-xl">Nova Organização</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm">Nome</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm">Sigla</label>
              <Input value={acronym} onChange={(e) => setAcronym(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm">Domínio de Email</label>
              <Input value={emailDomain} onChange={(e) => setEmailDomain(e.target.value)} placeholder="ex.: empresa.com" required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Contato - Nome</label>
                <Input value={contactName} onChange={(e) => setContactName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Contato - Email</label>
                <Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Plano (opcional)</label>
              <Input value={plan} onChange={(e) => setPlan(e.target.value)} placeholder="ex.: free, pro" />
            </div>
            {error && <div className="text-sm text-red-500">{error}</div>}
            {success && <div className="text-sm text-green-500">{success}</div>}
            <CardFooter className="px-0">
              <div className="flex w-full justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => router.push("/agents")}>Cancelar</Button>
                <Button type="submit" disabled={loading}>{loading ? "Enviando..." : "Criar Organização"}</Button>
              </div>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
