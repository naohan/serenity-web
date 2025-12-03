'use client';

import { useEffect, useState, useRef } from 'react';
import { useChatMessages } from '@/hooks/useChatMessages';
import { usePatients } from '@/hooks/usePatients';
import { usePsychologists } from '@/hooks/usePsychologists';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/lib/types';
import type { ChatMessage } from '@/lib/types';

export default function ChatPage() {
  const { user } = useAuth();
  const {
    items: messages,
    isLoading,
    error,
    fetchAll: fetchMessages,
    create: sendMessage,
    clearError,
  } = useChatMessages();
  const { patients, fetchPatients } = usePatients();
  const { items: psychologists, fetchAll: fetchPsychologists } = usePsychologists();

  const [newMessage, setNewMessage] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
    if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
      fetchPatients();
      fetchPsychologists();
    }
  }, [fetchMessages, fetchPatients, fetchPsychologists, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      // El backend espera CreateChatMessageRequest con:
      // PatientId, PsychologistId, MessageText, IsFromPsychologist
      
      let patientId: number | undefined;
      let psychologistId: number | undefined;
      const isFromPsychologist = user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN;

      if (user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) {
        if (!selectedPatient) {
          alert('Por favor selecciona un paciente');
          return;
        }
        patientId = selectedPatient;
        // Necesitamos obtener el psychologistId del usuario actual
        // Por ahora usamos el ID del usuario como psychologistId
        // TODO: Obtener el psychologistId real del usuario
        psychologistId = user.id;
      } else if (user?.role === UserRole.PATIENT) {
        // Para pacientes, necesitamos obtener su patientId
        // Por ahora usamos el ID del usuario como patientId
        // TODO: Obtener el patientId real del usuario
        patientId = user.id;
        // Necesitamos el psychologistId del paciente
        // Por ahora lo dejamos como 0, el backend debería manejarlo
        psychologistId = 0;
      }

      if (!patientId || !psychologistId) {
        alert('No se pudo determinar el paciente o psicólogo');
        return;
      }

      // Crear el objeto con los campos que espera el backend
      const messageData = {
        patientId: patientId,
        psychologistId: psychologistId,
        messageText: newMessage.trim(),
        isFromPsychologist: isFromPsychologist,
      };

      await sendMessage(messageData as any);
      setNewMessage('');
      fetchMessages();
    } catch (err: any) {
      console.error('Error al enviar mensaje:', err);
      alert(err?.message || 'Error al enviar mensaje');
    }
  };

  // Filtrar mensajes según el rol
  const filteredMessages = messages.filter(msg => {
    if (user?.role === UserRole.PATIENT) {
      // Los pacientes solo ven sus propios mensajes
      // TODO: Filtrar por patientId real del usuario
      return true;
    }
    if (user?.role === UserRole.PSYCHOLOGIST) {
      if (selectedPatient) {
        return msg.patientId === selectedPatient;
      }
      return true; // Ver todos los mensajes
    }
    return true;
  });

  const sortedMessages = [...filteredMessages].sort((a, b) => 
    new Date(a.sentAt || a.timestamp || a.createdAt || 0).getTime() - 
    new Date(b.sentAt || b.timestamp || b.createdAt || 0).getTime()
  );

  if (isLoading && !messages.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-200px)]">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[#1E1E1E]">Chat</h1>
        {user?.role === UserRole.PSYCHOLOGIST && patients.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-[#1E1E1E] mb-2">Seleccionar Paciente</label>
            <select
              className="px-4 py-2 border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#57D2B1]"
              value={selectedPatient || ''}
              onChange={(e) => setSelectedPatient(e.target.value ? parseInt(e.target.value) : null)}
            >
              <option value="">Todos los pacientes</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>Paciente #{p.id}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <Alert variant="error" className="mb-6" onClose={clearError}>
          {error}
        </Alert>
      )}

      {/* Área de mensajes */}
      <Card variant="elevated" className="flex-1 flex flex-col mb-4">
        <CardContent className="flex-1 overflow-y-auto p-6">
          {sortedMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-[#6B7280]">
              <p>No hay mensajes aún. ¡Comienza la conversación!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedMessages.map((message) => {
                // Determinar si el mensaje es del usuario actual
                const messageText = message.messageText || message.message || '';
                const isFromPsychologist = message.isFromPsychologist;
                
                const isOwnMessage = (user?.role === UserRole.PATIENT && !isFromPsychologist) ||
                  ((user?.role === UserRole.PSYCHOLOGIST || user?.role === UserRole.ADMIN) && isFromPsychologist);
                
                const sentAt = message.sentAt || message.timestamp || message.createdAt || new Date().toISOString();
                
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                        isOwnMessage
                          ? 'bg-[#57D2B1] text-white'
                          : 'bg-[#F3F4F6] text-[#1E1E1E]'
                      }`}
                    >
                      <p className="text-sm mb-1">{messageText}</p>
                      <p className={`text-xs ${isOwnMessage ? 'text-white/70' : 'text-[#6B7280]'}`}>
                        {new Date(sentAt).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Formulario de envío */}
      <form onSubmit={handleSend} className="flex gap-2">
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="flex-1"
          disabled={isLoading}
        />
        <Button type="submit" isLoading={isLoading} disabled={!newMessage.trim()}>
          Enviar
        </Button>
      </form>
    </div>
  );
}

