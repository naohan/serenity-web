'use client';

import { useEffect, useState } from 'react';
import { usePatientNotes } from '@/hooks/usePatientNotes';
import { usePatients } from '@/hooks/usePatients';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { PatientNote } from '@/lib/types';

export default function NotesPage() {
  const { user } = useAuth();
  const {
    items: notes,
    isLoading,
    error,
    fetchAll: fetchNotes,
    create: createNote,
    update: updateNote,
    remove: deleteNote,
    clearError,
  } = usePatientNotes();
  const { patients, fetchPatients } = usePatients();

  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<PatientNote | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    note: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchNotes();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
    }
  }, [fetchNotes, fetchPatients, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const noteData = {
        patientId: parseInt(formData.patientId),
        note: formData.note,
        date: formData.date,
      };

      if (editingNote) {
        await updateNote(editingNote.id, noteData);
      } else {
        await createNote(noteData);
      }
      setShowForm(false);
      setEditingNote(null);
      resetForm();
      fetchNotes();
    } catch (err) {
      console.error('Error al guardar nota:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      note: '',
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (note: PatientNote) => {
    setEditingNote(note);
    setFormData({
      patientId: note.patientId.toString(),
      note: note.note,
      date: note.date.split('T')[0],
    });
    setShowForm(true);
  };

  const handleDelete = async (note: PatientNote) => {
    if (confirm('¿Estás seguro de eliminar esta nota?')) {
      try {
        await deleteNote(note.id);
        fetchNotes();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const canModify = user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN;

  // Filtrar notas según el rol
  const filteredNotes = notes.filter(note => {
    if (user?.role === UserRole.PATIENT) {
      return true; // Los pacientes ven sus propias notas
    }
    return true;
  });

  const sortedNotes = [...filteredNotes].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (isLoading && !notes.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">
          {user?.role === UserRole.PATIENT ? 'Mis Notas' : 'Notas Clínicas'}
        </h1>
        {canModify && (
          <Button onClick={() => { setShowForm(!showForm); setEditingNote(null); resetForm(); }}>
            {showForm ? 'Cancelar' : 'Nueva Nota'}
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {showForm && canModify && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingNote ? 'Editar Nota' : 'Nueva Nota Clínica'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente *</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={formData.patientId}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar paciente</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>Paciente #{p.id}</option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Fecha"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Nota *</label>
                <textarea
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  rows={8}
                  className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1] focus:border-[#57D2B1] text-[#1E1E1E] placeholder:text-[#9CA3AF]"
                  placeholder="Escribe la nota clínica..."
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingNote ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingNote(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {sortedNotes.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay notas registradas.</p>
            {canModify && (
              <Button variant="outline" className="mt-4" onClick={() => setShowForm(true)}>
                Crear Primera Nota
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedNotes.map((note) => (
            <Card key={note.id} variant="elevated">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>Nota #{note.id}</span>
                  <span className="text-sm font-normal text-[#6B7280]">
                    {new Date(note.date).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[#6B7280] whitespace-pre-wrap mb-4">{note.note}</p>
                {canModify && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(note)}>
                      Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(note)}>
                      Eliminar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

