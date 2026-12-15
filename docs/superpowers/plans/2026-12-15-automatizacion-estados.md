# Automatización de estados — plan

**Spec:** docs/superpowers/specs/2026-12-15-automatizacion-estados-design.md
**Files:** Modify apps-script/contacto.gs · Test: simulación con Node (scratchpad/sim-auto.js), con una hoja falsa en memoria.

## Review Focus
1. Pegar varias filas a la vez → se sincroniza cada fila.
2. Folios con prefijo común (BN-1 y BN-12) → no se confunden.
3. Zona horaria de la hoja distinta de la de El Salvador → la fecha escrita y la publicada coinciden.
4. Editar el Estado de la fila de encabezado → se ignora.
5. Volver a instalar → queda un solo activador.

### Task 1: alEditar + instalarAutomatizacion
- [ ] Escribir la simulación con los 12 escenarios: agregar, repetir sin duplicar, aviso de choque, quitar, fecha ilegible, otra columna, otra pestaña, pegado de varias filas, caché borrada, BN-1/BN-12, publicación en `?accion=fechas` y activador único.
- [ ] Correrla y verla fallar.
- [ ] Implementar `instalarAutomatizacion`, `alEditar`, `sincronizarFila` y `fechaDeTexto`.
- [ ] Verla pasar, junto con `sim.js` y `sim-fechas.js`.
- [ ] Commit.
