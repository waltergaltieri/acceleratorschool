# 🧪 Instrucciones de Prueba - Nueva Búsqueda Integrada

## 🚀 Iniciar la Aplicación

```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:5173

## 🔐 Login

Usar cualquiera de estos usuarios:

**Admin:**
- Email: `admin@accelerator.edu`
- Password: cualquier contraseña (3+ caracteres)

**Staff:**
- Email: `staff@accelerator.edu`
- Password: cualquier contraseña (3+ caracteres)

## ✅ Checklist de Pruebas

### 1. Verificar Navegación Limpia
- [ ] El sidebar NO muestra "AI Search"
- [ ] El dashboard NO muestra botón "AI Search"
- [ ] La ruta `/admin/ai-search` redirige a `/admin`
- [ ] Todos los demás links funcionan correctamente

### 2. Búsqueda Tradicional
- [ ] Ir a `/admin/applicants`
- [ ] Buscar por nombre en "Búsqueda Rápida"
- [ ] Aplicar filtros (Campus, Programa, Estado)
- [ ] Ordenar por columnas (click en headers)
- [ ] Seleccionar múltiples aplicantes
- [ ] Realizar acción masiva (cambiar estado)

### 3. Búsqueda con IA - Básica
- [ ] Escribir query: "Find high-scoring soccer players from Raleigh campus"
- [ ] Click en "Buscar con IA"
- [ ] Verificar que aparece banner de resultados
- [ ] Verificar que la tabla muestra columna "Ranking"
- [ ] Verificar que cada fila muestra % de match
- [ ] Verificar que aparece explicación bajo el nombre

### 4. Búsqueda con IA - Queries de Ejemplo
Probar cada uno de estos ejemplos:

**Query 1:** "Find high-scoring soccer players from Raleigh campus"
- [ ] Debe mostrar jugadores de soccer de Raleigh
- [ ] Debe priorizar los de alto score
- [ ] Debe mostrar ~10 resultados

**Query 2:** "Show me international students with strong academics"
- [ ] Debe mostrar estudiantes no americanos
- [ ] Debe priorizar GPA alto
- [ ] Debe mencionar "international" en explicaciones

**Query 3:** "Top athletes from Houston with leadership potential"
- [ ] Debe filtrar por campus Houston
- [ ] Debe priorizar atletas avanzados/profesionales
- [ ] Debe mencionar liderazgo si tienen el tag

**Query 4:** "Academic excellence candidates for mixed program"
- [ ] Debe priorizar GPA alto
- [ ] Debe filtrar programa "Mixed"
- [ ] Debe mencionar logros académicos

### 5. Análisis IA Detallado
- [ ] Click en "Análisis IA" de cualquier candidato
- [ ] Verificar que abre modal
- [ ] Verificar sección "Fortalezas" (con ✅)
- [ ] Verificar sección "Riesgos Potenciales" (con ⚠️)
- [ ] Verificar sección "Preguntas Sugeridas" (5 preguntas)
- [ ] Click en "Ver Perfil Completo" → debe ir al perfil
- [ ] Click en "Cerrar" → debe cerrar modal

### 6. Toggle entre Modos
- [ ] Realizar búsqueda con IA
- [ ] Click en "← Volver al listado completo"
- [ ] Verificar que vuelve a mostrar todos los aplicantes
- [ ] Verificar que desaparece columna "Ranking"
- [ ] Verificar que desaparece banner de resultados
- [ ] Realizar nueva búsqueda con IA
- [ ] Verificar que vuelve a modo IA

### 7. Combinación de Búsquedas
- [ ] Realizar búsqueda tradicional (filtrar por campus)
- [ ] Sin limpiar, realizar búsqueda con IA
- [ ] Verificar que búsqueda IA ignora filtros tradicionales
- [ ] Volver al listado completo
- [ ] Verificar que filtros tradicionales siguen activos

### 8. Queries en Español (Opcional)
Probar queries en español para verificar parsing:

- [ ] "Jugadores de fútbol de Raleigh con alto rendimiento"
- [ ] "Estudiantes internacionales con excelencia académica"
- [ ] "Atletas profesionales de Houston"

### 9. Edge Cases
- [ ] Query vacío → botón deshabilitado
- [ ] Query sin resultados → mensaje apropiado
- [ ] Seleccionar aplicantes en modo IA → funciona
- [ ] Acciones masivas en modo IA → funciona
- [ ] Ver perfil desde modo IA → funciona

### 10. Performance
- [ ] Búsqueda IA completa en < 1 segundo
- [ ] No hay lag al cambiar entre modos
- [ ] Modal de análisis abre instantáneamente
- [ ] Tabla se actualiza suavemente

## 🎯 Escenarios de Demo

### Escenario 1: Reclutador Busca Talento Específico
```
1. Login como admin
2. Ir a Applicants
3. Decir: "Necesito encontrar jugadores de soccer de alto nivel"
4. Escribir: "Find high-scoring soccer players from Raleigh campus"
5. Mostrar resultados rankeados
6. Click en "Análisis IA" del primer candidato
7. Mostrar fortalezas y preguntas sugeridas
8. Click en "Ver Perfil Completo"
```

### Escenario 2: Comparación Rápida
```
1. Realizar búsqueda tradicional por campus
2. Mostrar listado completo
3. Decir: "Ahora quiero ver solo los mejores con IA"
4. Realizar búsqueda con IA
5. Mostrar top 10 rankeados
6. Volver al listado completo
7. Mostrar que ambas búsquedas conviven
```

### Escenario 3: Análisis Profundo
```
1. Realizar búsqueda con IA
2. Seleccionar candidato #1
3. Abrir "Análisis IA"
4. Revisar fortalezas (académicas, deportivas)
5. Revisar riesgos (si los hay)
6. Mostrar preguntas personalizadas
7. Explicar cómo esto ayuda en entrevistas
```

## 🐛 Problemas Conocidos a Verificar

- [ ] No hay errores en consola del navegador
- [ ] No hay warnings de React
- [ ] No hay enlaces rotos
- [ ] Todas las imágenes/iconos cargan
- [ ] Responsive funciona en mobile
- [ ] Modales se cierran correctamente
- [ ] Estados de loading aparecen apropiadamente

## 📊 Métricas de Éxito

La prueba es exitosa si:
- ✅ Todas las búsquedas funcionan correctamente
- ✅ No hay errores en consola
- ✅ La navegación es fluida
- ✅ Los resultados son relevantes
- ✅ El análisis IA es coherente
- ✅ El toggle entre modos funciona perfectamente

## 🎉 Funcionalidades Destacadas para Demo

1. **Búsqueda en Lenguaje Natural**: Muestra cómo la IA entiende queries complejas
2. **Ranking Inteligente**: Explica el scoring basado en múltiples factores
3. **Análisis Contextual**: Muestra fortalezas y riesgos personalizados
4. **Preguntas Inteligentes**: Genera preguntas de entrevista relevantes
5. **Integración Perfecta**: Todo en una sola pantalla, sin interrupciones

## 📝 Notas Adicionales

- La búsqueda IA es **completamente local**, no requiere APIs externas
- Los resultados son **determinísticos** basados en el algoritmo de scoring
- El parsing de keywords soporta **inglés y español**
- Los ejemplos de queries están optimizados para los datos de prueba
- El análisis IA se genera **en tiempo real** basado en el perfil del candidato
