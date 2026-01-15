# Instrucciones para Limpiar y Recargar Datos

## Problema
Solo aparecen 2 aplicantes en lugar de los 50 generados porque localStorage tiene datos antiguos.

## ✅ Solución MÁS FÁCIL (Nuevo Botón de Desarrollo)

1. Ve a la página `/admin/applicants`
2. En la esquina superior derecha verás un botón **"🔄 Reset Data"** (solo visible en modo desarrollo)
3. Haz clic en el botón
4. Confirma la acción
5. La página se recargará automáticamente con 50 aplicantes frescos

## Otras Soluciones

### Opción 1: Desde la Consola del Navegador

1. Abre la aplicación en el navegador
2. Abre las DevTools (F12 o Ctrl+Shift+I)
3. Ve a la pestaña "Console"
4. Ejecuta este comando:

```javascript
localStorage.clear();
location.reload();
```

### Opción 2: Desde Application/Storage

1. Abre las DevTools (F12)
2. Ve a la pestaña "Application" (Chrome) o "Storage" (Firefox)
3. En el menú lateral, expande "Local Storage"
4. Haz clic en tu dominio (localhost:5173 o similar)
5. Haz clic derecho y selecciona "Clear"
6. Recarga la página (F5)

### Opción 3: Modo Incógnito

1. Abre la aplicación en una ventana de incógnito/privada
2. Los datos se cargarán frescos automáticamente

## Verificación

Después de limpiar localStorage:

1. Recarga la aplicación
2. Ve a `/admin/applicants`
3. Deberías ver 50 aplicantes con diferentes:
   - Nombres
   - Estados (Nuevo, En revisión, etc.)
   - Deportes (Soccer, Basketball, etc.)
   - Campus (Raleigh, Houston, Malaga, etc.)
   - Scores (20-100)

## Distribución de Estados

Los 50 aplicantes se distribuyen así:

- 8% Nuevo (~4 aplicantes)
- 12% En revisión (~6 aplicantes)
- 10% Docs incompletos (~5 aplicantes)
- 15% Preseleccionado (~7-8 aplicantes)
- 15% Entrevista agendada (~7-8 aplicantes)
- 10% Evaluación final (~5 aplicantes)
- 12% Aceptado (~6 aplicantes)
- 10% Rechazado (~5 aplicantes)
- 8% En espera (~4 aplicantes)

## Prueba de Filtros

Una vez que veas los 50 aplicantes, prueba:

1. **Búsqueda por nombre**: Escribe "John" o "Maria"
2. **Filtro por estado**: Selecciona "Aceptado" (deberías ver ~6)
3. **Filtro por deporte**: Selecciona "Soccer" (deberías ver ~5-10)
4. **Filtro por edad**: Selecciona "16-18 años"
5. **Búsqueda IA**: Prueba "jugadores de soccer con alto score"

## Si Aún No Funciona

Si después de limpiar localStorage sigues viendo solo 2 aplicantes:

1. Verifica que el archivo `src/mocks/mockData.ts` tenga el loop `for (let i = 1; i <= 50; i++)`
2. Verifica que `mockApiService` esté usando `generateAllMockData()`
3. Abre la consola y busca errores
4. Verifica que no haya errores de TypeScript al compilar

## Comando para Desarrollo

Si quieres empezar siempre con datos frescos durante desarrollo:

```javascript
// Agregar al inicio de main.tsx (solo para desarrollo)
if (import.meta.env.DEV) {
  // Descomentar para limpiar datos en cada recarga
  // localStorage.clear();
}
```
