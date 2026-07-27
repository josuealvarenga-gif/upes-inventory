# Documentación del Sistema — UPES Inventory System

> Documentación funcional completa, generada a partir de una revisión exhaustiva del código real del sistema (frontend Next.js + backend Laravel), para capacitación de usuarios y referencia interna.

## Índice

**Entregable 1 — Diagrama de funciones por pestaña/módulo**

- [Inicio](#inicio)
- [Resumen](#resumen)
- [Artículos](#artículos)
- [Categorías](#categorías)
- [Ubicaciones](#ubicaciones)
- [Proveedores](#proveedores)
- [Números de serie](#números-de-serie)
- [Lotes](#lotes)
- [Movimientos (Kardex)](#movimientos-kardex)
- [Transferencias](#transferencias)
- [Solicitudes de salida](#solicitudes-de-salida)
- [Órdenes de compra](#órdenes-de-compra)
- [Órdenes de trabajo](#órdenes-de-trabajo)
- [Conteos físicos](#conteos-físicos)
- [Préstamo de herramientas](#préstamo-de-herramientas)
- [Garantías (RMA)](#garantías-rma)
- [Calendario](#calendario)
- [Técnicos, Cuadrillas, Vehículos, Proyectos, Clientes](#organización-técnicos-cuadrillas-vehículos-proyectos-clientes)
- [Alertas](#alertas)
- [Reportes](#reportes)
- [Indicadores (KPIs)](#indicadores-kpis)
- [Carga masiva](#carga-masiva)
- [Base de datos completa](#base-de-datos-completa)
- [Auditoría](#auditoría)
- [Usuarios](#usuarios)
- [Permisos](#permisos)
- [Función transversal: QR / Código de barras](#función-transversal-qr--código-de-barras)
- [Mi Perfil](#mi-perfil)

**Entregable 2 — Flujo general del sistema y roles**

- [Diagrama de flujo general del sistema](#diagrama-de-flujo-general-del-sistema)
- [Explicación de roles](#explicación-de-roles)
- [Caso ilustrativo: Solicitudes de salida](#caso-ilustrativo-solicitudes-de-salida)
- [Matriz de Roles × Módulos](#matriz-de-roles--módulos)

---

# ENTREGABLE 1 — Diagrama de funciones por pestaña/módulo

## Inicio

```mermaid
flowchart TD
    A[Usuario inicia sesión] --> B[Entra a Inicio /dashboard]
    B --> C[Ve tarjetas de módulos agrupadas\nen las mismas secciones que el sidebar]
    C --> D{¿Tiene permiso de view\nen algún módulo de esa sección?}
    D -- No --> E[La sección completa\nse oculta, incl. encabezado]
    D -- Sí --> F[Se muestra la tarjeta:\nícono + nombre + descripción]
    F --> G[Usuario hace clic en una tarjeta]
    G --> H[Navega a esa pantalla]
```

**Qué se ve al entrar:** Saludo personalizado ("Hola, {nombre} 👋") y una cuadrícula de tarjetas organizadas en secciones con encabezado, en el mismo orden que el sidebar: Operación diaria, Gestión de trabajo, Organización, Control y alertas, Herramientas, Administración. Cada tarjeta muestra ícono, nombre del módulo y una descripción corta.

**Qué se puede hacer:** Únicamente navegar — hacer clic en una tarjeta lleva a esa pantalla. No hay creación/edición de datos aquí.

**Qué pasa después de cada acción:** Clic en una tarjeta → redirige a la ruta de ese módulo.

**Restricciones por rol:** Cada tarjeta se muestra solo si el usuario tiene permiso de `view` en ese módulo (o es `super_admin`, que ve todo). Una sección completa (con su encabezado) se oculta si el usuario no tiene acceso a ningún módulo de esa sección — igual que el sidebar. La tarjeta "Base de datos" solo aparece para roles admin/super_admin.

---

## Resumen

```mermaid
flowchart TD
    A[Usuario entra a Resumen] --> B[Backend calcula estadísticas en vivo]
    B --> C[Tarjetas: Artículos, Categorías,\nUbicaciones, Proveedores]
    B --> D[Tarjetas: Stock bajo,\nValor total de inventario]
    B --> E[Tarjetas enlazadas: Alertas activas,\nÓrdenes de compra pendientes,\nGarantías por vencer,\nDiferencias de conteo]
    B --> F[Tabla: Movimientos recientes]
    E --> G[Clic en tarjeta enlazada]
    G --> H[Navega al módulo correspondiente]
```

**Qué se ve al entrar:** Cuatro tarjetas de conteo (Artículos, Categorías, Ubicaciones, Proveedores), dos tarjetas destacadas (Artículos con stock bajo, Valor total del inventario), cuatro tarjetas enlazadas y clicables (Alertas activas, Órdenes de compra pendientes, Garantías por vencer a 30 días, Diferencias de conteo pendientes), y una tabla de "Movimientos recientes" (Artículo, Tipo, Cantidad anterior→nueva, Usuario, Fecha).

**Qué se puede hacer:** Solo navegación — clic en las cuatro tarjetas enlazadas lleva a Alertas, Órdenes de compra, Garantías o Conteos físicos respectivamente. No hay edición de datos en esta pantalla.

**Qué pasa después:** Redirección al módulo correspondiente.

**Restricciones por rol:** Gateada por permiso `dashboard.view`. Todos los usuarios con ese permiso ven exactamente la misma información (no hay filtrado adicional por rol).

---

## Artículos

```mermaid
flowchart TD
    A[Entra a Artículos] --> B[Ve tabla: SKU, Nombre, Tipo,\nCategoría, Ubicación, Stock, Valor]
    B --> C{Acción}
    C -->|Buscar/Filtrar| D[Escribe texto o marca\n'Solo stock bajo']
    D --> B
    C -->|Nuevo| E[Modal 'Nuevo artículo':\nSKU, tipo, nombre, categoría,\nubicación, proveedor, stock,\nprecio, garantía...]
    E --> F[Guardar]
    F --> G[Toast éxito, tabla se recarga]
    C -->|Editar| H[Modal con datos precargados]
    H --> F
    C -->|Generar QR| I[Modal de etiqueta QR/código\nde barras del SKU]
    C -->|Eliminar| J[Confirmación]
    J --> K[Artículo eliminado]
    K --> G
```

**Qué se ve al entrar:** Buscador ("Buscar por nombre o SKU..."), checkbox "Solo stock bajo", botón "Nuevo". Tabla con SKU, Nombre, Tipo (Equipo/Material/Herramienta/Consumible con badge de color), Categoría, Ubicación, Stock (con badge "Bajo" si aplica), Valor, y columna de Acciones (QR, editar, eliminar).

**Qué se puede hacer y qué se ingresa:**
- **Crear/Editar** (modal "Nuevo artículo" / "Editar artículo"): SKU (requerido), Código de barras (opcional), Tipo (requerido), Nombre (requerido), Marca, Modelo, Unidad, Descripción, Categoría (requerido), Ubicación (requerido), Proveedor (opcional), Stock inicial (solo en creación), Stock mínimo (requerido), Precio unitario (requerido), Stock máximo, Punto de reorden, Garantía en meses.
- **Generar QR/código de barras:** abre el modal de etiquetas (ver sección transversal).
- **Eliminar:** confirmación, luego borrado (soft-delete).

**Qué pasa después:** Cada acción muestra un toast de éxito/error y recarga la tabla; los modales se cierran automáticamente al guardar.

**Restricciones por rol:** `items.view` / `items.create` / `items.edit` / `items.delete` — cada botón se oculta o deshabilita según el permiso del usuario.

---

## Categorías

```mermaid
flowchart TD
    A[Entra a Categorías] --> B[Tabla: Nombre, Descripción, # Artículos]
    B --> C{Acción}
    C -->|Nuevo/Editar| D[Modal: Nombre, Descripción]
    D --> E[Guardar → toast → tabla se recarga]
    C -->|Eliminar| F[Confirmación → borrado]
    F --> E
```

**Qué se ve al entrar:** Buscador, botón "Nuevo". Tabla: Nombre, Descripción, Artículos (conteo de artículos en esa categoría), Acciones.

**Qué se puede hacer:** Crear/editar (Nombre requerido y único, Descripción opcional), eliminar con confirmación.

**Qué pasa después:** Toast, recarga de tabla, cierre de modal.

**Restricciones por rol:** `categories.view/create/edit/delete`.

---

## Ubicaciones

Misma estructura y componente compartido que Categorías (`SimpleResourceManager`).

**Qué se ve:** Buscador, botón "Nuevo", tabla Nombre/Descripción/Acciones.

**Qué se puede hacer:** Crear/editar (Nombre requerido y único, Descripción opcional), eliminar con confirmación.

**Restricciones por rol:** `locations.view/create/edit/delete`.

---

## Proveedores

```mermaid
flowchart TD
    A[Entra a Proveedores] --> B[Tabla: Nombre, Contacto, Correo, Teléfono]
    B --> C{Acción}
    C -->|Nuevo/Editar| D[Modal: Nombre, Contacto,\nCorreo, Teléfono, Dirección]
    D --> E[Guardar]
    C -->|Documentos| F[Modal de adjuntos:\ncatálogos / listas de precios]
    C -->|Eliminar| G[Confirmación → borrado]
```

**Qué se ve al entrar:** Buscador, botón "Nuevo". Tabla: Nombre, Contacto, Correo, Teléfono, Acciones (adjuntar documento, editar, eliminar).

**Qué se puede hacer:** Crear/editar (Nombre requerido; Contacto, Correo, Teléfono, Dirección opcionales); adjuntar documentos ("Catálogos / listas de precios"); eliminar.

**Restricciones por rol:** `suppliers.view/create/edit/delete`.

---

## Números de serie

```mermaid
flowchart TD
    A[Entra a Números de serie] --> B[Filtros: buscar serie,\nEstado, Equipo]
    B --> C[Tabla: Serie, Equipo, Estado,\nUbicación actual, Garantía vence]
    C --> D{Acción}
    D -->|Seleccionar varias| E[Checkbox por fila]
    E --> F[Imprimir QR seleccionados]
    D -->|QR individual| G[Modal con QR + código de barras]
    D -->|Trazabilidad| H[Modal: Movimientos + Transferencias\nde ese serial]
```

**Qué se ve al entrar:** Filtros (Buscar serie, Estado: En bodega/Asignado/Instalado/En reparación/Baja, Equipo). Tabla: checkbox de selección, Serie, Equipo, Estado (badge de color), Ubicación actual, Garantía vence, columna de Trazabilidad (ícono QR + ícono de historial).

**Qué se puede hacer:** Filtrar/buscar; seleccionar varios seriales y generar impresión masiva de QR; generar QR/código de barras individual (descargable en PNG o imprimible); ver trazabilidad completa (modal con lista de Movimientos y de Transferencias de ese serial específico).

**Qué pasa después:** La impresión masiva abre una ventana nueva lista para imprimir; la trazabilidad muestra el historial completo sin modificar nada.

**Restricciones por rol:** Ver: `item_serials.view`. Crear/editar: solo roles admin, editor, bodeguero (chequeo de rol duro, no vía matriz de permisos). Eliminar: no expuesto en la interfaz.

---

## Lotes

```mermaid
flowchart TD
    A[Entra a Lotes] --> B[Filtros: buscar lote, Material]
    B --> C[Tabla: Lote, Material, Cantidad,\nCosto total, Ubicación actual, Vence]
    C --> D[Generar QR/código de barras\ndel lote]
```

**Qué se ve al entrar:** Filtros (Buscar lote, Material). Tabla: Lote, Material, Cantidad, Costo total, Ubicación actual, Vence, columna de etiqueta (QR).

**Qué se puede hacer:** Filtrar/buscar; generar QR/código de barras del lote.

**Restricciones por rol:** Ver: `item_lots.view`. Crear/editar: solo admin, editor, bodeguero. Eliminar: no expuesto.

---

## Movimientos (Kardex)

> Este es el **kardex** del sistema: el libro de movimientos de stock. La mayoría de los movimientos se generan automáticamente desde otros módulos (aprobación de solicitudes, recepción de órdenes de compra, cierre de órdenes de trabajo, conteos físicos); también se puede registrar uno manualmente aquí.

```mermaid
flowchart TD
    A[Entra a Movimientos] --> B[Tabla: Artículo, Tipo, Cantidad,\nStock anterior→nuevo, Nota, Usuario, Fecha]
    B --> C{Acción}
    C -->|Registrar movimiento| D[Modal: Artículo, Tipo\nEntrada/Salida/Ajuste,\nCantidad, Nota]
    D --> E{Tipo}
    E -->|Entrada| F[stock += cantidad]
    E -->|Salida| G{¿Stock suficiente?}
    G -- No --> H[Error: stock insuficiente]
    G -- Sí --> I[stock -= cantidad]
    E -->|Ajuste| J[stock = cantidad exacta]
    F --> K[Toast éxito, tabla se recarga]
    I --> K
    J --> K
    C -->|Adjuntar documento| L[Vale de salida / factura de entrada]
```

**Qué se ve al entrar:** Botón "Registrar movimiento". Tabla: Artículo, Tipo (badge Entrada=verde/Salida=rojo/Ajuste=amarillo), Cantidad, Stock resultante ("anterior → nuevo"), Nota, Usuario, Fecha, Documento (adjuntar vale de salida o factura de entrada — obligatorio para salidas).

**Qué se puede hacer:** Registrar un movimiento manual: Artículo (requerido), Tipo de movimiento (Entrada/Salida/Ajuste — el ajuste fija la cantidad absoluta, no suma/resta), Cantidad (requerida), Nota (opcional). Si una salida dejaría el stock en negativo, el sistema rechaza la operación.

**Qué pasa después:** El stock del artículo se actualiza atómicamente. Si el movimiento trae contexto de serie o lote (llega desde otro módulo), también actualiza el estado del serial o la cantidad/holder del lote.

**Restricciones por rol:** Ver: `movements.view`. Crear: `movements.create`.

---

## Transferencias

```mermaid
flowchart TD
    A[Entra a Transferencias] --> B[Tabla: Artículo, Ruta origen→destino,\nReferencia serie/lote, Usuario, Fecha]
    B --> C[Nueva transferencia]
    C --> D[Selecciona Artículo]
    D --> E[Selecciona Origen\nBodega/Vehículo/Técnico/Proyecto]
    E --> F{Tipo de artículo}
    F -->|Equipo| G[Selecciona Número de serie]
    F -->|Material| H[Selecciona Lote\ny opcionalmente cantidad parcial]
    G --> I[Selecciona Destino]
    H --> I
    I --> J[Transferir]
    J --> K{¿Serie o lote completo?}
    K -->|Serie| L[current_holder_id actualizado]
    K -->|Lote completo| M[current_holder_id del lote actualizado]
    K -->|Lote parcial| N[Se crea nuevo lote en destino\ncon la cantidad transferida]
    L --> O[Toast éxito, tabla se recarga]
    M --> O
    N --> O
```

**Qué se ve al entrar:** Botón "Nueva transferencia". Tabla: Artículo, Ruta (origen → destino con flecha), Referencia (número de serie, código de lote, o cantidad), Usuario, Fecha, Documento ("Guía de transferencia / foto de entrega", opcional).

**Qué se puede hacer:** Crear una transferencia entre **bodega central, bodega regional, vehículo, técnico o proyecto** (todos son "inventory holders"): Artículo (equipo o material), Origen (holder), Destino (holder, no puede ser igual al origen), Número de serie (si es equipo) o Lote + cantidad opcional (si es material — si se deja vacío se transfiere todo el lote; si se indica una cantidad parcial, se genera un lote nuevo en el destino con esa cantidad).

**Qué pasa después:** La transferencia queda como "Completada" de inmediato (no hay flujo de aprobación separado). El "holder" actual del serial o lote se actualiza para reflejar dónde está físicamente el inventario ahora. Esto es lo que alimenta la vista de "Ver inventario" de Técnicos, Vehículos y Proyectos.

**Restricciones por rol:** Ver: `transfers.view`. Crear: solo roles admin, editor, bodeguero.

---

## Solicitudes de salida

```mermaid
flowchart TD
    A[Cualquier usuario] --> B[Hacer nueva solicitud]
    B --> C[Agrega productos + cantidad,\nescribe motivo/justificación]
    C --> D[Enviar solicitud]
    D --> E[Estado: Pendiente]
    E --> F[Notifica a todos los admins]
    F --> G{Admin decide}
    G -->|Aprobar| H[Se crea automáticamente\nuna Salida de stock por artículo]
    H --> I[Estado: Aprobada]
    I --> J[Se genera PDF de la solicitud]
    I --> K[Notifica al solicitante: aprobada]
    G -->|Denegar| L[Admin escribe comentario obligatorio]
    L --> M[Estado: Denegada]
    M --> N[Notifica al solicitante\ncon el motivo de denegación]
    E --> O[Solicitante o staff\nadjunta evidencia]
```

**Qué se ve al entrar:** Dos pestañas: "Mis solicitudes" (historial propio, todos los roles) y "Pendientes de todos" (solo admin/super_admin, con contador). Tabla con Fecha, Solicitante (avatar + nombre + correo + rol + teléfono, solo en la pestaña de admin), Productos, Motivo, Estado (badge; si fue denegada, muestra el comentario en rojo), Acciones.

**Qué se puede hacer:**
- **Crear** (cualquier rol): pantalla "Hacer nueva solicitud de salida" — se agregan líneas de Producto + Cantidad (mínimo 1 línea), y un Motivo/justificación (requerido, hasta 1000 caracteres).
- **Aprobar / Denegar** (solo rol `admin`, y `super_admin` por su bypass universal — ver nota más abajo): al aprobar, se genera automáticamente una salida de stock por cada línea del pedido, se genera un PDF descargable, y se notifica al solicitante. Al denegar, se exige un comentario obligatorio explicando el motivo, y se notifica al solicitante con ese comentario.
- **Adjuntar evidencia:** el dueño de la solicitud puede adjuntar archivos a su propia solicitud mientras esté pendiente; el staff (admin/editor/bodeguero) puede adjuntar a cualquier solicitud.
- **Descargar PDF:** disponible para el dueño de la solicitud y para administradores.

**Qué pasa después de cada acción:** Crear → notifica a los administradores. Aprobar → descuenta stock inmediatamente (movimiento tipo "Salida"), cambia a estado Aprobada, genera PDF, notifica al solicitante. Denegar → cambia a estado Denegada, notifica al solicitante con el comentario. No hay actualización en vivo automática: la lista se refresca al navegar o tras cada acción, no por polling.

**Restricciones por rol:** Ver y crear: todos los roles (`resource_requests.view/create`, otorgado por defecto a todos incluyendo viewer). Aprobar/denegar: **solo administradores** — verificado por un middleware de rol fijo (`role:admin`) que además permite a `super_admin` mediante su bypass incondicional (ver [Explicación de roles](#explicación-de-roles)).

---

## Órdenes de compra

```mermaid
flowchart TD
    A[Admin/editor/bodeguero] --> B[Nueva orden de compra]
    B --> C[Número, Proveedor,\nFecha esperada, líneas de artículos\ncon cantidad y precio]
    C --> D[Guardar]
    D --> E[Estado: Borrador]
    E --> F[Recibir mercancía]
    F --> G[Indica cantidad recibida\npor cada línea]
    G --> H[Se crea Entrada de stock\npor cada artículo recibido]
    H --> I{¿Es material con lote?}
    I -->|Sí| J[Se crea/actualiza un lote]
    I -->|No| K[Solo se actualiza cantidad]
    J --> L{¿Todo recibido?}
    K --> L
    L -->|Sí| M[Estado: Recibida completa]
    L -->|Parcial| N[Estado: Recibida parcial]
```

**Qué se ve al entrar:** Botón "Nueva orden". Tabla: Número, Proveedor, Estado (Borrador/Enviada/Recibida parcial/Recibida completa/Cancelada), Fecha esperada, Acciones (adjuntar documento, recibir).

**Qué se puede hacer:**
- **Crear** (admin, editor, bodeguero): Número (requerido, único), Proveedor (requerido), Fecha esperada (opcional), líneas de Artículo + Cantidad + Precio unitario (al menos una línea).
- **Recibir mercancía** (admin, editor, bodeguero): por cada línea se indica la cantidad recibida en ese envío (puede ser parcial y repetirse en varias recepciones); opcionalmente número de factura y código de lote.
- **Adjuntar documentos:** "Orden de compra / factura del proveedor".

**Qué pasa después:** Cada recepción genera automáticamente una entrada de stock por artículo (tipo "Entrada", con referencia a la orden de compra); si el artículo se maneja por lote, se crea/actualiza un lote con el costo unitario de la línea. El estado de la orden se recalcula solo: completa si todas las líneas están 100% recibidas, parcial si al menos una unidad fue recibida.

**Restricciones por rol:** Ver: todos los roles. Crear/editar/recibir: admin, editor, bodeguero (chequeo de rol fijo). Eliminar: solo admin.

---

## Órdenes de trabajo

```mermaid
flowchart TD
    A[Entra a Órdenes de trabajo] --> B[Tabla: Número, Cliente,\nServicio, Estado, Fecha]
    B --> C[Nueva orden]
    C --> D[Número, Cliente, Dirección,\nTipo de servicio, Fecha programada]
    D --> E[Estado: Pendiente]
    E --> F[Cerrar orden]
    F --> G[Registra materiales consumidos:\nartículo, cantidad, desde qué holder]
    G --> H[Se descuenta stock\nautomáticamente del holder indicado]
    H --> I[Estado: Completada]
```

**Qué se ve al entrar:** Buscador por número, botón "Nueva". Tabla: Número, Cliente, Servicio, Estado (Pendiente/En proceso/Completada/Cancelada), Fecha, Acciones (adjuntar evidencia, cerrar orden si no está completada/cancelada).

**Qué se puede hacer:** Crear (Número requerido; Cliente, Dirección, Tipo de servicio, Fecha programada opcionales — si se agenda fecha, se crea automáticamente una visita en el Calendario); adjuntar "Evidencia de instalación / orden firmada"; cerrar la orden registrando los materiales/equipos consumidos (artículo, cantidad, y desde qué holder de inventario se descuentan — técnico, vehículo o bodega).

**Qué pasa después:** Al cerrar, cada línea de material genera una salida de stock automática (tipo "Salida", subtipo "instalación") desde el holder indicado, y la orden pasa a "Completada".

**Restricciones por rol:** No se encontraron restricciones de rol específicas más allá de estar autenticado — accesible a todos los roles con sesión activa.

---

## Conteos físicos

```mermaid
flowchart TD
    A[Entra a Conteos físicos] --> B[Nuevo conteo]
    B --> C[Tipo: General/Parcial/Cíclico\nUbicación opcional]
    C --> D[Agrega artículos: cantidad\nesperada auto, cantidad contada manual]
    D --> E[Guardar → Estado: En proceso]
    E --> F[Ver detalle: compara\nesperado vs contado]
    F --> G[Si hay diferencia,\nsube foto de evidencia]
    E --> H[Completar conteo]
    H --> I{¿Hay diferencias?}
    I -->|Sí| J[Se genera un Ajuste de stock\npor cada diferencia]
    I -->|No| K[Sin diferencias]
    J --> L[Estado: Completado]
    K --> L
```

**Qué se ve al entrar:** Botón "Nuevo conteo". Tabla: Código (auto-generado, ej. CONT-20260715-001), Tipo, Ubicación, Estado (En proceso/Completado), Iniciado, Acciones (ver detalle, completar).

**Qué se puede hacer:** Crear un conteo (Tipo: General/Parcial/Cíclico; Ubicación opcional; líneas de Artículo con cantidad esperada auto-cargada del sistema y cantidad contada ingresada manualmente); ver el detalle con la comparación esperado-vs-contado y subir foto de evidencia cuando hay diferencia; completar el conteo.

**Qué pasa después:** Al completar, por cada artículo donde la cantidad contada difiera de la esperada, el sistema genera automáticamente un movimiento de tipo "Ajuste" que deja el stock en la cantidad realmente contada. Si todo coincidió, el conteo queda "sin diferencias" (esto alimenta el KPI "Cumplimiento de conteos físicos").

**Restricciones por rol:** No se encontraron restricciones de rol específicas — accesible a todos los roles autenticados.

---

## Préstamo de herramientas

```mermaid
flowchart TD
    A[Entra a Préstamo de herramientas] --> B[Nuevo préstamo]
    B --> C[Herramienta, Técnico,\nFecha de devolución esperada]
    C --> D[Estado: Prestado]
    D --> E{¿Pasó la fecha esperada?}
    E -->|Sí, sin devolver| F[Estado: Vencido\n+ genera Alerta]
    D --> G[Marcar como devuelto]
    G --> H[Estado: Devuelto]
```

**Qué se ve al entrar:** Botón "Nuevo préstamo". Tabla: Herramienta, Técnico, Prestado (fecha), Devolución esperada, Estado (Prestado/Devuelto/Vencido), Acciones (marcar como devuelto).

**Qué se puede hacer:** Registrar un préstamo (Herramienta, Técnico y Fecha de devolución esperada, todos requeridos); marcar como devuelto en cualquier momento.

**Qué pasa después:** Si la fecha esperada pasa sin devolución, el préstamo cambia a "Vencido" y dispara una alerta automática. Al marcar como devuelto, si la herramienta tenía un número de serie asignado, ese serial vuelve a estado "En bodega".

**Restricciones por rol:** No se encontraron restricciones de rol específicas — accesible a todos los roles autenticados.

---

## Garantías (RMA)

```mermaid
flowchart TD
    A[Entra a Garantías] --> B[Reportar caso]
    B --> C[Número de serie, Fecha de reporte, Notas]
    C --> D[Estado: En proceso]
    D --> E{Resolución}
    E -->|Reparado| F[Serial vuelve a 'En bodega']
    E -->|Rechazar| G[Sin cambios de inventario]
    E -->|Reemplazado, vía API| H[Serial original: Baja\nSerial de reemplazo: En bodega]
```

**Qué se ve al entrar:** Botón "Reportar caso". Tabla: Reportado (fecha), Notas, Estado (En proceso/Reparado/Reemplazado/Rechazado), Acciones (Reparado, Rechazar — visibles solo si está "en proceso").

**Qué se puede hacer:** Reportar un caso de garantía (Número de serie requerido, Fecha de reporte requerida, Notas opcionales); resolver como "Reparado" o "Rechazar" desde la interfaz (la opción "Reemplazado" existe en el backend pero no tiene botón dedicado en la pantalla actual).

**Qué pasa después:** "Reparado" regresa el serial a stock disponible ("En bodega"). "Rechazar" no modifica el inventario. "Reemplazado" (vía API) da de baja el serial original y pone en bodega el serial de reemplazo.

**Restricciones por rol:** No se encontraron restricciones de rol específicas — accesible a todos los roles autenticados.

---

## Calendario

```mermaid
flowchart TD
    A[Entra a Calendario] --> B[Vista Mes o Semana]
    B --> C[Eventos coloreados por tipo:\nEntrada, Salida, Transferencia,\nVisita de técnico, Devolución]
    C --> D{Origen del evento}
    D -->|Entrada/Salida/Devolución| E[Se genera solo automáticamente\ndesde Movimientos]
    D -->|Transferencia| F[Se genera solo automáticamente\ndesde Transferencias]
    D -->|Visita de técnico| G[Se puede agendar manualmente\no se genera desde una Orden de trabajo]
    C --> H[Clic en evento]
    H --> I[Modal con detalle completo]
    I --> J{¿Es visita de técnico?}
    J -->|Sí| K[Puede cambiar el estado\nde la visita]
    B --> L[Descargar 'Resumen del día' en PDF]
```

**Qué se ve al entrar:** Selector de fecha + botón "Resumen del día" (PDF, solo admin/editor). Navegación (anterior/hoy/siguiente), alternador Mes/Semana, filtro de tipos de evento (pastillas de colores clicables: Entrada de proveedor, Salida de inventario, Transferencia, Visita de técnico, Devolución). Cuadrícula del mes o la semana con tarjetas de evento por día.

**Qué se puede hacer:** Agendar una visita de técnico (clic en un día — Técnico, Cliente, Dirección, Tipo de visita, Fecha, Hora, Notas); cambiar el estado de una visita ya agendada (programada/completada/pendiente/cancelada); filtrar qué tipos de evento se muestran; descargar el resumen PDF del día seleccionado; navegar entre meses/semanas.

**Qué pasa después:** Las visitas agendadas quedan en el calendario y son editables. Los demás eventos (entradas, salidas, devoluciones, transferencias) son de solo lectura aquí — se generan automáticamente desde Movimientos y Transferencias, no se crean manualmente desde el calendario.

**Restricciones por rol:** El botón "Resumen del día" (descarga PDF) está habilitado solo para admin, super_admin y editor; deshabilitado (con tooltip explicativo) para bodeguero y viewer. El resto de la pantalla es accesible según `calendar.view`.

---

## Organización: Técnicos, Cuadrillas, Vehículos, Proyectos, Clientes

```mermaid
flowchart TD
    A[Usuario con operational_role\nen Usuarios] --> B[Se crea/sincroniza\nautomáticamente un Técnico]
    B --> C[Técnico puede asignarse\na una Cuadrilla]
    C --> D[Cada Técnico, Vehículo o Proyecto\ntiene su propio 'Inventory Holder']
    D --> E[Transferencias mueve stock\nentre esos holders]
    E --> F[Pantalla 'Ver inventario'\nmuestra equipos por serie\ny materiales por lote]
```

**Qué se ve al entrar (cada uno):** Buscador, botón "Nuevo", tabla con columnas propias y un enlace "Ver inventario" (cuando el registro tiene inventario asignado).
- **Técnicos:** Nombre, Cuadrilla, Teléfono, Estado (Activo/Inactivo), Inventario.
- **Cuadrillas:** Nombre, Descripción, botón "Miembros" (abre modal con la lista de técnicos de esa cuadrilla).
- **Vehículos:** Placa, Marca/Modelo, Técnico asignado, Estado, Inventario.
- **Proyectos:** Nombre, Cliente, Zona, Estado (Activo/Finalizado/Pausado), Inventario.
- **Clientes:** Nombre, Dirección, Teléfono, Email.

**Qué se puede hacer:** Crear/editar cada tipo de registro con sus campos propios. Importante: **los Técnicos no se crean manualmente aquí de forma independiente** — un registro de Técnico se crea/sincroniza automáticamente cuando, en el módulo Usuarios, a un usuario se le asigna `operational_role` = Técnico, Miembro de cuadrilla o Conductor (nombre, teléfono y estado activo se reflejan siempre desde el Usuario); solo la asignación de Cuadrilla se puede editar directamente aquí.

**Qué pasa después:** El enlace "Ver inventario" lleva a una pantalla de solo lectura que muestra los equipos (por número de serie) y materiales (por lote) actualmente asignados a ese técnico/vehículo/proyecto — el mismo lugar que se actualiza cuando se hace una Transferencia hacia o desde ese holder.

**Restricciones por rol:** Ver: permiso específico por módulo (`technicians.view`, `crews.view`, etc.). Crear/editar: admin, editor, bodeguero. Eliminar: solo admin (y no se permite si el técnico tiene vehículos o préstamos asociados).

---

## Alertas

```mermaid
flowchart TD
    A[Sistema revisa condiciones] --> B{Tipo de alerta}
    B --> C[Stock bajo el mínimo]
    B --> D[Garantía por vencer en 30 días]
    B --> E[Préstamo de herramienta vencido]
    B --> F[Sin movimiento en 90 días]
    B --> G[Diferencia en conteo físico]
    C --> H[Aparece en la lista de Alertas]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I[Usuario marca como leída]
    I --> J[Desaparece del filtro 'No leídas']
```

**Qué se ve al entrar:** Filtro "No leídas" / "Todas". Lista de alertas con badge de tipo, mensaje y fecha; botón de check para marcar como leída (solo visible si no está leída).

**Qué se puede hacer:** Filtrar entre no leídas y todas; marcar una alerta como leída.

**Qué pasa después:** Al marcar como leída, desaparece del filtro "No leídas" pero sigue existiendo en "Todas". Las alertas se generan automáticamente por revisión del sistema (no se crean manualmente): stock por debajo del mínimo/punto de reorden, garantía de un serial que vence en menos de 30 días, préstamo de herramienta vencido, artículo sin movimientos en 90 días, o diferencia detectada en un conteo físico.

**Restricciones por rol:** `alerts.view` (configurable por rol vía matriz de permisos).

---

## Reportes

```mermaid
flowchart TD
    A[Entra a Reportes] --> B[Selecciona tipo de reporte\nde 16 disponibles]
    B --> C[Opcional: rango de fechas]
    C --> D[Aplicar]
    D --> E[Tabla con resultados]
    E --> F[Exportar a Excel]
    F --> G[Descarga .xlsx]
```

**Qué se ve al entrar:** Selector de reporte (16 tipos: Existencias por bodega, Inventario por técnico, Inventario por vehículo, Inventario valorizado, Rotación de inventario, Productos más utilizados, Productos sin movimiento, Consumo por proyecto, Consumo por cliente, Historial de movimientos, Productos próximos a agotarse, Equipos en garantía, Equipos instalados por cliente, Inventario por proveedor, Ajustes de inventario, Diferencias entre físico y sistema), filtros "Desde"/"Hasta", botón "Aplicar" y botón "Exportar a Excel". Tabla de resultados con columnas dinámicas según el reporte elegido.

**Qué se puede hacer:** Elegir un reporte (carga automáticamente), ajustar el rango de fechas y aplicar, exportar el resultado actual a Excel.

**Qué pasa después:** La tabla se actualiza con los datos del reporte elegido; la exportación descarga un archivo `.xlsx` respetando los filtros aplicados.

**Restricciones por rol:** `reports.view` (configurable por rol).

---

## Indicadores (KPIs)

**Qué se ve al entrar (pantalla de solo lectura, sin acciones de escritura):**
- Valorización total del inventario (suma de cantidad × precio de todos los artículos).
- Rotación de inventario a 90 días (salidas de los últimos 90 días ÷ stock total actual).
- Cumplimiento de conteos físicos (% de conteos completados sin diferencias).
- Consumo por cuadrilla (gráfico de barras horizontales).
- Materiales más utilizados (gráfico de barras horizontales, top 10).
- Conteos físicos completados: total, sin diferencias (verde), con diferencias (rojo).

**Qué se puede hacer:** Solo visualizar — no hay filtros, exportación ni drill-down en esta pantalla.

**Restricciones por rol:** `kpis.view` (configurable por rol).

---

## Carga masiva

```mermaid
flowchart TD
    A[Entra a Carga masiva] --> B[Elige tipo: Artículos,\nNúmeros de serie o Lotes]
    B --> C{Modo}
    C -->|Subir Excel| D[Descarga plantilla opcional]
    D --> E[Sube archivo .xlsx/.xls/.csv]
    E --> F[Previsualización: filas válidas\nvs. con error]
    F --> G[Confirmar carga]
    G --> H{¿Más de 200 filas?}
    H -->|Sí| I[Se procesa en segundo plano\nvía cola]
    H -->|No| J[Se procesa de inmediato]
    C -->|Manual, sin archivo| K[Agrega filas una por una]
    K --> L[Guardar todo]
    I --> M[Revisar en Historial de cargas]
    J --> M
    L --> M
```

**Qué se ve al entrar:** Selector de tipo (Artículos / Números de serie / Lotes), alternador "Subir Excel" / "Agregar manualmente", botón "Descargar plantilla", e historial de cargas anteriores (Fecha, Tipo, Origen, Usuario, Total, Exitosas, Con error, Estado, descarga de errores).

**Qué se puede hacer:**
- **Modo Excel:** subir un archivo, previsualizar fila por fila (válida/con error y su detalle), y confirmar la carga de las filas válidas.
- **Modo manual:** llenar una tabla en pantalla fila por fila (sin necesidad de archivo) y guardar todo de una vez.

**Qué pasa después:** Los registros válidos se insertan; los que tienen error se reportan (en la previsualización o en un archivo de errores descargable desde el historial). Cargas de más de 200 filas se procesan en segundo plano; el usuario revisa el resultado final en el historial.

**Restricciones por rol:** Ver historial/plantilla: `bulk_imports.view`. Subir/confirmar/cargar manual: `bulk_imports.create`.

---

## Base de datos completa

```mermaid
flowchart TD
    A[Solo admin/super_admin] --> B[Elige tabla: Artículos, Categorías,\nUbicaciones, Proveedores,\nMovimientos, Usuarios]
    B --> C[Filtros + búsqueda + orden\npor columna]
    C --> D[Tabla completa con paginación]
    D --> E[Exportar a Excel]
```

**Qué se ve al entrar:** Seis pestañas (Artículos, Categorías, Ubicaciones, Proveedores, Movimientos, Usuarios), filtros comunes (Buscar, Desde, Hasta) más filtros específicos según la tabla (ej. Rol para Usuarios; Categoría/Ubicación/Proveedor/Solo stock bajo para Artículos; Tipo/Usuario/Artículo para Movimientos), tabla con columnas ordenables (clic en encabezado) y paginación. En móvil, cada fila se muestra como tarjeta apilada.

**Qué se puede hacer:** Cambiar de tabla, buscar, filtrar, ordenar por columna, exportar la vista actual a Excel.

**Restricciones por rol:** Acceso **restringido a admin/super_admin** — chequeo de rol fijo en el backend, independiente de la matriz de permisos.

---

## Auditoría

```mermaid
flowchart TD
    A[Solo admin/super_admin] --> B[Filtros: Buscar, Usuario,\nAcción, Módulo, Desde, Hasta]
    B --> C[Lista de eventos:\nFecha, Usuario, Acción,\nMódulo, Resumen]
    C --> D[Ver detalle]
    D --> E[Modal con tabla\nCampo / Antes / Después]
    C --> F[Exportar a Excel]
```

**Qué se ve al entrar:** Filtros (Buscar, Usuario, Acción: Creación/Actualización/Eliminación, Módulo, Desde, Hasta), botón "Exportar a Excel". Tabla (o tarjetas en móvil): Fecha, Usuario (o "Sistema" si no hay usuario), Acción (badge de color), Módulo, Resumen (campos modificados), botón "Ver detalle".

**Qué se puede hacer:** Filtrar por cualquier combinación de los 6 filtros; ver el detalle completo de un evento (modal con tabla Campo / Antes (rojo) / Después (verde)); exportar todos los resultados filtrados a Excel.

**Qué pasa después:** El detalle muestra exactamente qué campos cambiaron y sus valores anterior/nuevo. Contraseñas y tokens se muestran redactados ("••••••••").

**Qué se audita automáticamente:** Creación, actualización y eliminación en 27 modelos del sistema (Artículos, Series, Lotes, Movimientos, Transferencias, Usuarios, Solicitudes, Órdenes de compra, Conteos físicos, Proveedores, Clientes, Permisos, Adjuntos, Órdenes de trabajo, Alertas, Técnicos, Vehículos, Cuadrillas, Proyectos, Préstamos de herramienta, Garantías, entre otros), con IP y navegador del usuario.

**Restricciones por rol:** Acceso **restringido a admin/super_admin únicamente** — dos capas de protección: middleware de rol fijo (`role:admin`) más el permiso `audit.view`, y también bloqueado en el frontend (cualquier otro rol es redirigido a Inicio si intenta entrar por URL directa).

---

## Usuarios

```mermaid
flowchart TD
    A[Solo admin/super_admin] --> B[Tabla: Nombre, Email,\nTeléfono, Rol, Sub-rol operativo]
    B --> C[Nuevo/Editar usuario]
    C --> D[Nombre, correo, teléfono,\ncontraseña, Rol, Sub-rol operativo]
    D --> E{¿Sub-rol es Técnico\no Miembro de cuadrilla?}
    E -- Sí --> F[Aparece campo Cuadrilla]
    E -- No --> G[Sin campo adicional]
    F --> H[Guardar]
    G --> H
    H --> I{¿operational_role asignado?}
    I -- Sí --> J[Se crea/actualiza un Técnico\nautomáticamente]
    C --> K[Subir foto o Tomar foto]
    B --> L[Ícono Permisos]
    L --> M[Pantalla de permisos\nindividuales del usuario]
```

**Qué se ve al entrar:** Buscador, botón "Nuevo". Tabla: Nombre (con avatar), Email, Teléfono, Rol (badge), Sub-rol operativo, Acciones (permisos individuales, editar, eliminar).

**Qué se puede hacer:**
- **Crear/editar usuario:** Nombre, Email, Teléfono, Contraseña (requerida al crear, opcional al editar, mínimo 8 caracteres con mayúsculas/minúsculas/números), Rol (Super Administrador/Administrador/Editor/Bodeguero/Visualizador), foto de perfil (subir archivo o tomar foto con cámara).
- **Sub-rol operativo:** Ninguno / Técnico / Miembro de cuadrilla / Conductor / Bodeguero. Al elegir Técnico o Miembro de cuadrilla aparece un campo adicional "Cuadrilla" para asignarlo a un equipo de trabajo.
- **Permisos individuales:** ícono de escudo por usuario que abre una pantalla para sobreescribir, usuario por usuario, los permisos por defecto de su rol.
- **Eliminar:** no se puede eliminar la propia cuenta, ni al último administrador, ni al último super administrador del sistema.

**Qué pasa después:** Si se asigna un sub-rol operativo de Técnico/Miembro de cuadrilla/Conductor, el sistema crea o actualiza automáticamente un registro de Técnico enlazado (ver sección de Organización). Si se sube/cambia/elimina la foto, se refleja de inmediato en navbar, listado de usuarios, y solicitudes de salida.

**Restricciones por rol:** Módulo completo restringido a admin/super_admin (`users.view/create/edit/delete`).

---

## Permisos

```mermaid
flowchart TD
    A[Solo admin/super_admin] --> B[Elige un rol: Super Admin,\nAdmin, Editor, Bodeguero, Visualizador]
    B --> C[Ve matriz: Ver/Crear/Editar/Eliminar\npor cada uno de los 29 módulos]
    C --> D[Marca/desmarca casillas]
    D --> E[Guardar cambios]
    E --> F[Afecta a TODOS los usuarios\nde ese rol de inmediato]
```

**Qué se ve al entrar:** Pestañas por rol (con punto de color identificador). Matriz agrupada en 5 secciones (Inventario, Operación, Organización, Reportes y control, Administración) con casillas Ver/Crear/Editar/Eliminar por cada uno de los 29 módulos. Botón fijo "Guardar cambios".

**Qué se puede hacer:** Elegir un rol, marcar/desmarcar cualquier combinación de permisos por módulo, guardar. Esto define el **permiso por defecto del rol** — para excepciones puntuales de un usuario específico, se usa la pantalla de permisos individuales dentro de Usuarios.

**Qué pasa después:** Al guardar, el cambio aplica de inmediato a todos los usuarios de ese rol que no tengan una excepción individual configurada.

**Restricciones por rol:** Restringido a admin/super_admin (chequeo de rol fijo).

---

## Función transversal: QR / Código de barras

No es una pestaña propia del sidebar, sino una función accesible desde varios lugares:

```mermaid
flowchart TD
    A{¿Desde dónde?} -->|Botón flotante, esquina inferior| B[Escribe o escanea:\nSKU, número de serie o código de lote]
    B --> C[Elige tipo: QR o Código de barras]
    C --> D[Generar]
    D --> E[Se muestra imagen + código]
    E --> F[Descargar PNG o Imprimir]
    A -->|Ícono QR en Artículos/Series/Lotes| G[Se genera automáticamente\npara ese registro específico]
    G --> E
```

**Qué se ve:** Dos variantes de modal: (1) el botón flotante (esquina inferior derecha) abre un buscador universal donde se escribe/escanea cualquier código y el sistema detecta si es un SKU, un número de serie o un lote; (2) el ícono de QR en las tablas de Artículos, Números de serie y Lotes genera directamente la etiqueta (QR y código de barras lado a lado) del registro de esa fila.

**Qué se puede hacer:** Generar la imagen, descargarla como PNG, o imprimirla (abre una ventana de impresión de tamaño de etiqueta). Desde Números de serie también se puede seleccionar varios registros e imprimir sus QR en lote.

**Restricciones por rol:** Sin restricción de rol propia — disponible para cualquier usuario autenticado que pueda ver el módulo de origen.

---

## Mi Perfil

**Qué se ve al entrar:** Foto de perfil (o iniciales si no tiene), botones "Subir/Cambiar foto", "Tomar foto" (cámara), "Quitar" (si tiene foto); datos de solo lectura (Nombre, Correo, Teléfono, Rol); sección "Cambiar contraseña" (Contraseña actual, Nueva contraseña, Confirmar nueva contraseña).

**Qué se puede hacer:** Subir una foto (JPG/PNG, máx. 5 MB) desde archivo o cámara; quitar la foto actual; cambiar la contraseña (requiere la actual, y la nueva debe tener mínimo 8 caracteres con mayúsculas, minúsculas y números).

**Qué pasa después:** Los cambios de foto se reflejan de inmediato en navbar, listado de usuarios y solicitudes de salida (mismo componente de avatar en todo el sistema). Si la foto falla al cargar por cualquier motivo, el sistema cae automáticamente al avatar de iniciales en vez de mostrar un ícono roto.

**Restricciones por rol:** Ninguna — cada usuario solo gestiona su propia cuenta.

---

# ENTREGABLE 2 — Flujo general del sistema y roles

## Diagrama de flujo general del sistema

```mermaid
flowchart TD
    A[Se registra un Artículo nuevo\nen el catálogo] --> B[Llega mercancía del proveedor]
    B --> C[Se crea una Orden de compra]
    C --> D[Se recibe la mercancía]
    D --> E[Entrada de stock automática\n+ se crea Serie o Lote si aplica]
    E --> F[El inventario queda disponible\nen Bodega Central]
    F --> G[Se transfiere a Técnico,\nVehículo o Proyecto]
    G --> H[Ese holder ahora\ntiene el inventario]
    H --> I[Un usuario hace una\nSolicitud de salida]
    I --> J{Admin aprueba o deniega}
    J -->|Aprueba| K[Salida de stock automática\n+ PDF de la solicitud]
    J -->|Deniega| L[No hay salida de stock,\nse notifica el motivo]
    K --> M[Técnico usa el material\nen una Orden de trabajo]
    M --> N[Se cierra la orden:\nconsumo adicional de material]
    N --> O[Todo movimiento queda\nreflejado en:]
    O --> P[Kardex / Movimientos]
    O --> Q[Calendario]
    O --> R[Reportes y KPIs]
    O --> S[Auditoría]
    F --> T[Conteo físico periódico]
    T --> U{¿Diferencias?}
    U -->|Sí| V[Ajuste automático de stock]
    U -->|No| W[Sin diferencias]
    V --> P
```

**Recorrido de punta a punta:**
1. Un artículo se registra en el catálogo (Artículos), con categoría, ubicación y proveedor.
2. Se genera una Orden de compra a ese proveedor.
3. Al recibir la mercancía, el sistema crea automáticamente una entrada de stock (Movimientos) y, si el artículo se maneja por número de serie o por lote, crea esos registros (Números de serie / Lotes).
4. El inventario recibido queda disponible en la bodega. Desde ahí puede transferirse (Transferencias) a un técnico, un vehículo o un proyecto — el sistema siempre sabe quién tiene qué, vía el concepto de "inventory holder".
5. Cualquier usuario puede solicitar la salida de un artículo (Solicitudes de salida), indicando cantidad y motivo.
6. Un administrador aprueba o deniega. Si aprueba, se genera automáticamente la salida real de inventario y un PDF de respaldo; si deniega, se notifica el motivo y el inventario no se toca.
7. El material entregado puede consumirse formalmente en una Orden de trabajo (instalación/reparación en cliente), que al cerrarse también descuenta stock.
8. Periódicamente se realiza un Conteo físico que compara el sistema contra la realidad y genera ajustes automáticos si hay diferencias.
9. **Todo lo anterior queda registrado simultáneamente en varios lugares**: el Kardex (Movimientos) como el libro contable de existencias, el Calendario (entradas/salidas/transferencias/visitas), los Reportes y KPIs (para análisis), y la Auditoría (quién hizo qué, cuándo, y con qué cambio exacto de datos) — visible solo para administradores.

---

## Explicación de roles

El sistema define **5 roles de acceso** (`RoleEnum`) y, por separado, **4 sub-roles operativos** (`OperationalRoleEnum`) que no otorgan permisos por sí mismos sino que vinculan a un usuario con un registro de Técnico.

### super_admin — Super Administrador

- **Bypass incondicional:** este rol **ignora por completo tanto la matriz de permisos como cualquier restricción de rol fijo** en todo el sistema (confirmado en `PermissionService::can()` y en `RoleMiddleware`, ambos con un chequeo explícito `if ($user->isSuperAdmin()) return true/next` antes de evaluar cualquier otra regla).
- Puede ver, crear, editar y eliminar en absolutamente todos los módulos, incluyendo Base de datos, Auditoría, Permisos y Usuarios.
- Puede aprobar/denegar Solicitudes de salida y crear/recibir Órdenes de compra, aun cuando esas acciones están "cerradas" a un conjunto específico de roles para todos los demás — el bypass de super_admin se aplica también ahí.
- Pensado para 1 sola cuenta de máxima confianza; el sistema impide eliminar al último super_admin existente.

### admin — Administrador

- Acceso de lectura/escritura a prácticamente todos los módulos operativos por defecto (Artículos, Categorías, Ubicaciones, Proveedores, Movimientos, Calendario, Series, Lotes, Transferencias, Órdenes de trabajo, Préstamos, Garantías, Órdenes de compra, Conteos físicos, Alertas, Reportes, KPIs, Técnicos, Cuadrillas, Vehículos, Proyectos, Clientes).
- Es el **único rol** (junto con super_admin vía su bypass) que puede **aprobar o denegar Solicitudes de salida**.
- Acceso exclusivo (junto con super_admin) a Base de datos completa, Auditoría, Permisos y Usuarios.
- El sistema impide eliminar al último administrador existente.

### editor

- Puede crear y editar en la mayoría de módulos operativos, pero **no puede eliminar** registros en ellos (delete=false en el catálogo, movimientos, series, lotes, etc.).
- Puede crear Solicitudes de salida y Órdenes de compra, y recibir mercancía, pero **no puede aprobar/denegar solicitudes** ni acceder a Usuarios, Base de datos, Permisos o Auditoría.
- Es uno de los roles habilitados (junto con bodeguero) para descargar el resumen PDF del día en el Calendario.

### bodeguero — Bodeguero

- Perfil muy similar a editor mismo patrón de permisos (crear/editar sin eliminar en catálogo y operación), pensado para el personal de bodega.
- Puede crear/recibir Órdenes de compra, crear Transferencias, gestionar Series/Lotes/Técnicos/Vehículos/Cuadrillas/Proyectos/Clientes.
- No puede aprobar/denegar Solicitudes de salida ni acceder a Usuarios, Base de datos, Permisos o Auditoría.

### viewer — Visualizador

- Acceso de **solo lectura** (view=true) en prácticamente todos los módulos operativos — no puede crear, editar ni eliminar nada en Artículos, Categorías, Movimientos, Series, Lotes, Transferencias, Órdenes de trabajo, etc.
- **Excepción importante:** sí puede **crear Solicitudes de salida** (como cualquier otro rol) — puede pedir material aunque no pueda tocar el inventario directamente.
- No tiene acceso a Usuarios, Base de datos, Permisos ni Auditoría, ni puede aprobar/denegar solicitudes ni descargar el resumen PDF del calendario.

### Sub-roles operativos (no son roles de permisos)

Se asignan a un Usuario desde el módulo Usuarios (campo "Sub-rol operativo") y determinan si ese usuario tiene, además de su rol de acceso, un perfil de **personal de campo**:

- **Técnico**, **Miembro de cuadrilla**, **Conductor**: al asignarse, el sistema crea/sincroniza automáticamente un registro de Técnico (nombre, teléfono y estado activo siempre reflejan al Usuario), y puede asignarse a una Cuadrilla.
- **Bodeguero** (como sub-rol operativo, distinto del rol de acceso "bodeguero"): marca al usuario como personal de bodega pero no genera ningún registro enlazado adicional.
- Estos sub-roles **no otorgan ni quitan permisos** — son puramente organizacionales (para saber quién es quién en el campo) y habilitan las pantallas de "Ver inventario" por técnico.

---

## Caso ilustrativo: Solicitudes de salida

Este módulo es el mejor ejemplo de cómo interactúan roles y permisos en el sistema:

1. **Cualquier rol** (incluyendo viewer) puede entrar a "Hacer nueva solicitud de salida", elegir productos y cantidades, escribir el motivo, y enviarla. Queda en estado **Pendiente** y notifica a todos los administradores.
2. **Solo un administrador** (rol `admin`, o `super_admin` por su bypass universal) puede ver la pestaña "Pendientes de todos" con el detalle completo de quién solicitó, qué, cuándo, y aprobar o denegar.
3. Al **aprobar**, el sistema automáticamente: descuenta el stock de cada producto solicitado (movimiento de tipo Salida), genera un **PDF** con todos los datos de la solicitud (solicitante, productos, motivo, quién aprobó y cuándo), y notifica al solicitante que fue aprobada.
4. Al **denegar**, el administrador debe escribir un comentario obligatorio explicando el motivo; el sistema notifica al solicitante con ese comentario, y el inventario no se modifica.
5. En todo momento, un administrador puede consultar el historial completo: quién solicitó qué producto, en qué fecha, y en qué estado quedó (pendiente/aprobada/denegada), incluyendo el motivo de cualquier denegación.

Este mismo patrón — **"cualquiera puede pedir, solo un rol alto puede autorizar, y la autorización dispara efectos automáticos (inventario + documento + notificación)"** — se repite conceptualmente en Órdenes de compra (crear/recibir limitado a admin/editor/bodeguero) y en menor medida en Conteos físicos y Órdenes de trabajo (sin restricción de rol, pero con efectos automáticos similares sobre el inventario).

---

## Matriz de Roles × Módulos

Vista por defecto de cada rol (los usuarios pueden tener excepciones individuales configuradas en Usuarios → Permisos individuales). `super_admin` bypasea esta matriz por completo y siempre tiene acceso total; se incluye igualmente por transparencia.

| Módulo | super_admin | admin | editor | bodeguero | viewer |
|---|:---:|:---:|:---:|:---:|:---:|
| Artículos | CRUD | CRUD | CRE | CRE | V |
| Categorías | CRUD | CRUD | CRE | V | V |
| Ubicaciones | CRUD | CRUD | CRE | V | V |
| Proveedores | CRUD | CRUD | CRE | V | V |
| Movimientos (Kardex) | CRUD | CRUD | CRE | CRE | V |
| Números de serie | CRUD | CRUD | CRE* | CRE* | V |
| Lotes | CRUD | CRUD | CRE* | CRE* | V |
| Transferencias | CRUD | CRUD | CRE* | CRE* | V |
| Solicitudes de salida | CRUD + Aprobar/Denegar | CRUD + **Aprobar/Denegar** | V + Crear | V + Crear | V + Crear |
| Órdenes de compra | CRUD + Recibir | CRUD + Recibir* | V + Crear/Recibir* | V + Crear/Recibir* | V |
| Órdenes de trabajo | CRUD | CRUD | CRE | CRE | V |
| Conteos físicos | CRUD | CRUD | CRE | CRE | V |
| Préstamo de herramientas | CRUD | CRUD | CRE | CRE | V |
| Garantías (RMA) | CRUD | CRUD | CRE | CRE | V |
| Calendario | CRUD + PDF | CRUD + PDF | CRE + PDF | CRE | V |
| Alertas | CRUD | CRUD | CRE | CRE | V |
| Reportes | CRUD | CRUD | CRE | CRE | V |
| Indicadores (KPIs) | V | V | V | V | V |
| Técnicos / Cuadrillas / Vehículos / Proyectos / Clientes | CRUD | CRUD | CRE* | CRE* | V |
| Carga masiva | CRUD | CRUD | Sin acceso | Sin acceso | Sin acceso |
| Base de datos completa | CRUD | CRUD (solo rol admin/super_admin) | Sin acceso | Sin acceso | Sin acceso |
| Auditoría | CRUD | CRUD (solo rol admin/super_admin) | Sin acceso | Sin acceso | Sin acceso |
| Usuarios | CRUD | CRUD | Sin acceso | Sin acceso | Sin acceso |
| Permisos | CRUD | CRUD (solo rol admin/super_admin) | Sin acceso | Sin acceso | Sin acceso |

**Leyenda:** V = solo ver · C = crear · R = editar ("Revisar/actualizar") · U = eliminar ("borrar") · CRUD = ver+crear+editar+eliminar · CRE = ver+crear+editar (sin eliminar) · * = la creación/edición está controlada por un chequeo de rol fijo (`role:admin,editor,bodeguero`) en vez de la matriz de permisos, pero el efecto para estos tres roles es equivalente.

---

*Documento generado automáticamente a partir de una revisión exhaustiva del código fuente real del sistema.*
*Fecha de generación: 16 de julio de 2026.*
*Nota: este documento refleja el estado del sistema al momento de su generación. Cambios posteriores en el código (nuevos módulos, cambios de permisos, nuevos campos) no se reflejarán aquí automáticamente — debe regenerarse tras cambios significativos para mantenerse vigente.*
