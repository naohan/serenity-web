'use client';

import { useState } from 'react';
import { useAI } from '@/hooks/useAI';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';

export default function AnalyzePage() {
  const { user } = useAuth();
  const {
    isLoading,
    error,
    analyzeNotes,
    clearError,
  } = useAI();

  const [notes, setNotes] = useState<string[]>(['']);
  const [result, setResult] = useState<any>(null);

  const handleAddNote = () => {
    setNotes([...notes, '']);
  };

  const handleRemoveNote = (index: number) => {
    setNotes(notes.filter((_, i) => i !== index));
  };

  const handleNoteChange = (index: number, value: string) => {
    const newNotes = [...notes];
    newNotes[index] = value;
    setNotes(newNotes);
  };

  const handleAnalyze = async () => {
    const validNotes = notes.filter(n => n.trim());
    if (validNotes.length === 0) {
      alert('Por favor ingresa al menos una nota');
      return;
    }

    try {
      const data = await analyzeNotes(validNotes);
      setResult(data);
    } catch (err) {
      console.error('Error al analizar notas:', err);
    }
  };

  // Solo psicólogos y admin pueden ver esta página
  if (user?.role !== UserRole.PSYCHOLOGIST && user?.role !== UserRole.ADMIN) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No tienes permisos para acceder a esta página.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#1E1E1E] mb-6">Análisis de Notas con IA</h1>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      <Card variant="elevated" className="mb-6">
        <CardHeader>
          <CardTitle>Ingresar Notas para Análisis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notes.map((note, index) => (
              <div key={index} className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">
                    Nota {index + 1}
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => handleNoteChange(index, e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1] focus:border-[#57D2B1] text-[#1E1E1E] placeholder:text-[#9CA3AF]"
                    placeholder="Escribe la nota del paciente..."
                  />
                </div>
                {notes.length > 1 && (
                  <Button
                    variant="outline"
                    onClick={() => handleRemoveNote(index)}
                    className="mt-8"
                  >
                    Eliminar
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" onClick={handleAddNote}>
              Agregar Otra Nota
            </Button>
            <Button onClick={handleAnalyze} isLoading={isLoading} disabled={notes.every(n => !n.trim())}>
              Analizar con IA
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card variant="elevated" className="border-2 border-[#57D2B1]">
          <CardHeader>
            <CardTitle className="text-[#57D2B1]">✨ Resultados del Análisis</CardTitle>
          </CardHeader>
          <CardContent>
            {result.diagnosis && (
              <div className="mb-4">
                <h3 className="font-semibold text-[#1E1E1E] mb-2">Diagnóstico:</h3>
                <p className="text-[#6B7280] whitespace-pre-wrap">{result.diagnosis}</p>
              </div>
            )}
            {result.suggestions && (
              <div>
                <h3 className="font-semibold text-[#1E1E1E] mb-2">Sugerencias:</h3>
                <p className="text-[#6B7280] whitespace-pre-wrap">{result.suggestions}</p>
              </div>
            )}
            {typeof result === 'string' && (
              <p className="text-[#6B7280] whitespace-pre-wrap">{result}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

