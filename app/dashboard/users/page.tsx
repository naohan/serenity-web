'use client';

import { useEffect, useState } from 'react';
import { useGenericCRUD } from '@/hooks/useGenericCRUD';
import { apiRoutes } from '@/lib/apiRoutes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { User } from '@/lib/types';

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const {
    items: users,
    isLoading,
    error,
    fetchAll: fetchUsers,
    create: createUser,
    update: updateUser,
    remove: deleteUser,
    clearError,
  } = useGenericCRUD<User>({
    baseRoute: apiRoutes.users,
    resourceName: 'usuario',
  });

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    role: '0',
    password: '',
  });

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userData: any = {
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        role: parseInt(formData.role),
      };

      if (formData.password) {
        userData.password = formData.password;
      }

      if (editingUser) {
        await updateUser(editingUser.id, userData);
      } else {
        await createUser(userData);
      }
      setShowForm(false);
      setEditingUser(null);
      resetForm();
      fetchUsers();
    } catch (err) {
      console.error('Error al guardar usuario:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      firstName: '',
      lastName: '',
      role: '0',
      password: '',
    });
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      role: user.role?.toString() || '0',
      password: '',
    });
    setShowForm(true);
  };

  const handleDelete = async (user: User) => {
    if (confirm(`¿Estás seguro de eliminar al usuario ${user.email}?`)) {
      try {
        await deleteUser(user.id);
        fetchUsers();
      } catch (err) {
        console.error('Error al eliminar:', err);
      }
    }
  };

  const getRoleLabel = (role?: number) => {
    switch (role) {
      case UserRole.PATIENT: return 'Paciente';
      case UserRole.PSYCHOLOGIST: return 'Psicólogo';
      case UserRole.ADMIN: return 'Administrador';
      case UserRole.TRAINER: return 'Entrenador';
      default: return 'Desconocido';
    }
  };

  // Solo admin puede ver esta página
  if (currentUser?.role !== UserRole.ADMIN) {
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

  if (isLoading && !users.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Usuarios</h1>
        <Button onClick={() => { setShowForm(!showForm); setEditingUser(null); resetForm(); }}>
          {showForm ? 'Cancelar' : 'Nuevo Usuario'}
        </Button>
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {showForm && (
        <Card variant="elevated" className="mb-6">
          <CardHeader>
            <CardTitle>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
                <Input
                  label="Contraseña"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                  helperText={editingUser ? 'Dejar vacío para mantener la contraseña actual' : ''}
                />
                <Input
                  label="Nombre"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
                <Input
                  label="Apellido"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
                <div>
                  <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Rol</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl border border-[#D1D5DB] focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    required
                  >
                    <option value="0">Paciente</option>
                    <option value="1">Psicólogo</option>
                    <option value="2">Administrador</option>
                    <option value="3">Entrenador</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={isLoading}>
                  {editingUser ? 'Actualizar' : 'Crear'}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingUser(null); resetForm(); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Total Usuarios</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">{users.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Pacientes</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">
              {users.filter(u => u.role === UserRole.PATIENT).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Psicólogos</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">
              {users.filter(u => u.role === UserRole.PSYCHOLOGIST).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-[#6B7280] mb-1">Entrenadores</p>
            <p className="text-3xl font-bold text-[#1E1E1E]">
              {users.filter(u => u.role === UserRole.TRAINER).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {users.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-[#6B7280]">No hay usuarios registrados.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E5E7EB]">
                <th className="text-left py-3 px-4 text-sm font-semibold text-[#1E1E1E]">ID</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-[#1E1E1E]">Email</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-[#1E1E1E]">Nombre</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-[#1E1E1E]">Rol</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-[#1E1E1E]">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-[#E5E7EB] hover:bg-[#F9FAFB]">
                  <td className="py-3 px-4 text-sm text-[#6B7280]">{user.id}</td>
                  <td className="py-3 px-4 text-sm text-[#1E1E1E]">{user.email}</td>
                  <td className="py-3 px-4 text-sm text-[#1E1E1E]">
                    {user.firstName} {user.lastName}
                  </td>
                  <td className="py-3 px-4 text-sm text-[#6B7280]">{getRoleLabel(user.role)}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(user)}>
                        Editar
                      </Button>
                      {user.id !== currentUser?.id && (
                        <Button variant="outline" size="sm" onClick={() => handleDelete(user)}>
                          Eliminar
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

