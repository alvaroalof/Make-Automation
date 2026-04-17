# B2B Lead Router Prototype (Práctica 6)

Este proyecto es un **Living Prototype** diseñado para simular y validar la arquitectura de ruteo de leads basada en formularios de **Typeform** para implementaciones en **Make (Integromat)**.

## 🚀 Propósito de la Arquitectura
El objetivo de este módulo es la **cualificación inteligente de leads B2B**. Mediante un Router con 4 rutas específicas, el sistema evalúa el perfil de la empresa, la urgencia y el presupuesto para derivar cada lead al flujo correspondiente dentro de un CRM o motor de ventas.

### Las 4 Rutas de Ruteo:
1.  **ALTA (VIP):** Leads de empresas grandes con alta urgencia y presupuesto alto. Requieren atención inmediata del equipo AEC/Sales.
2.  **MEDIA (Growth):** Leads cualificados con interés genuino pero menor urgencia o tamaño. Entran en flujos comerciales estándar.
3.  **BAJA (Nurturing):** Perfiles educativos (estudiantes), curiosos o sin presupuesto. Se derivan a campañas de marketing por correo electrónico automatizadas.
4.  **REVISIÓN (Manual):** Casos con datos incompletos, emails sospechosos o inconsistencias sistémicas. Requieren validación humana antes de ser procesados.

## 🛠️ Tecnologías Utilizadas
- **React 19 + Vite:** Framework de interfaz.
- **Tailwind CSS:** Diseño UI estilizado (Sleek Interface).
- **Motion (Framer Motion):** Micro-interacciones y transiciones de datos.
- **Lucide React:** Iconografía técnica.

## 🧩 Lógica de Filtros (Contexto Make.com)
El simulador incluido en `App.tsx` utiliza las siguientes expresiones lógicas (pseudo-código de Make.com):

- **VIP Lead:** `{{tamano}} = "201+" AND {{urgencia}} = "Inmediata" AND {{presupuesto}} = "Alto"`
- **Qualified Lead:** `({{tamano}} IN ["11-50", "1-200"] AND {{interes}} = "Buscando solución") OR ({{tamano}} = "201+" AND {{urgencia}} != "Inmediata")`
- **Revision:** `{{email}} NOT EXISTS OR ({{tamano}} = "201+" AND {{presupuesto}} = "Bajo")`

## 🧪 Pruebas de Calidad
Se han documentado e implementado **15 casos de prueba** que cubren:
- Escenarios nominales (leads ideales).
- Escenarios incompletos (datos faltantes).
- Escenarios límite (Edge cases de inconsistencia).

## 🔒 Auditoría de Seguridad
- **Cero Secretos:** No hay llaves de API ni credenciales hardcodadas.
- **Entorno Seguro:** Uso de variables de entorno para cualquier integración externa.
- **Mock Data:** Toda la data contenida es para propósitos de simulación y no contiene información real.

## 📦 Instalación y Ejecución
1.  Instalar dependencias: `npm install`
2.  Ejecutar en desarrollo: `npm run dev`
3.  Construir para producción: `npm run build`

---
*Desarrollado para la Práctica 6 - Automatización de Arquitecturas B2B.*
