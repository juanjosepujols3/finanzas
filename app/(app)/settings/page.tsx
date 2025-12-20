"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import CategoryForm, { CategoryFormValues } from "@/components/category-form";
import ConfirmDialog from "@/components/confirm-dialog";
import CategoryBadge from "@/components/category-badge";
import EmptyState from "@/components/empty-state";
import { useFinanceStore } from "@/lib/store";
import { createId } from "@/lib/id";
import { extractFinanceState } from "@/lib/persistence";
import type { FinanceState } from "@/types";
import { toast } from "sonner";
import Portal from "@/components/ui/portal";

export default function SettingsPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    settings,
    categories,
    setSettings,
    addCategory,
    updateCategory,
    deleteCategory,
    resetAll,
    importState
  } = useFinanceStore((state) => ({
    settings: state.settings,
    categories: state.categories,
    setSettings: state.setSettings,
    addCategory: state.addCategory,
    updateCategory: state.updateCategory,
    deleteCategory: state.deleteCategory,
    resetAll: state.resetAll,
    importState: state.importState
  }));

  const [editing, setEditing] = useState<string | null>(null);
  const editingCategory = categories.find((cat) => cat.id === editing);
  const [aiModel, setAiModel] = useState("gpt-4o-mini");
  const [aiKey, setAiKey] = useState("");
  const [aiKeyMasked, setAiKeyMasked] = useState("");

  useEffect(() => {
    fetch("/api/ai/settings")
      .then((res) => res.json())
      .then((data) => {
        setAiModel(data?.model ?? "gpt-4o-mini");
        setAiKeyMasked(data?.keyMasked ?? "");
      })
      .catch(() => {
        setAiKeyMasked("");
      });
  }, []);

  const handleExport = () => {
    const data = JSON.stringify(
      extractFinanceState(useFinanceStore.getState()),
      null,
      2
    );
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "finanzas-data.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text) as FinanceState;
      importState(parsed);
      toast.success("Datos importados");
    } catch (error) {
      toast.error("Archivo invalido");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Preferencias</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="mb-2 text-sm font-medium">Moneda</p>
            <Select
              value={settings.currency}
              onChange={(event) =>
                setSettings({ currency: event.target.value as "DOP" | "USD" })
              }
            >
              <option value="DOP">DOP</option>
              <option value="USD">USD</option>
            </Select>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Primer dia de semana</p>
            <Select
              value={String(settings.firstDayOfWeek)}
              onChange={(event) =>
                setSettings({ firstDayOfWeek: Number(event.target.value) as 0 | 1 })
              }
            >
              <option value="1">Lunes</option>
              <option value="0">Domingo</option>
            </Select>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Tema</p>
            <Select
              value={settings.theme}
              onChange={(event) =>
                setSettings({ theme: event.target.value as "light" | "dark" | "system" })
              }
            >
              <option value="system">Sistema</option>
              <option value="light">Claro</option>
              <option value="dark">Oscuro</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Categorias</CardTitle>
            <p className="text-sm text-muted-foreground">
              Administra las categorias disponibles.
            </p>
          </div>
          <Button onClick={() => setEditing("new")}>Nueva categoria</Button>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <EmptyState title="No hay categorias" />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3"
                >
                  <CategoryBadge category={category} />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setEditing(category.id)}
                    >
                      Editar
                    </Button>
                    <ConfirmDialog
                      title="Eliminar categoria"
                      description="Se eliminara la categoria seleccionada."
                      onConfirm={() => {
                        deleteCategory(category.id);
                        toast.success("Categoria eliminada");
                      }}
                    >
                      {(openDialog) => (
                        <Button variant="destructive" onClick={openDialog}>
                          Eliminar
                        </Button>
                      )}
                    </ConfirmDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Datos</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-center">
          <Button variant="outline" onClick={handleExport}>
            Exportar JSON
          </Button>
          <Input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                handleImport(file);
                event.currentTarget.value = "";
              }
            }}
          />
          <ConfirmDialog
            title="Resetear datos"
            description="Esto borrara toda la informacion local."
            onConfirm={() => {
              resetAll();
              toast.success("Datos reiniciados");
            }}
          >
            {(openDialog) => (
              <Button variant="destructive" onClick={openDialog}>
                Reset
              </Button>
            )}
          </ConfirmDialog>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Keys (IA)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium">Proveedor</p>
              <Input value="OpenAI" readOnly />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Modelo</p>
              <Input
                value={aiModel}
                onChange={(event) => setAiModel(event.target.value)}
                placeholder="gpt-4o-mini"
              />
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">API Key</p>
            <Input
              type="password"
              value={aiKey}
              onChange={(event) => setAiKey(event.target.value)}
              placeholder="sk-..."
            />
            {aiKeyMasked && (
              <p className="mt-2 text-xs text-muted-foreground">
                Key actual: {aiKeyMasked}
              </p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              La key se guarda cifrada en la base de datos.
            </p>
          </div>
          <Button
            onClick={async () => {
              if (!aiKey) {
                toast.error("Ingresa la API key");
                return;
              }
              const res = await fetch("/api/ai/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ apiKey: aiKey, model: aiModel })
              });
              if (!res.ok) {
                toast.error("No se pudo guardar la key");
                return;
              }
              const data = await res.json();
              setAiKey("");
              setAiKeyMasked(data?.keyMasked ?? "");
              toast.success("Keys actualizadas");
            }}
          >
            Guardar
          </Button>
        </CardContent>
      </Card>

      {editing && (
        <Portal>
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 sm:p-6">
            <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {editingCategory ? "Editar categoria" : "Nueva categoria"}
                </h3>
                <Button variant="ghost" onClick={() => setEditing(null)}>
                  Cerrar
                </Button>
              </div>
              <div className="mt-4">
                <CategoryForm
                  initialValues={editingCategory ?? undefined}
                  onSubmit={(values: CategoryFormValues) => {
                    if (editingCategory) {
                      updateCategory(editingCategory.id, values);
                      toast.success("Categoria actualizada");
                    } else {
                      addCategory({ id: createId("cat"), ...values });
                      toast.success("Categoria creada");
                    }
                    setEditing(null);
                  }}
                />
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
