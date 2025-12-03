/**
 * API Routes Configuration
 * Centralized routes for all Serenity backend endpoints
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://serenity-9svt.onrender.com/api';

export const apiRoutes = {
  // ==================== AUTH ====================
  auth: {
    register: () => `${API_BASE_URL}/Auth/register`,
    login: () => `${API_BASE_URL}/Auth/login`,
    googleLogin: () => `${API_BASE_URL}/Auth/google`,
  },

  // ==================== USERS ====================
  users: {
    getAll: () => `${API_BASE_URL}/Users`,
    getById: (id: number) => `${API_BASE_URL}/Users/${id}`,
    create: () => `${API_BASE_URL}/Users`,
    update: (id: number) => `${API_BASE_URL}/Users/${id}`,
    delete: (id: number) => `${API_BASE_URL}/Users/${id}`,
  },

  // ==================== PATIENTS ====================
  patients: {
    getAll: () => `${API_BASE_URL}/Patients`,
    getById: (id: number) => `${API_BASE_URL}/Patients/${id}`,
    create: () => `${API_BASE_URL}/Patients`,
    update: (id: number) => `${API_BASE_URL}/Patients/${id}`,
    delete: (id: number) => `${API_BASE_URL}/Patients/${id}`,
  },

  // ==================== PSYCHOLOGISTS ====================
  psychologists: {
    getAll: () => `${API_BASE_URL}/Psychologists`,
    getById: (id: number) => `${API_BASE_URL}/Psychologists/${id}`,
    create: () => `${API_BASE_URL}/Psychologists`,
    update: (id: number) => `${API_BASE_URL}/Psychologists/${id}`,
    delete: (id: number) => `${API_BASE_URL}/Psychologists/${id}`,
  },

  // ==================== TRAINERS ====================
  trainers: {
    getAll: () => `${API_BASE_URL}/Trainers`,
    getById: (id: number) => `${API_BASE_URL}/Trainers/${id}`,
    create: () => `${API_BASE_URL}/Trainers`,
    update: (id: number) => `${API_BASE_URL}/Trainers/${id}`,
    delete: (id: number) => `${API_BASE_URL}/Trainers/${id}`,
  },

  // ==================== APPOINTMENTS ====================
  appointments: {
    getAll: () => `${API_BASE_URL}/Appointments`,
    getById: (id: number) => `${API_BASE_URL}/Appointments/${id}`,
    create: () => `${API_BASE_URL}/Appointments`,
    update: (id: number) => `${API_BASE_URL}/Appointments/${id}`,
    delete: (id: number) => `${API_BASE_URL}/Appointments/${id}`,
  },

  // ==================== CHAT MESSAGES ====================
  chatMessages: {
    getAll: () => `${API_BASE_URL}/ChatMessages`,
    getById: (id: number) => `${API_BASE_URL}/ChatMessages/${id}`,
    create: () => `${API_BASE_URL}/ChatMessages`,
    update: (id: number) => `${API_BASE_URL}/ChatMessages/${id}`,
    delete: (id: number) => `${API_BASE_URL}/ChatMessages/${id}`,
  },

  // ==================== DAILY MOODS ====================
  dailyMoods: {
    getAll: () => `${API_BASE_URL}/DailyMoods`,
    getById: (id: number) => `${API_BASE_URL}/DailyMoods/${id}`,
    create: () => `${API_BASE_URL}/DailyMoods`,
    update: (id: number) => `${API_BASE_URL}/DailyMoods/${id}`,
    delete: (id: number) => `${API_BASE_URL}/DailyMoods/${id}`,
  },

  // ==================== EMOTIONAL STATES ====================
  emotionalStates: {
    getAll: () => `${API_BASE_URL}/EmotionalStates`,
    getById: (id: number) => `${API_BASE_URL}/EmotionalStates/${id}`,
    create: () => `${API_BASE_URL}/EmotionalStates`,
    update: (id: number) => `${API_BASE_URL}/EmotionalStates/${id}`,
    delete: (id: number) => `${API_BASE_URL}/EmotionalStates/${id}`,
  },

  // ==================== MOOD METRICS ====================
  moodMetrics: {
    getAll: () => `${API_BASE_URL}/MoodMetrics`,
    getById: (id: number) => `${API_BASE_URL}/MoodMetrics/${id}`,
    create: () => `${API_BASE_URL}/MoodMetrics`,
    update: (id: number) => `${API_BASE_URL}/MoodMetrics/${id}`,
    delete: (id: number) => `${API_BASE_URL}/MoodMetrics/${id}`,
  },

  // ==================== MENTAL WELLBEING METRICS ====================
  mentalWellbeingMetrics: {
    getAll: () => `${API_BASE_URL}/MentalWellbeingMetrics`,
    getById: (id: number) => `${API_BASE_URL}/MentalWellbeingMetrics/${id}`,
    create: () => `${API_BASE_URL}/MentalWellbeingMetrics`,
    update: (id: number) => `${API_BASE_URL}/MentalWellbeingMetrics/${id}`,
    delete: (id: number) => `${API_BASE_URL}/MentalWellbeingMetrics/${id}`,
  },

  // ==================== MEDITATION SESSIONS ====================
  meditationSessions: {
    getAll: () => `${API_BASE_URL}/MeditationSessions`,
    getById: (id: number) => `${API_BASE_URL}/MeditationSessions/${id}`,
    create: () => `${API_BASE_URL}/MeditationSessions`,
    update: (id: number) => `${API_BASE_URL}/MeditationSessions/${id}`,
    delete: (id: number) => `${API_BASE_URL}/MeditationSessions/${id}`,
  },

  // ==================== STRESS LEVELS BY TIME ====================
  stressLevelsByTime: {
    getAll: () => `${API_BASE_URL}/StressLevelsByTime`,
    getById: (id: number) => `${API_BASE_URL}/StressLevelsByTime/${id}`,
    create: () => `${API_BASE_URL}/StressLevelsByTime`,
    update: (id: number) => `${API_BASE_URL}/StressLevelsByTime/${id}`,
    delete: (id: number) => `${API_BASE_URL}/StressLevelsByTime/${id}`,
  },

  // ==================== PATIENT NOTES ====================
  patientNotes: {
    getAll: () => `${API_BASE_URL}/PatientNotes`,
    getById: (id: number) => `${API_BASE_URL}/PatientNotes/${id}`,
    create: () => `${API_BASE_URL}/PatientNotes`,
    update: (id: number) => `${API_BASE_URL}/PatientNotes/${id}`,
    delete: (id: number) => `${API_BASE_URL}/PatientNotes/${id}`,
  },

  // ==================== INSIGHTS AND RECOMMENDATIONS ====================
  insightsAndRecommendations: {
    getAll: () => `${API_BASE_URL}/InsightsAndRecommendations`,
    getById: (id: number) => `${API_BASE_URL}/InsightsAndRecommendations/${id}`,
    create: () => `${API_BASE_URL}/InsightsAndRecommendations`,
    update: (id: number) => `${API_BASE_URL}/InsightsAndRecommendations/${id}`,
    delete: (id: number) => `${API_BASE_URL}/InsightsAndRecommendations/${id}`,
  },

  // ==================== PATIENT REPORTS ====================
  patientReports: {
    getAll: () => `${API_BASE_URL}/PatientReports`,
    getById: (id: number) => `${API_BASE_URL}/PatientReports/${id}`,
    create: () => `${API_BASE_URL}/PatientReports`,
    update: (id: number) => `${API_BASE_URL}/PatientReports/${id}`,
    delete: (id: number) => `${API_BASE_URL}/PatientReports/${id}`,
  },

  // ==================== PRESCRIPTIONS ====================
  prescriptions: {
    getAll: () => `${API_BASE_URL}/Prescriptions`,
    getById: (id: number) => `${API_BASE_URL}/Prescriptions/${id}`,
    create: () => `${API_BASE_URL}/Prescriptions`,
    update: (id: number) => `${API_BASE_URL}/Prescriptions/${id}`,
    delete: (id: number) => `${API_BASE_URL}/Prescriptions/${id}`,
  },

  // ==================== NOTE SUGGESTIONS ====================
  noteSuggestions: {
    getAll: () => `${API_BASE_URL}/NoteSuggestions`,
    getById: (id: number) => `${API_BASE_URL}/NoteSuggestions/${id}`,
    create: () => `${API_BASE_URL}/NoteSuggestions`,
    update: (id: number) => `${API_BASE_URL}/NoteSuggestions/${id}`,
    delete: (id: number) => `${API_BASE_URL}/NoteSuggestions/${id}`,
  },

  // ==================== AI ====================
  ai: {
    generateInsights: (patientId: number) => `${API_BASE_URL}/AI/patient/${patientId}/generate-insights`,
    analyzeNotes: () => `${API_BASE_URL}/AI/notes/analyze`,
    getTrends: (patientId: number, startDate?: string, endDate?: string) => {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      const queryString = params.toString();
      return `${API_BASE_URL}/AI/patient/${patientId}/trends${queryString ? `?${queryString}` : ''}`;
    },
    getInsights: (patientId: number) => `${API_BASE_URL}/AI/patient/${patientId}/insights`,
  },

  // ==================== SIMULATION ====================
  simulation: {
    stress: () => `${API_BASE_URL}/Simulation/stress`,
    wellbeing: () => `${API_BASE_URL}/Simulation/wellbeing`,
    meditation: () => `${API_BASE_URL}/Simulation/meditation`,
    fullDay: () => `${API_BASE_URL}/Simulation/full-day`,
  },
} as const;

