"use client";

import { useMemo } from "react";
import { useLocale, type Locale } from "@/stores/locale";

export type { Locale };

type Entry = { en: string; es: string };

/**
 * UI string dictionary. Keys are stable ids; each carries an English and Spanish
 * value. Bundled long-form content (checklist + library) lives in JSON files and is
 * selected by locale in `lib/i18n-content.ts`. Proper nouns (NWS, OpenStreetMap,
 * place names, "BeReady", "SOS", "AES-256") are intentionally left untranslated.
 */
export const UI: Record<string, Entry> = {
  // ── Locale toggle ────────────────────────────────────────────────────────────
  "locale.aria": { en: "Language", es: "Idioma" },
  "locale.toEnglish": { en: "Switch to English", es: "Cambiar a inglés" },
  "locale.toSpanish": { en: "Switch to Spanish", es: "Cambiar a español" },

  // ── Bottom nav ───────────────────────────────────────────────────────────────
  "nav.home": { en: "Home", es: "Inicio" },
  "nav.checklist": { en: "Checklist", es: "Lista" },
  "nav.library": { en: "Library", es: "Guías" },
  "nav.map": { en: "Map", es: "Mapa" },
  "nav.alerts": { en: "Alerts", es: "Alertas" },
  "nav.ariaMain": { en: "Main navigation", es: "Navegación principal" },

  // ── SOS FAB ──────────────────────────────────────────────────────────────────
  "sos.fabAria": { en: "Emergency SOS", es: "SOS de emergencia" },

  // ── Home ─────────────────────────────────────────────────────────────────────
  "home.subtitle": { en: "Emergency Preparedness", es: "Preparación para emergencias" },
  "home.ariaFeatureNav": { en: "Feature navigation", es: "Navegación de funciones" },
  "home.tile.checklist.label": { en: "Preparedness Checklist", es: "Lista de preparación" },
  "home.tile.checklist.desc": { en: "Track your emergency supplies", es: "Controle sus suministros de emergencia" },
  "home.tile.vault.label": { en: "Document Vault", es: "Bóveda de documentos" },
  "home.tile.vault.desc": { en: "Encrypted ID & insurance copies", es: "Copias cifradas de identificación y seguros" },
  "home.tile.library.label": { en: "First Aid Library", es: "Guía de primeros auxilios" },
  "home.tile.library.desc": { en: "Guides that work offline", es: "Guías que funcionan sin conexión" },
  "home.tile.map.label": { en: "Hazard Map", es: "Mapa de riesgos" },
  "home.tile.map.desc": { en: "Shelters, hospitals & routes", es: "Refugios, hospitales y rutas" },
  "home.tile.alerts.label": { en: "Active Alerts", es: "Alertas activas" },
  "home.tile.alerts.desc": { en: "NWS emergency alerts for your area", es: "Alertas de emergencia del NWS para su zona" },

  // ── Alert banner / severity ──────────────────────────────────────────────────
  "alert.ariaBanner": { en: "{severity} alert: {headline}", es: "Alerta {severity}: {headline}" },
  "alert.sev.Extreme": { en: "Extreme", es: "Extrema" },
  "alert.sev.Severe": { en: "Severe", es: "Severa" },
  "alert.sev.Moderate": { en: "Moderate", es: "Moderada" },
  "alert.sev.Minor": { en: "Minor", es: "Menor" },
  "alert.sev.Unknown": { en: "Unknown", es: "Desconocida" },

  // ── Location pill ────────────────────────────────────────────────────────────
  "locpill.aria": { en: "Location: {label}. Tap to change.", es: "Ubicación: {label}. Toque para cambiar." },

  // ── Readiness bands (score ring + lists) ─────────────────────────────────────
  "score.missionReady": { en: "Mission ready", es: "Totalmente preparado" },
  "score.wellPrepared": { en: "Well prepared", es: "Bien preparado" },
  "score.building": { en: "Building readiness", es: "Avanzando en la preparación" },
  "score.starting": { en: "Just getting started", es: "Apenas comenzando" },

  // ── Checklist list ───────────────────────────────────────────────────────────
  "checklist.title": { en: "Preparedness Checklist", es: "Lista de preparación" },
  "checklist.itemsComplete": { en: "{done} of {total} items complete", es: "{done} de {total} elementos completados" },
  "checklist.readinessScore": { en: "Readiness Score", es: "Puntuación de preparación" },
  "checklist.progress": { en: "Progress", es: "Progreso" },
  "checklist.pctComplete": { en: "{pct}% complete", es: "{pct}% completado" },
  "checklist.ariaCategory": { en: "{name}: {done} of {total} complete", es: "{name}: {done} de {total} completados" },

  // ── Checklist detail ─────────────────────────────────────────────────────────
  "checklist.allCategories": { en: "All categories", es: "Todas las categorías" },
  "checklist.complete": { en: "{done} of {total} complete", es: "{done} de {total} completados" },
  "checklist.overall": { en: "Overall readiness:", es: "Preparación general:" },
  "checklist.recommended": { en: "Recommended", es: "Recomendado" },
  "checklist.ariaMarkComplete": { en: "Mark \"{title}\" as complete", es: "Marcar \"{title}\" como completado" },
  "checklist.ariaMarkIncomplete": { en: "Mark \"{title}\" as incomplete", es: "Marcar \"{title}\" como no completado" },
  "checklist.ariaCollapse": { en: "Collapse description", es: "Contraer descripción" },
  "checklist.ariaExpand": { en: "Expand description", es: "Expandir descripción" },

  // ── Library index ────────────────────────────────────────────────────────────
  "library.title": { en: "First Aid & Survival", es: "Primeros auxilios y supervivencia" },
  "library.availableOffline": { en: "Available offline · {count} guides", es: "Disponible sin conexión · {count} guías" },
  "library.disclaimer": {
    en: "Informational only — not a substitute for professional medical or emergency advice.",
    es: "Solo con fines informativos — no sustituye el consejo médico o de emergencia profesional.",
  },
  "library.searchPlaceholder": { en: "Search guides…", es: "Buscar guías…" },
  "library.searchAria": { en: "Search guides by title", es: "Buscar guías por título" },
  "library.filterAria": { en: "Filter by category", es: "Filtrar por categoría" },
  "library.filter.all": { en: "All", es: "Todas" },
  "library.cat.firstaid": { en: "First Aid", es: "Primeros auxilios" },
  "library.cat.survival": { en: "Survival", es: "Supervivencia" },
  "library.noMatch": { en: "No guides match “{query}”.", es: "Ninguna guía coincide con “{query}”." },

  // ── Library detail ───────────────────────────────────────────────────────────
  "library.backToLibrary": { en: "Back to library", es: "Volver a las guías" },
  "library.ariaWhenCall911": { en: "When to call 911", es: "Cuándo llamar al 911" },
  "library.call911If": { en: "Call 911 if… ", es: "Llame al 911 si… " },
  "library.call911Now": { en: "Call 911 Now", es: "Llamar al 911 ahora" },
  "library.steps": { en: "Steps", es: "Pasos" },
  "library.warnings": { en: "Warnings", es: "Advertencias" },

  // ── Alerts feed ──────────────────────────────────────────────────────────────
  "alerts.title": { en: "Alerts", es: "Alertas" },
  "alerts.subtitle": { en: "National Weather Service · your area", es: "National Weather Service · su zona" },
  "alerts.updated": { en: "Updated {time}", es: "Actualizado {time}" },
  "alerts.loading": { en: "Loading alerts…", es: "Cargando alertas…" },
  "alerts.demoSuffix": { en: " (demo)", es: " (demostración)" },
  "alerts.ariaRefresh": { en: "Refresh alerts", es: "Actualizar alertas" },
  "alerts.lastUpdatedSuffix": { en: " Last updated {time}.", es: " Última actualización {time}." },
  "alerts.checking": { en: "Checking for active alerts…", es: "Buscando alertas activas…" },
  "alerts.none": { en: "No active alerts", es: "No hay alertas activas" },
  "alerts.allClear": {
    en: "You're all clear for {label}{demo}. Pull down or tap refresh to check again.",
    es: "Todo despejado para {label}{demo}. Deslice hacia abajo o toque actualizar para volver a comprobar.",
  },
  "alerts.footer": {
    en: "Source: National Weather Service. In a life-threatening emergency, call 911.",
    es: "Fuente: National Weather Service. En una emergencia que ponga en peligro la vida, llame al 911.",
  },
  "alerts.whatToDo": { en: "What to do", es: "Qué hacer" },
  "alerts.effective": { en: "Effective: ", es: "Vigente: " },
  "alerts.expires": { en: "Expires: ", es: "Caduca: " },
  "alerts.ariaUnread": { en: "Unread", es: "Sin leer" },
  "alerts.err.offlineCached": { en: "You're offline — showing cached alerts.", es: "Está sin conexión — mostrando alertas guardadas." },
  "alerts.err.unreachableCached": {
    en: "Couldn't reach the National Weather Service — showing cached alerts.",
    es: "No se pudo contactar al National Weather Service — mostrando alertas guardadas.",
  },
  "alerts.err.offlineNone": { en: "You're offline — no alerts cached yet.", es: "Está sin conexión — aún no hay alertas guardadas." },
  "alerts.err.unreachableNone": {
    en: "Couldn't reach the National Weather Service.",
    es: "No se pudo contactar al National Weather Service.",
  },

  // ── Map ──────────────────────────────────────────────────────────────────────
  "map.loading": { en: "Loading map…", es: "Cargando mapa…" },
  "map.title": { en: "Hazard Map", es: "Mapa de riesgos" },
  "map.subtitle": {
    en: "Shelters · Hospitals · Pharmacies · Fire · Police · Fuel · Routes",
    es: "Refugios · Hospitales · Farmacias · Bomberos · Policía · Combustible · Rutas",
  },
  "map.ariaRecenter": { en: "Recenter on my location", es: "Centrar en mi ubicación" },
  "map.ariaHideRoutes": { en: "Hide evacuation routes", es: "Ocultar rutas de evacuación" },
  "map.ariaShowRoutes": { en: "Show evacuation routes", es: "Mostrar rutas de evacuación" },
  "map.caching": { en: "Caching map for offline… {pct}%", es: "Guardando el mapa sin conexión… {pct}%" },
  "map.outOfRegion": {
    en: "Tiles for this location aren't pre-cached. Connect to internet to load.",
    es: "Las imágenes de esta ubicación no están guardadas. Conéctese a internet para cargarlas.",
  },
  "map.ariaDismissNotice": { en: "Dismiss notice", es: "Descartar aviso" },
  "map.offlineBanner": { en: "Offline — showing cached tiles and data", es: "Sin conexión — mostrando imágenes y datos guardados" },
  "map.demoRoute": { en: "Demo route", es: "Ruta de demostración" },
  "map.routeFallback": { en: "Route", es: "Ruta" },
  "map.cat.shelter": { en: "Shelter", es: "Refugio" },
  "map.cat.hospital": { en: "Hospital", es: "Hospital" },
  "map.cat.gas": { en: "Fuel", es: "Combustible" },
  "map.cat.water": { en: "Water", es: "Agua" },
  "map.cat.pharmacy": { en: "Pharmacy", es: "Farmacia" },
  "map.cat.fire_station": { en: "Fire Station", es: "Bomberos" },
  "map.cat.police": { en: "Police", es: "Policía" },
  "map.primaryRoute": { en: "Primary route", es: "Ruta principal" },
  "map.alternateRoute": { en: "Alternate route", es: "Ruta alternativa" },
  "map.emergencyLocation": { en: "Emergency location", es: "Ubicación de emergencia" },
  "map.call": { en: "Call {phone}", es: "Llamar a {phone}" },
  "map.openInMaps": { en: "Open in Maps", es: "Abrir en Mapas" },

  // ── Location settings ────────────────────────────────────────────────────────
  "loc.badge.gps": { en: "GPS", es: "GPS" },
  "loc.badge.manual": { en: "Manual", es: "Manual" },
  "loc.badge.fallback": { en: "Demo fallback", es: "Ubicación de demostración" },
  "loc.ariaBackHome": { en: "Back to home", es: "Volver al inicio" },
  "loc.home": { en: "Home", es: "Inicio" },
  "loc.title": { en: "Location", es: "Ubicación" },
  "loc.subtitle": { en: "Used for alerts, map, and SOS", es: "Se usa para alertas, mapa y SOS" },
  "loc.current": { en: "Current location", es: "Ubicación actual" },
  "loc.mode": { en: "Location mode", es: "Modo de ubicación" },
  "loc.auto": { en: "Auto (GPS)", es: "Automático (GPS)" },
  "loc.manual": { en: "Manual", es: "Manual" },
  "loc.gotFromGps": { en: "Location obtained from GPS.", es: "Ubicación obtenida del GPS." },
  "loc.waitingGps": { en: "Waiting for GPS fix…", es: "Esperando señal del GPS…" },
  "loc.refreshError": {
    en: "Could not get location. Check that location access is allowed.",
    es: "No se pudo obtener la ubicación. Compruebe que el acceso a la ubicación esté permitido.",
  },
  "loc.acquiring": { en: "Acquiring…", es: "Obteniendo…" },
  "loc.refresh": { en: "Refresh location", es: "Actualizar ubicación" },
  "loc.searchAddress": { en: "Search address", es: "Buscar dirección" },
  "loc.searchPlaceholder": { en: "City, address, or zip code…", es: "Ciudad, dirección o código postal…" },
  "loc.searchError": { en: "Search failed. Check your connection.", es: "La búsqueda falló. Compruebe su conexión." },
  "loc.noResults": { en: "No results found.", es: "No se encontraron resultados." },
  "loc.quickPresets": { en: "Quick presets", es: "Ubicaciones rápidas" },
  "loc.switchBackAuto": { en: "Switch back to Auto GPS", es: "Volver al GPS automático" },

  // ── Preset scenarios ─────────────────────────────────────────────────────────
  "preset.default": { en: "Default location", es: "Ubicación predeterminada" },
  "preset.wildfire": { en: "Wildfire (2018 Camp Fire)", es: "Incendio forestal (Camp Fire 2018)" },
  "preset.hurricane": { en: "Hurricane (Katrina region)", es: "Huracán (región de Katrina)" },
  "preset.flood": { en: "Flood (Harvey region)", es: "Inundación (región de Harvey)" },
  "preset.earthquake": { en: "Earthquake", es: "Terremoto" },
  "preset.homeSuffix": { en: " (home)", es: " (casa)" },

  // ── Contacts ─────────────────────────────────────────────────────────────────
  "contacts.backToSos": { en: "Back to SOS", es: "Volver a SOS" },
  "contacts.title": { en: "Emergency Contacts", es: "Contactos de emergencia" },
  "contacts.subtitle": {
    en: "Texted your location when you activate SOS · {count}/{max}",
    es: "Reciben su ubicación por mensaje al activar SOS · {count}/{max}",
  },
  "contacts.ariaAdd": { en: "Add emergency contact", es: "Agregar contacto de emergencia" },
  "contacts.loading": { en: "Loading…", es: "Cargando…" },
  "contacts.max": { en: "Maximum of {max} contacts reached.", es: "Se alcanzó el máximo de {max} contactos." },
  "contacts.ariaEdit": { en: "Edit {name}", es: "Editar {name}" },
  "contacts.ariaDelete": { en: "Delete {name}", es: "Eliminar {name}" },
  "contacts.name": { en: "Name", es: "Nombre" },
  "contacts.phone": { en: "Phone", es: "Teléfono" },
  "contacts.relation": { en: "Relationship (optional)", es: "Relación (opcional)" },
  "contacts.errName": { en: "Enter a name.", es: "Ingrese un nombre." },
  "contacts.errPhone": {
    en: "Enter a valid phone number (at least 7 digits).",
    es: "Ingrese un número de teléfono válido (al menos 7 dígitos).",
  },
  "contacts.errSave": { en: "Could not save. Please try again.", es: "No se pudo guardar. Inténtelo de nuevo." },
  "contacts.saving": { en: "Saving…", es: "Guardando…" },
  "contacts.save": { en: "Save contact", es: "Guardar contacto" },
  "contacts.ariaCancel": { en: "Cancel", es: "Cancelar" },
  "contacts.emptyTitle": { en: "No contacts yet", es: "Aún no hay contactos" },
  "contacts.emptyBody": {
    en: "Add at least one person who should be texted your location in an emergency.",
    es: "Agregue al menos una persona que deba recibir su ubicación por mensaje en una emergencia.",
  },

  // ── SOS screen ───────────────────────────────────────────────────────────────
  "sos.ariaClose": { en: "Close SOS screen", es: "Cerrar la pantalla de SOS" },
  "sos.ariaActivate": { en: "Activate SOS — start emergency broadcast", es: "Activar SOS — iniciar la transmisión de emergencia" },
  "sos.tapToBroadcast": {
    en: "Tap to broadcast your live location, sound an alarm, flash a strobe, and text your emergency contacts.",
    es: "Toque para transmitir su ubicación en vivo, hacer sonar una alarma, encender una luz estroboscópica y enviar su ubicación a sus contactos de emergencia.",
  },
  "sos.call911": { en: "Call 911", es: "Llamar al 911" },
  "sos.manageContacts": { en: "Manage Emergency Contacts", es: "Administrar contactos de emergencia" },

  // ── SOS active ───────────────────────────────────────────────────────────────
  "sos.active": { en: "SOS Active", es: "SOS activo" },
  "sos.liveLocation": { en: "Live location", es: "Ubicación en vivo" },
  "sos.openInGoogleMaps": { en: "Open in Google Maps", es: "Abrir en Google Maps" },
  "sos.locUnavailable": { en: "Location unavailable — searching…", es: "Ubicación no disponible — buscando…" },
  "sos.acquiringGps": { en: "Acquiring GPS…", es: "Obteniendo señal del GPS…" },
  "sos.strobeOn": { en: "Stop Strobe Light", es: "Detener luz estroboscópica" },
  "sos.strobeOff": { en: "Strobe Light", es: "Luz estroboscópica" },
  "sos.alarmOn": { en: "Stop Alarm", es: "Detener alarma" },
  "sos.alarmOff": { en: "Sound Alarm", es: "Hacer sonar alarma" },
  "sos.sendText": { en: "Send SOS Text ({count})", es: "Enviar mensaje SOS ({count})" },
  "sos.noContacts1": { en: "No emergency contacts saved. ", es: "No hay contactos de emergencia guardados. " },
  "sos.addOne": { en: "Add one", es: "Agregue uno" },
  "sos.noContacts2": { en: " to send your location.", es: " para enviar su ubicación." },
  "sos.stop": { en: "Stop SOS", es: "Detener SOS" },

  // ── SOS SMS message ──────────────────────────────────────────────────────────
  "sms.emergency": { en: "🚨 EMERGENCY — I need help.", es: "🚨 EMERGENCIA — necesito ayuda." },
  "sms.myLocation": { en: "My location:", es: "Mi ubicación:" },
  "sms.locUnavailable": { en: "Location unavailable.", es: "Ubicación no disponible." },
  "sms.sentVia": { en: "Sent via BeReady app.", es: "Enviado desde la app BeReady." },

  // ── Vault unlock ─────────────────────────────────────────────────────────────
  "vault.checking": { en: "Checking vault…", es: "Comprobando la bóveda…" },
  "vault.secureTitle": { en: "Secure your vault", es: "Proteja su bóveda" },
  "vault.lockedTitle": { en: "Vault locked", es: "Bóveda bloqueada" },
  "vault.setupSubtitle": {
    en: "Documents are encrypted on this device and never leave it.",
    es: "Los documentos se cifran en este dispositivo y nunca salen de él.",
  },
  "vault.unlockSubtitle": {
    en: "Enter your passphrase to decrypt your documents.",
    es: "Ingrese su frase de contraseña para descifrar sus documentos.",
  },
  "vault.passphrase": { en: "Passphrase", es: "Frase de contraseña" },
  "vault.confirmPassphrase": { en: "Confirm passphrase", es: "Confirmar frase de contraseña" },
  "vault.requireBiometric": {
    en: "Require Face ID / fingerprint to unlock",
    es: "Exigir Face ID / huella digital para desbloquear",
  },
  "vault.creating": { en: "Creating…", es: "Creando…" },
  "vault.unlocking": { en: "Unlocking…", es: "Desbloqueando…" },
  "vault.createVault": { en: "Create vault", es: "Crear bóveda" },
  "vault.unlock": { en: "Unlock", es: "Desbloquear" },
  "vault.noRecoveryWarning": {
    en: "There is no recovery. If you forget this passphrase, your documents cannot be decrypted.",
    es: "No hay recuperación. Si olvida esta frase de contraseña, sus documentos no se podrán descifrar.",
  },
  "vault.errMinChars": { en: "Use at least 8 characters.", es: "Use al menos 8 caracteres." },
  "vault.errNoMatch": { en: "Passphrases do not match.", es: "Las frases de contraseña no coinciden." },
  "vault.errEnterPass": { en: "Enter your passphrase.", es: "Ingrese su frase de contraseña." },
  "vault.haveRecoveryCode": { en: "Have a recovery code?", es: "¿Tiene un código de recuperación?" },
  // vault store errors
  "vault.err.storageUnavailable": {
    en: "Vault storage is unavailable on this device.",
    es: "El almacenamiento de la bóveda no está disponible en este dispositivo.",
  },
  "vault.err.createFailed": { en: "Could not create the vault. Please try again.", es: "No se pudo crear la bóveda. Inténtelo de nuevo." },
  "vault.err.biometricFailed": {
    en: "Biometric verification was cancelled or failed.",
    es: "La verificación biométrica se canceló o falló.",
  },
  "vault.err.incorrectPass": { en: "Incorrect passphrase.", es: "Frase de contraseña incorrecta." },
  "vault.err.unlockFailed": { en: "Could not unlock the vault.", es: "No se pudo desbloquear la bóveda." },
  "vault.err.legacyRemoveFailed": {
    en: "Could not remove the recovery code. Please try again.",
    es: "No se pudo eliminar el código de recuperación. Inténtelo de nuevo.",
  },
  "vault.err.noRecovery": {
    en: "No recovery code is set up on this device.",
    es: "No hay un código de recuperación configurado en este dispositivo.",
  },
  "vault.err.codeWrong": { en: "That code didn't unlock the vault.", es: "Ese código no desbloqueó la bóveda." },
  "vault.err.contactSaveFailed": {
    en: "Could not save the contact information.",
    es: "No se pudo guardar la información de contacto.",
  },
  "vault.err.contactRemoveFailed": {
    en: "Could not remove the contact information.",
    es: "No se pudo eliminar la información de contacto.",
  },

  // ── Vault index ──────────────────────────────────────────────────────────────
  "vault.title": { en: "Document Vault", es: "Bóveda de documentos" },
  "vault.indexSubtitle": { en: "AES-256 encrypted · stored only on this device", es: "Cifrado AES-256 · guardado solo en este dispositivo" },
  "vault.ariaLock": { en: "Lock vault", es: "Bloquear bóveda" },
  "vault.lock": { en: "Lock", es: "Bloquear" },
  "vault.encrypting": { en: "Encrypting…", es: "Cifrando…" },
  "vault.addDocument": { en: "Add document", es: "Agregar documento" },
  "vault.errAddFile": { en: "Could not add that file. Please try again.", es: "No se pudo agregar ese archivo. Inténtelo de nuevo." },
  "vault.errReadDocs": { en: "Could not read your documents.", es: "No se pudieron leer sus documentos." },
  "vault.legacyBanner": {
    en: "Plan for the unexpected — set up legacy access so a trusted person can recover this vault if something happens to you.",
    es: "Planifique para lo inesperado — configure el acceso heredado para que una persona de confianza pueda recuperar esta bóveda si algo le ocurre.",
  },
  "vault.setUp": { en: "Set up", es: "Configurar" },
  "vault.ariaDismissLegacy": { en: "Dismiss legacy access reminder", es: "Descartar el recordatorio de acceso heredado" },
  "vault.manageLegacy": { en: "Manage legacy access", es: "Administrar acceso heredado" },

  // ── Vault empty state ────────────────────────────────────────────────────────
  "vault.emptyTitle": { en: "Your vault is empty", es: "Su bóveda está vacía" },
  "vault.emptyBody": {
    en: "Store the documents you would need in an evacuation. Everything is encrypted on this device — nothing is uploaded.",
    es: "Guarde los documentos que necesitaría en una evacuación. Todo se cifra en este dispositivo — nada se sube a internet.",
  },
  "vault.sug.ids.label": { en: "IDs & passports", es: "Identificaciones y pasaportes" },
  "vault.sug.ids.hint": { en: "Driver's license, passport, birth certificate", es: "Licencia de conducir, pasaporte, acta de nacimiento" },
  "vault.sug.insurance.label": { en: "Insurance cards", es: "Tarjetas de seguro" },
  "vault.sug.insurance.hint": { en: "Health, auto, home/renter policies", es: "Pólizas de salud, auto, hogar/inquilino" },
  "vault.sug.rx.label": { en: "Prescriptions", es: "Recetas médicas" },
  "vault.sug.rx.hint": { en: "Medication lists, dosages, pharmacy info", es: "Listas de medicamentos, dosis, datos de la farmacia" },
  "vault.sug.medical.label": { en: "Medical records", es: "Registros médicos" },
  "vault.sug.medical.hint": { en: "Allergies, conditions, doctor contacts", es: "Alergias, afecciones, contactos médicos" },

  // ── Vault card / detail / viewer / actions ───────────────────────────────────
  "vault.ariaBack": { en: "Back to vault", es: "Volver a la bóveda" },
  "vault.documentFallback": { en: "Document", es: "Documento" },
  "vault.ariaOptions": { en: "Document options", es: "Opciones del documento" },
  "vault.loading": { en: "Loading…", es: "Cargando…" },
  "vault.notExist": { en: "This document no longer exists.", es: "Este documento ya no existe." },
  "vault.decryptFailed": { en: "This document could not be decrypted.", es: "No se pudo descifrar este documento." },
  "vault.decrypting": { en: "Decrypting…", es: "Descifrando…" },
  "vault.rename": { en: "Rename", es: "Cambiar nombre" },
  "vault.delete": { en: "Delete", es: "Eliminar" },
  "vault.renameDocument": { en: "Rename document", es: "Cambiar nombre del documento" },
  "vault.ariaDocName": { en: "Document name", es: "Nombre del documento" },
  "vault.cancel": { en: "Cancel", es: "Cancelar" },
  "vault.saveBtn": { en: "Save", es: "Guardar" },
  "vault.deleteConfirmTitle": { en: "Delete this document?", es: "¿Eliminar este documento?" },
  "vault.deleteConfirmBody": {
    en: "This permanently removes the encrypted file from this device. It cannot be undone.",
    es: "Esto elimina permanentemente el archivo cifrado de este dispositivo. No se puede deshacer.",
  },
  "vault.ariaClose": { en: "Close", es: "Cerrar" },

  // ── Legacy access ────────────────────────────────────────────────────────────
  "legacy.backToVault": { en: "Back to vault", es: "Volver a la bóveda" },
  "legacy.title": { en: "Legacy Access", es: "Acceso heredado" },
  "legacy.subtitle": { en: "Let a trusted person recover this vault if you can't.", es: "Permita que una persona de confianza recupere esta bóveda si usted no puede." },
  "legacy.explainer": {
    en: "Your vault is encrypted and only you can open it. That's a feature — until it isn't. With a recovery code, someone you trust can access your documents in an emergency, without ever knowing your passphrase. Generate the code, share it with a family member or lawyer, and store the original somewhere safe.",
    es: "Su bóveda está cifrada y solo usted puede abrirla. Eso es una ventaja — hasta que deja de serlo. Con un código de recuperación, alguien de su confianza puede acceder a sus documentos en una emergencia, sin conocer jamás su frase de contraseña. Genere el código, compártalo con un familiar o abogado y guarde el original en un lugar seguro.",
  },
  "legacy.generate": { en: "Generate recovery code", es: "Generar código de recuperación" },
  "legacy.generating": { en: "Generating your recovery code…", es: "Generando su código de recuperación…" },
  "legacy.activeBanner": {
    en: "Legacy access is active. Anyone with this code can recover your vault on any device. Treat it like a house key.",
    es: "El acceso heredado está activo. Cualquiera con este código puede recuperar su bóveda en cualquier dispositivo. Trátelo como la llave de su casa.",
  },
  "legacy.done": { en: "Done", es: "Listo" },
  "legacy.removeCode": { en: "Remove recovery code", es: "Eliminar código de recuperación" },
  "legacy.activeSince": { en: "Recovery code is active since {date}.", es: "El código de recuperación está activo desde {date}." },
  "legacy.activeNoDate": { en: "Recovery code is active.", es: "El código de recuperación está activo." },
  "legacy.regenNote": {
    en: "Generating a new code replaces the old one. The previous code stops working immediately.",
    es: "Generar un código nuevo reemplaza al anterior. El código previo deja de funcionar de inmediato.",
  },
  "legacy.removeAndRegen": { en: "Remove and regenerate", es: "Eliminar y regenerar" },
  "legacy.removeDialogTitle": { en: "Remove recovery code?", es: "¿Eliminar el código de recuperación?" },
  "legacy.removeDialogBody": {
    en: "Removing the recovery code means no one can recover this vault but you. If you lose your passphrase, the documents are gone. Continue?",
    es: "Eliminar el código de recuperación significa que nadie más que usted podrá recuperar esta bóveda. Si pierde su frase de contraseña, los documentos se perderán. ¿Continuar?",
  },
  "legacy.removeCodeBtn": { en: "Remove code", es: "Eliminar código" },
  "legacy.keepIt": { en: "Keep it", es: "Conservarlo" },
  "legacy.errUnlockFirst": { en: "Unlock the vault first.", es: "Primero desbloquee la bóveda." },
  "legacy.errSetupFailed": { en: "Could not set up legacy access. Please try again.", es: "No se pudo configurar el acceso heredado. Inténtelo de nuevo." },

  // ── Recovery code reveal ─────────────────────────────────────────────────────
  "reveal.warning": {
    en: "This code will only be shown once. Save it now — there is no way to recover it later.",
    es: "Este código solo se mostrará una vez. Guárdelo ahora — no hay forma de recuperarlo después.",
  },
  "reveal.ariaCode": { en: "Recovery code: {code}", es: "Código de recuperación: {code}" },
  "reveal.copy": { en: "Copy", es: "Copiar" },
  "reveal.copied": { en: "Copied", es: "Copiado" },
  "reveal.print": { en: "Print", es: "Imprimir" },
  "reveal.saved": { en: "I've saved it", es: "Ya lo guardé" },
  "reveal.errCopy": { en: "Couldn't copy. Select the code and copy it manually.", es: "No se pudo copiar. Seleccione el código y cópielo manualmente." },
  "reveal.errPrint": { en: "Couldn't open the print dialog on this device.", es: "No se pudo abrir el cuadro de impresión en este dispositivo." },
  "reveal.lawyerSection": { en: "Letter of instruction for your lawyer", es: "Carta de instrucciones para su abogado" },
  "reveal.lawyerNote": {
    en: "Print or copy this text, sign it, and lodge it with your lawyer or estate documents alongside the recovery code. Your lawyer holds the code in trust and passes it to your beneficiary when the time comes.",
    es: "Imprima o copie este texto, fírmelo y entréguelo a su abogado o guárdelo con sus documentos testamentarios junto con el código de recuperación. Su abogado custodia el código y lo entrega a su beneficiario cuando llegue el momento.",
  },
  "reveal.letter": {
    en: "I have set up an encrypted document vault using an app called BeReady. This code can be used to access it in the event of my incapacitation or death. Please keep this code secure and provide it to my designated beneficiary only upon verification of the relevant circumstances.\n\nRecovery code: {code}\n\nTo use it: open the BeReady app, go to the vault, and tap \"Have a recovery code?\".",
    es: "He configurado una bóveda de documentos cifrada con una aplicación llamada BeReady. Este código puede utilizarse para acceder a ella en caso de mi incapacidad o fallecimiento. Le ruego conservar este código de forma segura y entregarlo a mi beneficiario designado únicamente tras verificar las circunstancias pertinentes.\n\nCódigo de recuperación: {code}\n\nPara utilizarlo: abra la aplicación BeReady, vaya a la bóveda y toque \"¿Tiene un código de recuperación?\".",
  },
  "reveal.copyLetter": { en: "Copy letter text", es: "Copiar el texto de la carta" },

  // ── Vault recover (trustee) ──────────────────────────────────────────────────
  "recover.subtitle": { en: "Enter the recovery code provided by the vault owner.", es: "Ingrese el código de recuperación proporcionado por el propietario de la bóveda." },
  "recover.codeLabel": { en: "Recovery code", es: "Código de recuperación" },
  "recover.charCount": { en: "{count}/{total} characters", es: "{count}/{total} caracteres" },
  "recover.unlocking": { en: "Unlocking…", es: "Desbloqueando…" },
  "recover.unlockVault": { en: "Unlock vault", es: "Desbloquear bóveda" },
  "recover.locked": { en: "Too many attempts. Try again in {time}.", es: "Demasiados intentos. Inténtelo de nuevo en {time}." },
  "recover.wrong": { en: "That code didn't unlock the vault. Check for typos and try again.", es: "Ese código no desbloqueó la bóveda. Revise si hay errores e inténtelo de nuevo." },
  "recover.disclaimer": {
    en: "This will unlock the vault on this device. The original owner's normal sign-in is not affected.",
    es: "Esto desbloqueará la bóveda en este dispositivo. El inicio de sesión normal del propietario original no se ve afectado.",
  },

  // ── Legacy contact form (owner) ──────────────────────────────────────────────
  "lcf.title": { en: "Estate & legal contact", es: "Contacto legal y patrimonial" },
  "lcf.desc": {
    en: "Shown to anyone who recovers this vault with the recovery code. Point them to your lawyer or executor — the person who can release the rest of your personal information and affairs.",
    es: "Se muestra a quien recupere esta bóveda con el código de recuperación. Indíquele su abogado o albacea — la persona que puede facilitar el resto de su información personal y sus asuntos.",
  },
  "lcf.contactName": { en: "Lawyer / executor name", es: "Nombre del abogado / albacea" },
  "lcf.contactNamePh": { en: "Jane Doe, Esq.", es: "Lic. Juana Pérez" },
  "lcf.firm": { en: "Firm or organization", es: "Firma u organización" },
  "lcf.firmPh": { en: "Doe & Associates LLP", es: "Pérez y Asociados, S.C." },
  "lcf.phone": { en: "Phone", es: "Teléfono" },
  "lcf.phonePh": { en: "+1 415 555 0123", es: "+1 415 555 0123" },
  "lcf.email": { en: "Email", es: "Correo electrónico" },
  "lcf.emailPh": { en: "jane@doelaw.com", es: "juana@perezlegal.com" },
  "lcf.notes": { en: "Notes for your trusted person", es: "Notas para su persona de confianza" },
  "lcf.notesPh": {
    en: "e.g. My will is held at the firm. Ask for the estate file under my name.",
    es: "p. ej. Mi testamento está en la firma. Solicite el expediente sucesorio a mi nombre.",
  },
  "lcf.saving": { en: "Saving…", es: "Guardando…" },
  "lcf.saved": { en: "Saved", es: "Guardado" },
  "lcf.save": { en: "Save contact", es: "Guardar contacto" },

  // ── Legacy contact card (trustee) ────────────────────────────────────────────
  "lcc.title": { en: "Who to contact for more information", es: "A quién contactar para más información" },
  "lcc.desc": {
    en: "The vault owner left this contact so you can reach their lawyer or executor for the rest of their personal information and affairs.",
    es: "El propietario de la bóveda dejó este contacto para que pueda comunicarse con su abogado o albacea y obtener el resto de su información personal y sus asuntos.",
  },
  "lcc.contact": { en: "Contact", es: "Contacto" },
  "lcc.firm": { en: "Firm", es: "Firma" },
  "lcc.phone": { en: "Phone", es: "Teléfono" },
  "lcc.email": { en: "Email", es: "Correo electrónico" },
};

type Params = Record<string, string | number>;

function interpolate(str: string, params?: Params): string {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (_, k) =>
    k in params ? String(params[k]) : `{${k}}`
  );
}

/** Translate a key for a given locale (pure; usable outside React). */
export function translate(locale: Locale, key: string, params?: Params): string {
  const entry = UI[key];
  if (!entry) return interpolate(key, params);
  return interpolate(entry[locale] ?? entry.en, params);
}

export type TFunc = (key: string, params?: Params) => string;

/** Hook returning a `t(key, params?)` bound to the current locale. */
export function useT(): TFunc {
  const locale = useLocale();
  return useMemo<TFunc>(() => (key, params) => translate(locale, key, params), [locale]);
}
