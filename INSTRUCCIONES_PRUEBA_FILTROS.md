# 🧪 Instrucciones de Prueba - Sistema de Filtros Mejorado

## 🚀 Preparación

```bash
npm run dev
```

Abrir: http://localhost:5173

**Login**: admin@accelerator.edu (cualquier password)

**Navegar a**: `/admin/applicants`

## ✅ Checklist de Pruebas

### 1. Filtros Principales - Estado del Proceso

#### Test 1.1: Selección Simple
- [ ] Click en el select de "Estado del Proceso"
- [ ] Seleccionar "Nuevo"
- [ ] Verificar que la tabla muestra solo aplicantes con estado "Nuevo"
- [ ] Verificar que aparece chip "Estado: Nuevo" arriba de la tabla
- [ ] Verificar que el contador actualiza: "Mostrando X de Y aplicantes"

#### Test 1.2: Selección Múltiple
- [ ] Mantener Ctrl/Cmd y seleccionar "En revisión"
- [ ] Verificar que la tabla muestra aplicantes con ambos estados
- [ ] Verificar que aparecen 2 chips
- [ ] Seleccionar un tercer estado
- [ ] Verificar que aparecen 3 chips

#### Test 1.3: Remover Filtro
- [ ] Click en uno de los chips de estado
- [ ] Verificar que ese estado se remueve
- [ ] Verificar que la tabla actualiza
- [ ] Verificar que el chip desaparece

### 2. Filtros Principales - Deporte

#### Test 2.1: Selección de Deporte
- [ ] Marcar checkbox de "Soccer"
- [ ] Verificar que la tabla muestra solo jugadores de soccer
- [ ] Verificar que aparece chip "Deporte: Soccer"
- [ ] Verificar actualización del contador

#### Test 2.2: Múltiples Deportes
- [ ] Marcar checkbox de "Basketball"
- [ ] Verificar que la tabla muestra ambos deportes
- [ ] Verificar que aparecen 2 chips de deporte
- [ ] Desmarcar "Soccer"
- [ ] Verificar que solo muestra Basketball

#### Test 2.3: Sin Deporte Especificado
- [ ] Desmarcar todos los deportes
- [ ] Verificar que muestra todos los aplicantes
- [ ] Verificar que no hay chips de deporte

### 3. Filtros Principales - Rango de Edad

#### Test 3.1: Selección de Rango
- [ ] Seleccionar radio "16-18 años"
- [ ] Verificar que la tabla muestra solo aplicantes de 16-18 años
- [ ] Verificar que aparece chip "Edad: 16-18"
- [ ] Verificar actualización del contador

#### Test 3.2: Cambiar Rango
- [ ] Seleccionar radio "13-15 años"
- [ ] Verificar que el filtro cambia (no se acumula)
- [ ] Verificar que el chip actualiza a "Edad: 13-15"

#### Test 3.3: Limpiar Edad
- [ ] Click en "Limpiar edad"
- [ ] Verificar que el filtro se remueve
- [ ] Verificar que el chip desaparece
- [ ] Verificar que muestra todos los aplicantes

#### Test 3.4: Rango 18+
- [ ] Seleccionar "18+ años"
- [ ] Verificar que muestra solo mayores de 18
- [ ] Verificar chip "Edad: 18-+"

### 4. Panel "Más Filtros"

#### Test 4.1: Expandir/Colapsar
- [ ] Click en "Más filtros"
- [ ] Verificar que el panel se expande con animación
- [ ] Verificar que el icono de flecha rota
- [ ] Verificar que el texto cambia a "Ocultar filtros"
- [ ] Click nuevamente
- [ ] Verificar que el panel se colapsa

#### Test 4.2: Estado Persistente
- [ ] Expandir "Más filtros"
- [ ] Aplicar un filtro secundario
- [ ] Colapsar el panel
- [ ] Verificar que el filtro sigue activo
- [ ] Expandir nuevamente
- [ ] Verificar que el filtro sigue seleccionado

### 5. Filtros Secundarios - GPA

#### Test 5.1: Selección de Rango GPA
- [ ] Expandir "Más filtros"
- [ ] Seleccionar "3.5+"
- [ ] Verificar que muestra solo aplicantes con GPA >= 3.5
- [ ] Verificar chip "GPA: 3.5-4.0"

#### Test 5.2: Cambiar Rango GPA
- [ ] Seleccionar "2.5-3.0"
- [ ] Verificar que el filtro cambia (no acumula)
- [ ] Verificar que el chip actualiza

#### Test 5.3: Limpiar GPA
- [ ] Click en "Limpiar GPA"
- [ ] Verificar que el filtro se remueve
- [ ] Verificar que el chip desaparece

#### Test 5.4: Aplicantes sin GPA
- [ ] Seleccionar cualquier rango de GPA
- [ ] Verificar que aplicantes sin GPA no aparecen
- [ ] Limpiar filtro
- [ ] Verificar que aplicantes sin GPA vuelven a aparecer

### 6. Filtros Secundarios - Rango de Fechas

#### Test 6.1: Fecha Desde
- [ ] Expandir "Más filtros"
- [ ] Establecer fecha "Desde" (ej: hace 1 mes)
- [ ] Verificar que muestra solo aplicantes creados después de esa fecha
- [ ] Verificar chip "Fecha: [fecha] - ..."

#### Test 6.2: Fecha Hasta
- [ ] Establecer fecha "Hasta" (ej: hoy)
- [ ] Verificar que muestra aplicantes en el rango
- [ ] Verificar chip "Fecha: [desde] - [hasta]"

#### Test 6.3: Rango Completo
- [ ] Establecer ambas fechas
- [ ] Verificar que muestra solo aplicantes en ese rango
- [ ] Verificar formato del chip

#### Test 6.4: Limpiar Fechas
- [ ] Click en chip de fecha
- [ ] Verificar que ambos campos se limpian
- [ ] Verificar que muestra todos los aplicantes

### 7. Filtros Secundarios - Nombre

#### Test 7.1: Búsqueda por Nombre
- [ ] Expandir "Más filtros"
- [ ] Escribir "John" en el campo Nombre
- [ ] Esperar 300ms (debounce)
- [ ] Verificar que muestra solo aplicantes con "John" en nombre
- [ ] Verificar chip 'Nombre: "John"'

#### Test 7.2: Búsqueda por Apellido
- [ ] Limpiar campo
- [ ] Escribir "Smith"
- [ ] Verificar que busca en apellido
- [ ] Verificar resultados correctos

#### Test 7.3: Búsqueda Nombre Completo
- [ ] Escribir "John Smith"
- [ ] Verificar que encuentra el nombre completo
- [ ] Verificar case-insensitive (probar "john smith")

#### Test 7.4: Debounce
- [ ] Escribir rápidamente "Jonathan"
- [ ] Verificar que NO busca en cada letra
- [ ] Esperar 300ms
- [ ] Verificar que busca solo una vez al final

#### Test 7.5: Sin Resultados
- [ ] Escribir "XYZ123" (nombre inexistente)
- [ ] Verificar mensaje "No se encontraron aplicantes"
- [ ] Verificar que sugiere ajustar filtros

### 8. Filtros Secundarios - Email

#### Test 8.1: Búsqueda por Email Completo
- [ ] Expandir "Más filtros"
- [ ] Escribir email completo (ej: "john@email.com")
- [ ] Esperar debounce
- [ ] Verificar que encuentra el aplicante
- [ ] Verificar chip 'Email: "john@email.com"'

#### Test 8.2: Búsqueda Parcial
- [ ] Limpiar campo
- [ ] Escribir solo "@email"
- [ ] Verificar que encuentra todos con ese dominio
- [ ] Escribir solo "john"
- [ ] Verificar que encuentra emails que contengan "john"

#### Test 8.3: Case Insensitive
- [ ] Escribir "JOHN@EMAIL.COM"
- [ ] Verificar que encuentra "john@email.com"

#### Test 8.4: Debounce
- [ ] Escribir rápidamente un email largo
- [ ] Verificar que espera 300ms antes de buscar

### 9. Combinación de Filtros

#### Test 9.1: Dos Filtros Principales
- [ ] Seleccionar estado "Nuevo"
- [ ] Seleccionar deporte "Soccer"
- [ ] Verificar que muestra solo nuevos jugadores de soccer
- [ ] Verificar que aparecen 2 chips
- [ ] Verificar contador correcto

#### Test 9.2: Tres Filtros Principales
- [ ] Agregar rango de edad "16-18"
- [ ] Verificar que los 3 filtros se aplican (AND logic)
- [ ] Verificar 3 chips visibles
- [ ] Verificar resultados correctos

#### Test 9.3: Filtros Principales + Secundarios
- [ ] Mantener filtros principales activos
- [ ] Expandir "Más filtros"
- [ ] Agregar GPA "3.5+"
- [ ] Verificar que todos los filtros se aplican
- [ ] Verificar 4 chips visibles

#### Test 9.4: Todos los Filtros
- [ ] Aplicar todos los 7 filtros
- [ ] Verificar que se combinan correctamente
- [ ] Verificar que aparecen 7 chips
- [ ] Verificar contador de resultados

### 10. Botón "Limpiar Filtros"

#### Test 10.1: Visibilidad
- [ ] Sin filtros activos
- [ ] Verificar que botón NO es visible
- [ ] Aplicar un filtro
- [ ] Verificar que botón aparece

#### Test 10.2: Limpiar Todos
- [ ] Aplicar múltiples filtros (3-4)
- [ ] Click en "Limpiar filtros"
- [ ] Verificar que TODOS los filtros se limpian
- [ ] Verificar que TODOS los chips desaparecen
- [ ] Verificar que muestra todos los aplicantes
- [ ] Verificar que el botón desaparece

#### Test 10.3: Limpiar con Panel Colapsado
- [ ] Aplicar filtros principales
- [ ] Expandir "Más filtros" y aplicar secundarios
- [ ] Colapsar panel
- [ ] Click en "Limpiar filtros"
- [ ] Verificar que limpia TODOS (principales y secundarios)

### 11. Chips de Filtros Activos

#### Test 11.1: Aparición de Chips
- [ ] Aplicar filtro de estado
- [ ] Verificar que chip aparece inmediatamente
- [ ] Aplicar más filtros
- [ ] Verificar que cada uno genera su chip

#### Test 11.2: Formato de Chips
- [ ] Verificar formato "Estado: [valor]"
- [ ] Verificar formato "Deporte: [valor]"
- [ ] Verificar formato "Edad: [rango]"
- [ ] Verificar formato "GPA: [rango]"
- [ ] Verificar formato "Fecha: [desde] - [hasta]"
- [ ] Verificar formato 'Nombre: "[texto]"'
- [ ] Verificar formato 'Email: "[texto]"'

#### Test 11.3: Iconos de Remover
- [ ] Verificar que cada chip tiene icono "X"
- [ ] Hover sobre chip
- [ ] Verificar cambio visual (hover effect)

#### Test 11.4: Remover Individual
- [ ] Aplicar 5 filtros diferentes
- [ ] Click en chip del medio
- [ ] Verificar que solo ese filtro se remueve
- [ ] Verificar que otros 4 permanecen
- [ ] Verificar que tabla actualiza correctamente

### 12. Contador de Resultados

#### Test 12.1: Sin Filtros
- [ ] Sin filtros activos
- [ ] Verificar texto "Mostrando X de X aplicantes" (mismo número)

#### Test 12.2: Con Filtros
- [ ] Aplicar un filtro
- [ ] Verificar texto "Mostrando Y de X aplicantes" (Y < X)
- [ ] Verificar que Y es el número correcto de resultados

#### Test 12.3: Actualización en Tiempo Real
- [ ] Aplicar filtro
- [ ] Observar contador
- [ ] Agregar otro filtro
- [ ] Verificar que contador actualiza inmediatamente
- [ ] Remover filtro
- [ ] Verificar que contador actualiza

#### Test 12.4: Sin Resultados
- [ ] Aplicar filtros que no coincidan con nadie
- [ ] Verificar "Mostrando 0 de X aplicantes"
- [ ] Verificar mensaje en tabla vacía

### 13. Performance y UX

#### Test 13.1: Velocidad de Filtrado
- [ ] Aplicar filtro
- [ ] Verificar que tabla actualiza en < 100ms
- [ ] Aplicar múltiples filtros rápidamente
- [ ] Verificar que no hay lag

#### Test 13.2: Debounce en Texto
- [ ] Escribir rápido en campo Nombre
- [ ] Verificar que NO busca en cada letra
- [ ] Parar de escribir
- [ ] Verificar que busca después de 300ms

#### Test 13.3: Animaciones
- [ ] Expandir/colapsar "Más filtros"
- [ ] Verificar animación suave
- [ ] Agregar/remover chips
- [ ] Verificar transiciones suaves

#### Test 13.4: Responsive
- [ ] Reducir ancho de ventana
- [ ] Verificar que filtros se adaptan
- [ ] Verificar que chips hacen wrap
- [ ] Verificar que todo es usable en mobile

### 14. Integración con Búsqueda IA

#### Test 14.1: Filtros + IA
- [ ] Aplicar filtros tradicionales
- [ ] Realizar búsqueda con IA
- [ ] Verificar que búsqueda IA ignora filtros tradicionales
- [ ] Verificar que chips de filtros desaparecen en modo IA

#### Test 14.2: Volver de IA
- [ ] En modo IA, click "Volver al listado completo"
- [ ] Verificar que filtros tradicionales se restauran
- [ ] Verificar que chips reaparecen
- [ ] Verificar que resultados son correctos

### 15. Edge Cases

#### Test 15.1: Aplicantes sin Datos
- [ ] Filtrar por GPA
- [ ] Verificar que aplicantes sin GPA no aparecen
- [ ] Filtrar por deporte
- [ ] Verificar que aplicantes sin deporte no aparecen

#### Test 15.2: Fechas Inválidas
- [ ] Establecer fecha "Hasta" antes de "Desde"
- [ ] Verificar comportamiento (debería mostrar 0 resultados)

#### Test 15.3: Texto Especial
- [ ] Escribir caracteres especiales en Nombre
- [ ] Verificar que no rompe la búsqueda
- [ ] Escribir emojis
- [ ] Verificar manejo correcto

#### Test 15.4: Muchos Filtros
- [ ] Aplicar todos los 7 filtros con valores restrictivos
- [ ] Verificar que puede resultar en 0 resultados
- [ ] Verificar mensaje apropiado

## 📊 Criterios de Éxito

La prueba es exitosa si:
- ✅ Todos los filtros funcionan correctamente
- ✅ Chips aparecen y se pueden remover
- ✅ Botón "Limpiar filtros" funciona
- ✅ Debounce funciona en inputs de texto
- ✅ Panel colapsable funciona suavemente
- ✅ Contador actualiza en tiempo real
- ✅ Combinación de filtros funciona (AND logic)
- ✅ Performance es buena (< 100ms)
- ✅ No hay errores en consola
- ✅ UX es intuitiva y clara

## 🐛 Reporte de Bugs

Si encuentras un bug, reportar con:
1. **Pasos para reproducir**
2. **Comportamiento esperado**
3. **Comportamiento actual**
4. **Screenshots** (si aplica)
5. **Errores de consola** (si hay)

## 🎉 Funcionalidades Destacadas para Demo

1. **Filtros Específicos**: Muestra cómo los filtros son relevantes para admisiones
2. **Feedback Visual**: Chips y contador en tiempo real
3. **Combinación Flexible**: Múltiples filtros trabajando juntos
4. **UX Pulida**: Debounce, animaciones, panel colapsable
5. **Performance**: Actualización instantánea incluso con muchos aplicantes
