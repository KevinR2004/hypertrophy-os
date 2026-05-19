# Hypertrophy Tracker - TODO

## ✅ Completed Features

### Core System
- [x] Database schema for workout plan and progress tracking
- [x] tRPC routers for workout plan and progress
- [x] User authentication with Manus OAuth
- [x] Responsive design for mobile use in the gym
- [x] Seed data with 5-day hypertrophy plan (Push-Pull-Legs-Upper-Lower)

### Workout Tracking
- [x] Home page with workout plan overview
- [x] Workout day detail page with exercise list
- [x] Progress tracking form (sets, reps, weight)
- [x] Progress history visualization
- [x] Rest timer in workout day page with presets (60s, 90s, 120s)

### Nutrition & Supplementation
- [x] Supplementation and nutrition page with protocol for 6-7 PM training
- [x] Meal tracking with macro goals (Protein: 167g, Carbs: 240g, Fats: 40g, Calories: 2600)
- [x] Daily macro progress bars
- [x] Meal entry form with macronutrient tracking

### Progress Analytics
- [x] Progress charts with Recharts (weight progression per exercise)
- [x] Volume tracking charts (total volume per exercise over time)
- [x] Exercise selector for individual progress visualization
- [x] Export workout data to CSV
- [x] Export workout data to PDF with jsPDF

### Supplement Reminders
- [x] Push notifications for supplement reminders
- [x] Supplement reminder configuration page
- [x] Individual toggle for each reminder (Creatina 7:30 AM, Citrulina 5:30 PM, Restore 11:00 PM)
- [x] Test notification functionality
- [x] LocalStorage persistence for reminder preferences
- [x] Browser notification permission handling

### Testing
- [x] Unit tests for authentication (auth.logout.test.ts)
- [x] Unit tests for progress tracking (progress.test.ts)
- [x] Database function coverage
- [x] Max weight and volume calculation validation

### Physical Progress Tracking
- [x] Progress logging with weight and body measurements (waist, chest, arms, legs)
- [x] Photo upload functionality (front, back, side) with Base64 encoding
- [x] Photo gallery in progress history
- [x] Database schema with longtext fields for Base64 photos
- [x] Image compression (max 1MB per photo) to optimize database size
- [x] Privacy mode (blur) for photos - enabled by default for gym use
- [x] Hover-to-reveal functionality for blurred photos
- [x] Lazy loading (infinite pagination) - loads 5 records at a time
- [x] Cursor-based pagination for optimal performance
- [x] Date selector for retroactive progress logging (up to 2 years back)
- [x] Delete functionality with security validation (only own records)
- [x] Confirmation dialog before deletion
- [x] Real-time UI updates after delete
- [x] Comparación Antes/Después with interactive slider (ReactCompareSlider)
- [x] Dashboard Estadístico with weight trend charts (Recharts)
- [x] Progress statistics (total records, weight change, average, min/max)
- [x] Navigation buttons in Progress page header
- [x] Backend functions for comparison and analytics

### Workout Registration & Tracking (FASE 1)
- [x] Seed data with 3 standard routines (PPL, Upper/Lower, Full Body)
- [x] 10 workout days with 36 exercises
- [x] WorkoutTracker component for session registration
- [x] Exercise set tracking (weight, reps, RPE)
- [x] Progressive overload suggestions
- [x] Previous session history display
- [x] Session notes tracking

### Micro-interacciones & Celebración
- [x] Sonidos generados por Web Audio API (sin archivos externos)
- [x] Componente SetCompletionCelebration con confeti
- [x] Mensajes personalizados (sobrecarga progresiva, volumen alto)
- [x] Auto-cierre después de 4 segundos
- [x] Integración en WorkoutTracker
- [x] Botón "Hecho" para triggerear celebración

## 🚀 Future Enhancements (Optional)

### FASE 2: Design & Branding (COMPLETADO)
- [x] Tema Cyberpunk con paleta neón (#00ff88, #ff006e, #00d9ff)
- [x] Tipografía: Space Grotesk + Inter + JetBrains Mono
- [x] Efectos de glow, glassmorphism, gradientes
- [x] Variables CSS personalizadas

### Ejercicios Alternativos (COMPLETADO)
- [x] Campo alternative_exercise_id en BD
- [x] 22 pares de ejercicios con alternativas
- [x] Botón Shuffle en WorkoutTracker
- [x] Toggle entre ejercicio original y alternativa

### Sistema de Notificaciones (COMPLETADO)
- [x] Tabla notification_preferences en BD
- [x] Endpoints tRPC para preferencias
- [x] Lógica de verificación de recordatorios
- [x] Soporte para workout, progress, supplement, achievement

### FASE 3: Onboarding & AI
- [ ] User quiz for routine selection
- [ ] Routine generator
- [x] Exercise substitution logic (via alternative_exercise_id)
- [ ] AI recommendations

### FASE 4: Gamification
- [ ] Streak tracking
- [ ] Achievement badges
- [ ] Volume progression
- [ ] Leaderboard

### Analytics & Insights
- [ ] Weekly/monthly progress summary dashboard
- [ ] 1RM (one-rep max) prediction calculator
- [ ] Progress photos with side-by-side comparison
- [ ] Comparative charts between exercises
- [ ] Body weight tracking and trends

### Training Improvements
- [ ] Total workout duration timer
- [ ] Fatigue/RPE (Rate of Perceived Exertion) tracking per session
- [ ] Automatic progression suggestions
- [ ] Wearable integration (Garmin, Apple Watch)
- [ ] Video form check uploads

### Nutrition Enhancements
- [ ] Food database with search
- [ ] Barcode scanner for packaged foods
- [ ] Recipe builder with automatic macro calculation
- [ ] Meal planning calendar
- [ ] Water intake tracking

### Social Features
- [ ] Share progress with friends
- [ ] Leaderboards
- [ ] Training groups/communities
- [ ] Coach messaging system

### Technical Improvements
- [ ] PWA (Progressive Web App) for offline use
- [ ] Offline mode with sync
- [ ] Automatic cloud backup
- [ ] Dark/light theme toggle
- [ ] Multi-language support
- [ ] Voice input for logging sets

## 📌 Important Notes

### Training Schedule
- Training time: 6-7 PM on weekdays
- Tuesday: Classes until 7 PM (requires schedule adjustment)
- 5-day split: Push-Pull-Legs-Upper-Lower

### Supplementation Protocol
- **CRITICAL**: No caffeine after 5:30 PM (sleep interference)
- Creatine: 5g daily with breakfast (7:30 AM)
- Citrulline Malate: 6-8g 30-45 min pre-workout (5:30 PM)
- Omega-3: 3x daily with meals
- Isopure: 40g post-workout
- Restore: 1 cap 1 hour before sleep (11:00 PM)

### Daily Macros
- Protein: 167g (2.2g/kg × 76kg bodyweight)
- Carbohydrates: 240g
- Fats: 40g
- Total Calories: ~2600 kcal

### Progression Strategy
- RIR (Reps in Reserve): 1-2 for main lifts
- Increase weight when all sets completed at high end of rep range
- Focus areas: Legs, Chest, Arms, Back
- Calisthenics skills: Full Planche, Front Lever, HSPU progression


## 🔧 Bug Fixes / Improvements in Progress

- [x] Permitir registro de ejercicios individualmente (guardar progreso por ejercicio conforme se completa, no toda la sesión de una vez)
- [x] Historial de pesos anteriores: Mostrar el peso usado en la sesión anterior para cada ejercicio
- [x] Modo offline: Guardar datos localmente si se pierde conexión y sincronizar al reconectar
- [x] Notas por ejercicio: Campo para escribir notas personales en cada ejercicio
- [x] Temporizador de entrenamiento total: Cronómetro que mida la duración de cada sesión
- [x] Registro de RPE/Fatiga: Selector de nivel de esfuerzo percibido (1-10) por ejercicio
- [x] Comparación de sesiones: Vista que compare sesión actual vs anterior del mismo día


## 🏠 Plan de Entrenamiento en Casa (Vacaciones)

- [ ] Diseñar plan de 2 semanas de entrenamiento en casa sin equipamiento
- [ ] Agregar tabla de planes de vacaciones a la base de datos
- [ ] Crear página de selección entre plan de gym y plan de vacaciones
- [ ] Adaptar recordatorios de suplementos para plan de vacaciones
- [ ] Integrar plan de vacaciones en la navegación principal


### Restaurar Rutina Personalizada del Usuario
- [x] Crear tabla `customRoutines` en BD para rutinas personalizadas
- [x] Insertar rutina personalizada del usuario (5 días: Push, Pull, Legs, Upper, Lower)
- [x] Actualizar WorkoutPlan para mostrar rutina personalizada al inicio
- [x] Agregar lógica de acceso (solo el usuario ve su rutina)
- [x] Separar visualmente rutina personalizada de rutinas estándar
- [x] Endpoints tRPC para obtener rutinas personalizadas
- [x] Funciones de BD para consultar rutinas personalizadas


## 🔧 FASE ACTUAL: Reparación de Rutina Personalizada Vacía (COMPLETADA)

### Problemas Identificados y Resueltos
- [x] Rutina personalizada mostraba VACÍA en la BD (no había ejercicios)
- [x] Seed data ejecutado correctamente (5 días × 6 ejercicios = 30 ejercicios)
- [x] Duplicados eliminados de la BD
- [x] Función `getUserCustomWorkoutDays` actualizada para incluir ejercicios

### Interfaz Mejorada
- [x] Acordeón colapsable para cada día (expandir/contraer)
- [x] 5 colores neón distintos para cada día (#00ff88, #ff006e, #00d9ff, #b300ff, #ffff00)
- [x] Primer día expandido por defecto
- [x] Ejercicios visibles dentro del acordeón
- [x] Botón "Comenzar Entrenamiento" en cada día
- [x] Tema cyberpunk aplicado (fondo oscuro, glow effects)
- [x] Eliminación de rutinas estándar de la UI

### Testing
- [x] Compilación sin errores de TypeScript
- [x] Servidor de desarrollo ejecutándose correctamente
- [x] Datos en BD verificados (5 días con ejercicios)


## 🐛 BUG CRÍTICO: Sesión Vacía al Comenzar Entrenamiento

### Problema Identificado
- [x] La página /workout/[id] muestra el encabezado pero NO los ejercicios
- [x] El usuario no puede registrar sets/reps/peso porque no hay inputs
- [x] Los ejercicios se ven en el Dashboard (Accordion) pero desaparecen al entrar

### Causa Técnica
- La página WorkoutDay no estaba cargando los ejercicios del día personalizado
- Faltaba la relación entre customWorkoutDays y customExercises en el frontend

### Solución Implementada
- [x] Modificar WorkoutDay.tsx para cargar ejercicios de customExercises
- [x] Asegurar que los inputs de sets/reps/peso aparezcan para cada ejercicio
- [x] Mantener el orden de ejercicios (orderIndex)
- [x] Detectar automáticamente si es día estándar o personalizado


## 🐛 BUG: Inputs Numéricos Bloqueados (Reps y Peso)

### Problema Identificado
- [x] Los campos de Reps y Peso (type="number") no permiten escritura
- [x] El textarea de notas SÍ funciona correctamente
- [x] Causa: Loop infinito en useEffect por referencia inestable de exercises

### Solución Implementada
- [x] Agregar useMemo para estabilizar referencia de exercises
- [x] Mejorar onChange con Number() y manejo de isNaN
- [x] Agregar min="0" y step="0.5" para mejor UX
- [x] Verificado: inputs funcionan y datos se guardan correctamente


## 🐛 BUGS EN MI PROGRESO

### Bug 1: Dropdown de Ejercicios Vacío
- [x] El Combobox "Selecciona un ejercicio" no mostraba opciones
- [x] La query no extraía nombres únicos de ejercicios
- [x] Solución: Creada función getUniqueLoggedExercises() con DISTINCT + inArray

### Bug 2: Títulos Mostrando ID en lugar de Nombre
- [x] Las tarjetas mostraban "Día 30016" (ID interno)
- [x] Ahora muestra el nombre del día (ej. "Push (Pectoral y HSPU)")
- [x] Solución: Creada función getUserSessionsWithDetails() con datos del día

### Bug 3: Tarjetas No Clickeables
- [x] Las tarjetas del historial no tenían navegación
- [x] Solución: Envueltas en Link hacia /session/{id}


## 🔧 NUEVA TAREA: Crear Página de Detalle de Sesión

### Problema
- [x] Al hacer clic en una sesión del historial, mostraba "Page Not Found"
- [x] La ruta /session/[id] no existía en el código

### Solución Implementada
- [x] Crear endpoint tRPC: progress.getSessionById (incluir ejercicios realizados)
- [x] Crear función DB: getSessionByIdWithDetails (sesión + logs + ejercicios)
- [x] Crear página: client/src/pages/SessionDetail.tsx
- [x] Registrar ruta en App.tsx: /session/:id
- [x] Vista de solo lectura (sin inputs editables, sin botón guardar)
- [x] Mostrar: nombre del día, fecha, ejercicios con reps y peso realizados
- [x] Estadísticas por ejercicio (total series, total reps, peso máx, volumen)


## 🧪 MÓDULO SUPLEMENTOS (Versión Final) - COMPLETADO

### Lógica de Interacción
- [x] Modal de confirmación al finalizar entrenamiento ("¿Qué suplementos consumiste hoy?")
- [x] Checkboxes activados por defecto según configuración
- [x] Campo numérico para ajustar dosis antes de confirmar
- [x] Resta a BD solo después de confirmar (no automática)

### Backend
- [x] Crear tabla `supplements` en schema.ts
- [x] Crear tabla `supplement_logs` para historial de consumo
- [x] Crear seed data con valores estimados del usuario
- [x] Endpoints tRPC: getSupplements, logConsumption, updateStock, batchLogConsumption

### Frontend
- [x] Actualizar página Suplementos.tsx con inventario real
- [x] Mostrar alertas de stock bajo (lowStockAlert)
- [ ] Sección "Diarios" con check manual en Dashboard (pendiente)
- [x] Modal de checkout al finalizar entrenamiento (SupplementCheckoutModal)
- [x] Botón "Ajustar" (✏️) para editar cantidad manualmente en cada producto
- [x] Barras de progreso con porcentaje de stock
- [x] Categorías: Pre-Workout, Post-Workout, General Health, Sleep, Stimulant

### Suplementos cargados
- [x] L-Citrulline Malate 2:1 (Nutricost) - 2.5 scoops/dosis - 45/100 scoops
- [x] Isopure Zero Carb Vainilla - 1 scoop/dosis - 20/44 scoops
- [x] Creatina Monohidratada (MEG) - 1 scoop/dosis - 25/49 scoops
- [x] Restore Cortisol Support (Sascha) - 4 caps/dosis - 60/120 caps
- [x] Omega 3 Fish Oil (Windmill) - 3 softgels/dosis - 45/90 softgels
- [x] Caffeine Caps 100mg (Gold) - opcional - 90/90 caps


## 🔗 INTEGRACIÓN NOTION (Panel de Control) - COMPLETADO

### Objetivo
- [x] Notion = "Panel de Control" (metas y visualización)
- [x] Hypertrofit = "Herramienta de Campo" (registro en gym)
- [x] Sincronización automática al finalizar entrenamiento

### Backend
- [x] Configurar NOTION_TOKEN como secret
- [x] Extraer Database ID del link proporcionado (2db6150314fc80568d75d8503c598c92)
- [x] Crear función syncToNotion() en server/_core/notion.ts
- [x] Implementar endpoint tRPC: notion.syncSession
- [x] Test de integración pasando (server/notion.test.ts)

### Campos enviados a Notion
- [x] Entrenamiento / Registro: (title) Ej: "Push (Pectoral y HSPU)"
- [x] Grupo muscular: (multi_select) Ej: ["Pectoral", "Hombro", "Tríceps"]
- [x] Fecha: (date) Fecha del entrenamiento
- [x] Kcal Reales: (number) Total calorías del día (opcional)
- [x] ✅ Cumplido: (checkbox) True

### Frontend
- [x] Integrado en SupplementCheckoutModal al finalizar sesión
- [x] Toast de confirmación: "📝 Sincronizado con Notion"
- [x] Manejo de errores con toast de warning
- [x] Sincroniza incluso si se omite el checkout de suplementos



## 🚀 FASE 2: Correcciones Críticas UX + Calistenia

### PARTE A: Correcciones Críticas de UX (Prioridad Alta)

#### 1. Draft Saving (Anti-Frustración)
- [x] Problema: Al bloquear móvil o cambiar app, se borran inputs no guardados
- [x] Solución: Hook usePersistentInput guarda estado en localStorage
- [x] Al recargar, hidratar formulario con datos guardados

#### 2. Cronómetro en Background (Delta Timer)
- [x] Problema: Timer de descanso se detiene cuando pantalla se apaga
- [x] Solución: Hook useDeltaTimer con cálculo por Delta
- [x] Fórmula: Tiempo Restante = Duración - (Date.now() - HoraInicio)

#### 3. Soporte Offline (Optimistic UI)
- [ ] Problema: Fallos al guardar sets en zonas con mala señal
- [ ] Solución: Actualizaciones optimistas + cola de peticiones en background

#### 4. Duración de Sesión
- [x] Hook useSessionDuration para cronómetro global
- [x] Guarda duration_minutes al finalizar sesión
- [x] Calcula densidad de entrenamiento

### PARTE B: Adaptación para Calistenia e Isometría

#### 1. Cambios en Schema BD
- [x] Agregar campo metricType a exercises ('reps', 'time', 'distance')
- [x] Agregar campo addedWeight a exerciseLogs (lastre + o asistencia -)
- [x] Agregar campo duration a exerciseLogs (segundos bajo tensión)
- [x] Migración ejecutada exitosamente

#### 2. Lógica de UI
- [x] Componente ExerciseInput dinámico creado
- [x] Si metricType === 'time', muestra cronómetro con Play/Stop
- [x] Componente AddedWeightInput para Lastre/Asistencia

### PARTE C: Tema Visual Cyberpunk (Ya implementado)
- [x] Paleta: #0a0e27 (fondo), #00ff88 (primario), #ff006e (secundario), #00d9ff (acento)
- [x] Tipografía: Space Grotesk, Inter, JetBrains Mono
- [x] Efectos: Glassmorphism, glow

### PARTE D: Ejercicios Alternativos (Ya implementado)
- [x] Campo alternative_exercise_id en BD
- [x] Botón Shuffle en WorkoutTracker

### PARTE E: Scripts Base
- [x] Utilidad de sonido (playSuccessSound) ya implementada
- [x] Seed de rutinas ya implementado



## 🚀 FASE 3: UX Calistenia + Módulo Nutrición

### Ajustes UX Calistenia (Prioridad Alta)
- [x] Cuenta Regresiva 3s: Al dar Play en isométricos, mostrar 3, 2, 1 antes de iniciar cronómetro
- [x] Vibración (Haptic): Vibrar al terminar cuenta regresiva y al finalizar descanso
- [x] Botón Reset: Reiniciar cronómetro a 0 si falló la entrada al ejercicio
- [x] Full Touch Stop: Toda la pantalla funciona como botón Stop en ejercicios isométricos
- [x] Wake Lock Inteligente: Pantalla siempre encendida SOLO mientras corre cronómetro isométrico

### Módulo Nutrición - Backend
- [x] Schema BD: Tabla nutrition_plans y nutrition_meals
- [x] Seed Data: Plan "Proyecto Superhéroe" (2,500 kcal, Hipertrofia)
- [x] Endpoints tRPC: getNutritionPlan, getMeals

### Módulo Nutrición - Frontend
- [x] Componente NutritionCard.tsx con lógica visual
- [x] Regla de Fusión: Ingrediente + Cantidad en misma línea
- [x] Código de Color Semáforo: Rojo=Proteínas, Azul=Carbos, Verde=Vegetales
- [x] Icono Hidratación: Gota 💧 en cada tarjeta
- [x] Tooltip equivalencias: Click en ingrediente muestra alternativas
- [x] Página Nutrition.tsx con todas las comidas del día
- [x] Ruta /nutricion en App.tsx


## 🔀 MERGE QUIRÚRGICO: App_Final → Manus
- [x] Nutrition.tsx: Mejor manejo de errores (sesión expirada, error genérico, retry:false)
- [x] Supplements.tsx: Info Card colapsable "¿Cómo funciona?" + mejor formato dosis
- [x] Progress.tsx: Tipos explícitos + mejor manejo de dayName (ya estaba integrado en Manus)
- [x] GlobalWorkoutTimer.tsx: Copiar componente nuevo de timer global
- [x] Generar ZIP completo del proyecto para descarga local en Mac


## 🐛 BUGS REPORTADOS (Post FASE 1-4)
- [x] Bug 1: Draft Saving no restaura reps/peso/tiempo al recargar (datos vuelven a 0)
  - Fix: Flag `draftRestored` evita que useEffect de inicialización sobreescriba draft restaurado
  - Fix: Timestamp de expiración (24h) para drafts viejos
- [x] Bug 2: Temporizador de descanso no sincroniza offline (apagar pantalla 1min, al volver faltaban 11s en vez de 0)
  - Fix: RestTimer reescrito con Delta Timer (Date.now() - startTime)
  - Fix: Persistencia en localStorage para sobrevivir pantalla apagada
  - Fix: Recalculación automática al volver de visibilitychange
- [x] Bug 3: Verificar Wake Lock funciona correctamente en móvil
  - Fix: Eliminado loop infinito por dependencia de wakeLock en useEffect
  - Fix: Usar useRef para wakeLock + solo depender de isSessionActive
  - Fix: Re-adquirir Wake Lock al volver de visibilitychange
- [x] Bug 4: Media References (botones imagen/video) no visibles en UI
  - Fix: Botones siempre visibles (opacidad reducida si no hay URL)
  - Fix: Toast informativo cuando no hay media disponible
  - Fix: Seed de 31 ejercicios con URLs de YouTube embed
- [x] Bug 5: Git push a GitHub con arreglos definitivos
  - Repositorio: https://github.com/KevinR2004/hypertrophy-os
  - Push exitoso con todos los commits incluyendo fixes de Bugs 1-4


## 🔄 ACTUALIZACIÓN DE RUTINA: Estética Iron Man y Fuerza Olímpica (6 días)
- [x] Reemplazar rutina actual (5 días PPL-Upper-Lower) con nueva rutina de 6 días
- [x] Día 1: Fuerza Olímpica Superior (Empuje) - Planche + Press + Laterales + Tríceps
- [x] Día 2: Fuerza Olímpica Tracción (Jalón) - Front Lever + Dominadas + Remo + Bíceps
- [x] Día 3: Fuerza Inferior (Cuádriceps) - Sentadilla + Prensa + Hollow Body Hold
- [x] Día 4: Volumen Superior (V-Taper) + Técnica - Micro-Dosis + Press Militar + Remo
- [x] Día 5: Fuerza Inferior (Femorales) - Peso Muerto + Zancadas + Hip Thrust
- [x] Día 6: Brazos, Tendones y Flexibilidad Olímpica - Protocolo Tendones + Movilidad
- [x] Actualizar seed de media URLs para ejercicios nuevos (42/42 con video)
- [x] Actualizar protocolo de suplementos (Vitamina C nueva, Citrulina 3 scoops, Cafeína 1 cap, Restore 2 caps)
- [x] Push a GitHub con nueva rutina (c6b3bc5)


## 🐛 BUG: Datos guardados desaparecen al recargar/salir (Post Rutina v2)
- [x] Bug: Series guardadas (reps, peso, tiempos isométricos) desaparecen al recargar página o salir
- [x] Diagnosticar: verificar si handleSaveSet realmente persiste en BD o solo en estado local
  - handleSaveSet sí guarda en BD, pero al recargar solo se restauraba del draft localStorage
- [x] Fix: Asegurar que al recargar se restauren los datos guardados desde BD
  - Ahora usa trpcUtils.progress.getSessionLogs.fetch() para cargar logs de BD al restaurar
  - Restauración automática sin prompt (los datos están seguros en BD)
- [x] Fix: Tiempos de ejercicios isométricos también deben persistir
  - Campo duration se restaura correctamente desde BD

## ✨ FEATURE: Cronómetro de duración de sesión en header
- [x] Agregar cronómetro visible junto al indicador "Online" en el header de WorkoutDay
- [x] Mostrar tiempo transcurrido desde inicio de sesión (HH:MM:SS)
- [x] Persistir inicio de sesión en localStorage para sobrevivir recargas
  - Usa Date.now() delta timer (mismo patrón que RestTimer)
  - Se limpia al finalizar sesión


## 🚀 NUEVAS MEJORAS (Mayo 2026)
- [x] Feature 1: Confirmación doble para salir de sesión de entrenamiento (tocar retroceder 2 veces)
  - Botón retroceder muestra "Toca otra vez para salir" durante 3s antes de navegar
- [x] Feature 2: Notas personales persistentes + mostrar nota de última sesión arriba
  - Tabla exercise_notes en BD para persistir notas por ejercicio por sesión
  - Endpoint saveExerciseNotes guarda al finalizar sesión
  - Endpoint getLastSessionNotes obtiene notas de la sesión anterior
  - UI muestra nota anterior arriba del textarea actual
- [x] Feature 3: Selector de rutina en Home (Rutina Completa vs Rutina 1 Hora)
  - [x] Pantalla de selección con 2 tarjetas grandes (lime + cyan)
  - [x] Transición animada entre selección y vista de rutina (opacity + scale)
  - [x] Persistencia de elección en localStorage
  - [x] Botón "← Cambiar de rutina" para volver
  - [x] Reutilización de componentes existentes (Días + Acordeón)
  - [x] CTA: "¿Empezar entrenamiento?"
- [x] Seed de Rutina 1 Hora (7 días, 44 ejercicios)
- [ ] Push a GitHub con todas las mejoras
