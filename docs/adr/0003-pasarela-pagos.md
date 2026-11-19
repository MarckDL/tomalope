# ADR 0003 · Pago alojado e integración por adaptador

**Estado** · Yape y tarjetas confirmados para el MVP. Proveedor en evaluación desde el 18 de noviembre de 2026.

**Decisión** · Evaluar primero Mercado Pago Checkout Pro y comparar con CulqiOnline e Izipay Online. Confirmar habilitación, sandbox, conciliación, reembolsos, acreditación y costos para la cuenta del comercio.

**Alternativas** · Pago alojado y captura integrada con componentes del proveedor. Elegir el flujo que permita los dos medios y reduzca el alcance de datos sensibles.

**Consecuencias** · Verificar evento y consultar la API del proveedor. El sistema decide el estado por evidencia de servidor y deja excepciones para operación.

Ver [MVP y selección de pagos](../06-funcionalidades-mvp.md).
