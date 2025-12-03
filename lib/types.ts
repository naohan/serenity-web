/**
 * TypeScript types for Serenity API entities
 */

// ==================== ROLE CONSTANTS ====================
export enum UserRole {
  PATIENT = 0,
  PSYCHOLOGIST = 1,
  ADMIN = 2,
  TRAINER = 3,
}

export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: number; // 0=Patient, 1=Psychologist, 2=Admin, 3=Trainer
  createdAt?: string;
  updatedAt?: string;
}

export interface Patient {
  id: number;
  userId?: number;
  psychologistId?: number;
  trainerId?: number;
  name?: string;
  age?: number;
  diagnosis?: string;
  avatarUrl?: string;
  status?: string;
  diseases?: string;
  medicalAdvice?: string;
  initialObjective?: string;
  dateOfBirth?: string;
  gender?: string;
  phoneNumber?: string;
  address?: string;
  emergencyContact?: string;
  medicalHistory?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Psychologist {
  id: number;
  userId?: number;
  licenseNumber?: string;
  specialization?: string;
  yearsOfExperience?: number;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Trainer {
  id: number;
  userId?: number;
  certification?: string;
  specialization?: string;
  yearsOfExperience?: number;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Appointment {
  id: number;
  patientId: number;
  psychologistId?: number;
  trainerId?: number;
  appointmentDate: string;
  duration?: number;
  status?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: number;
  patientId: number;
  psychologistId: number;
  messageText: string;
  isFromPsychologist: boolean;
  sentAt: string;
  readAt?: string;
  // Campos legacy para compatibilidad
  message?: string; // Alias para messageText
  timestamp?: string; // Alias para sentAt
  isRead?: boolean; // Basado en readAt
  createdAt?: string; // Alias para sentAt
}

export interface DailyMood {
  id: number;
  patientId: number;
  mood: number; // sbyte en el backend (1-8)
  date: string; // DateOnly en el backend
  note?: string; // Nota en singular
  createdAt?: string;
  // Campos legacy para compatibilidad
  notes?: string; // Alias para note
  intensity?: number; // No existe en el backend, pero lo mantenemos para compatibilidad
}

export interface EmotionalState {
  id: number;
  patientId: number;
  date: string; // DateOnly en el backend
  emotionalState1?: string; // Nombre de la emoción (campo del backend)
  value?: number; // Valor/intensidad (decimal en el backend)
  createdAt?: string;
  // Campos legacy para compatibilidad
  state?: string; // Alias para emotionalState1
  intensity?: number; // Alias para value
  timestamp?: string; // Alias para date
  notes?: string; // No existe en el backend
}

export interface MoodMetric {
  id: number;
  patientId: number;
  metricType: string;
  value: number;
  date: string;
  createdAt?: string;
}

export interface MentalWellbeingMetric {
  id: number;
  patientId: number;
  metricType: string;
  value: number;
  date: string;
  createdAt?: string;
}

export interface MeditationSession {
  id: number;
  patientId: number;
  duration: number;
  sessionType?: string;
  date: string;
  notes?: string;
  createdAt?: string;
}

export interface StressLevelByTime {
  id: number;
  patientId: number;
  stressLevel: number;
  timeOfDay: string;
  date: string;
  createdAt?: string;
}

export interface PatientNote {
  id: number;
  patientId: number;
  psychologistId?: number;
  note: string;
  date: string;
  createdAt?: string;
}

export interface InsightAndRecommendation {
  id: number;
  patientId: number;
  psychologistId?: number;
  title: string;
  description: string;
  type?: string;
  priority?: string;
  createdAt?: string;
  updatedAt?: string;
  // Campos legacy para compatibilidad
  insight?: string; // Alias para description
  recommendation?: string; // Alias para description
  date?: string; // Alias para createdAt
}

export interface PatientReport {
  id: number;
  patientId: number;
  reportType: string;
  content: string;
  generatedDate: string;
  createdAt?: string;
}

export interface Prescription {
  id: number;
  patientId: number;
  psychologistId?: number;
  medication: string;
  dosage?: string;
  instructions?: string;
  startDate: string;
  endDate?: string;
  createdAt?: string;
}

export interface NoteSuggestion {
  id: number;
  patientId: number;
  suggestion: string;
  category?: string;
  createdAt?: string;
}

// ==================== AUTH TYPES ====================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: number; // 0=Patient, 1=Psychologist, 2=Admin, 3=Trainer
}

export interface AuthResponse {
  token: string;
  user: User;
  expiresIn?: number;
}

// ==================== AI TYPES ====================

export interface GenerateInsightsRequest {
  patientId: number;
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

export interface AnalyzeNotesRequest {
  notes: string[];
}

export interface TrendsQuery {
  startDate?: string;
  endDate?: string;
}

export interface TrendData {
  date: string;
  value: number;
  category?: string;
}

// ==================== SIMULATION TYPES ====================

export interface StressSimulationRequest {
  patientId: number;
  stressLevel: number;
}

export interface WellbeingSimulationRequest {
  patientId: number;
  wellbeingScore: number;
}

export interface MeditationSimulationRequest {
  patientId: number;
  duration: number;
  sessionType?: string;
}

export interface FullDaySimulationRequest {
  patientId: number;
  date: string;
}

// ==================== API RESPONSE TYPES ====================

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

