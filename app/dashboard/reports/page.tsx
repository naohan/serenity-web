'use client';

import { useEffect, useState } from 'react';
import { useGenericCRUD } from '@/hooks/useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import { usePatients } from '@/hooks/usePatients';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { PatientReport } from '@/lib/types';

export default function ReportsPage() {
  const { user } = useAuth();
  const {
    items: reports,
    isLoading,
    error,
    fetchAll: fetchReports,
    create: createReport,
    update: updateReport,
    remove: deleteReport,
    clearError,
  } = useGenericCRUD<PatientReport>({
    baseRoute: apiRoutes.patientReports,
    resourceName: 'reporte',
  });

  const { patients, fetchPatients } = usePatients();
  const [showForm, setShowForm] = useState(false);
  const [editingReport, setEditingReport] = useState<PatientReport | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    reportType: '',
    content: '',
    generatedDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchReports();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
    }
  }, [fetchReports, fetchPatients, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const reportData = {
        patientId: parseInt(formData.patientId),
        reportType: formData.reportType,
        content: formData.content,
        generatedDate: formData.generatedDate,
      };

      if (editingReport) {
        await updateReport(editingReport.id, reportData);
      } else {
        await createReport(reportData);
      }
      setShowForm(false);
      setEditingReport(null);
      resetForm();
      fetchReports();
    } catch (err) {
      console.error('Error al guardar reporte:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      patientId: '',
      reportType: '',
      content: '',
      generatedDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (report: PatientReport) => {
    setEditingReport(report);
    setFormData({
      patientId: report.patientId.toString(),
      reportType: report.reportType,
      content: report.content,
      generatedDate: report.generatedDate.split('T')[0],
    });
    setShowForm(true);
  };

  const handleDelete = async (report: PatientReport) => {
    if (confirm('¿Estás seguro de eliminar este reporte?')) {
      try {
        await deleteReport(report.id);
        fetchReports();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const canModify = user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN;

  // Filtrar reportes según búsqueda y paciente seleccionado
  const filteredReports = reports.filter(report => {
    // Filtro por paciente
    if (selectedPatient && report.patientId !== selectedPatient) {
      return false;
    }
    // Filtro por rol (pacientes solo ven sus propios reportes)
    if (user?.role === UserRole.PATIENT) {
      // Los pacientes solo ven sus propios reportes (necesitaríamos el patientId del usuario)
      return true; // Por ahora mostramos todos, pero debería filtrarse por patientId del usuario
    }
    // Filtro por búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        (report.reportType || '').toLowerCase().includes(searchLower) ||
        (report.content || '').toLowerCase().includes(searchLower) ||
        report.patientId.toString().includes(searchLower)
      );
    }
    return true;
  });

  const sortedReports = [...filteredReports].sort((a, b) => 
    new Date(b.generatedDate).getTime() - new Date(a.generatedDate).getTime()
  );

  if (isLoading && !reports.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Reportes del Paciente</h1>
        {canModify && (
          <Button onClick={() => { setShowForm(!showForm); setEditingReport(null); resetForm(); }}>
            {showForm ? 'Cancelar' : 'Nuevo Reporte'}
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {/* Filtros y búsqueda */}
      <Card variant="elevated" className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Buscar"
              placeholder="Buscar por tipo, contenido o ID de paciente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {(user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) && (
              <div>
                <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Filtrar por Paciente</label>
                <select
                  className="w-full px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                  value={selectedPatient || ''}
                  onChange={(e) => setSelectedPatient(e.target.value ? parseInt(e.target.value) : null)}
                >
                  <option value="">Todos los pacientes</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name || `Paciente #${p.id}`}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {showForm && canModify && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingReport ? 'Editar Reporte' : 'Nuevo Reporte'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Paciente *</label>
                  <select
                    className="w-full px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={formData.patientId}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar paciente</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name || `Paciente #${p.id}`}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Tipo de Reporte"
                  value={formData.reportType}
                  onChange={(e) => setFormData({ ...formData, reportType: e.target.value })}
                  placeholder="Ej: Semanal, Mensual, Anual..."
                  required
                />
                <Input
                  label="Fecha de Generación"
                  type="date"
                  value={formData.generatedDate}
                  onChange={(e) => setFormData({ ...formData, generatedDate: e.target.value })}
                  required
                  className="md:col-span-2"
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Contenido *</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={10}
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1] focus:border-[#57D2B1] text-[#1E1E1E] placeholder:text-[#9CA3AF]"
                    placeholder="Contenido del reporte..."
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingReport ? 'Actualizar' : 'Guardar'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingReport(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {sortedReports.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay reportes disponibles.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedReports.map((report) => (
            <Card key={report.id} variant="elevated">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>{report.reportType} - Paciente #{report.patientId}</span>
                  <span className="text-sm font-normal text-[#6B7280]">
                    {new Date(report.generatedDate).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  <p className="text-[#6B7280] whitespace-pre-wrap">{report.content}</p>
                </div>
                {canModify && (
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(report)}>
                      Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(report)}>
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

