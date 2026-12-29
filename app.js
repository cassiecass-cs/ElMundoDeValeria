import { CasaJugador } from "./game/escenarios/CasaJugador.js";

const canvas = document.getElementById("canvas");
const ctx = canvas?.getContext("2d");

if (!canvas || !ctx) {
	throw new Error('No se encontró el elemento <canvas id="canvas"> o su contexto 2D.');
}

// Cambia a "deploy" para producción
export const MODO_ENTORNO = "debug"; // "debug" | "deploy"
export const CLAVE_STORAGE_COFRE = "motor2d_cofre_casa_jugador_v1";
export const CLAVE_STORAGE_INVENTARIO = "motor2d_inventario_jugador_v1";
export const CLAVE_STORAGE_PROGRESO = "motor2d_progreso_jugador_v1";
export const CLAVE_STORAGE_HISTORIA = "motor2d_historia_v1";
export const CLAVE_STORAGE_DIALOGOS = "motor2d_dialogos_v1";

const CLAVES_DEBUG_RESET = [
	CLAVE_STORAGE_COFRE,
	CLAVE_STORAGE_INVENTARIO,
	CLAVE_STORAGE_PROGRESO,
	CLAVE_STORAGE_HISTORIA,
	CLAVE_STORAGE_DIALOGOS,
];

const REGISTRO_ESCENARIOS = new Map([["casa", CasaJugador]]);

let escenarioActual = null;
let jugadorCompartido = null;

let mostrarDialogoLimpieza = MODO_ENTORNO === "debug";
let botonLimpiarSi = { x: 0, y: 0, ancho: 124, alto: 36 };
let botonLimpiarNo = { x: 0, y: 0, ancho: 124, alto: 36 };

function resetearJugadorEnMemoria(jugador) {
	if (!jugador) return;
	jugador.manos = Array(jugador.capacidadManos ?? 2).fill(null);
	jugador.bolsillos = Array(jugador.capacidadBolsillos ?? 4).fill(null);
	jugador.mochila = Array(jugador.capacidadMochila ?? 10).fill(null);
	jugador.dinero = 0;
	jugador.puntos = 0;
	jugador.vidas = jugador.maxVidas ?? 100;
	jugador.energia = jugador.maxEnergia ?? 100;
	jugador.estadoJuego = "activo";
}

function limpiarTodoDebug() {
	try {
		for (const clave of CLAVES_DEBUG_RESET) {
			localStorage.removeItem(clave);
		}
	} catch {
		// Ignorar errores de almacenamiento o modo privado
	}

	resetearJugadorEnMemoria(jugadorCompartido);
	resetearJugadorEnMemoria(escenarioActual?.jugador);

	if (Array.isArray(escenarioActual?.cofreSlots)) {
		escenarioActual.cofreSlots.fill(null);
	}

	if (escenarioActual) {
		escenarioActual.reiniciarHistoriaYObjetos?.();
	}
}

function registrarEscenario(id, ClaseEscenario) {
	REGISTRO_ESCENARIOS.set(id, ClaseEscenario);
}

function cargarEscenario(idEscenario, opciones = {}) {
	const ClaseEscenario = REGISTRO_ESCENARIOS.get(idEscenario) ?? CasaJugador;

	escenarioActual?.limpiarEntradas?.();

	escenarioActual = new ClaseEscenario(canvas, {
		modoEntorno: MODO_ENTORNO,
		clavesStorage: {
			cofre: CLAVE_STORAGE_COFRE,
			inventario: CLAVE_STORAGE_INVENTARIO,
			progreso: CLAVE_STORAGE_PROGRESO,
			historia: CLAVE_STORAGE_HISTORIA,
			dialogos: CLAVE_STORAGE_DIALOGOS,
		},
		jugador: opciones.jugador ?? jugadorCompartido,
		onSalirPuerta: (destino, jugador) => {
			jugadorCompartido = jugador;
			if (REGISTRO_ESCENARIOS.has(destino)) {
				cargarEscenario(destino, { jugador });
			} else {
				console.log(`Salida solicitada hacia "${destino}" (escenario aún no registrado).`);
			}
		},
	});

	jugadorCompartido = escenarioActual.jugador ?? jugadorCompartido;
}

function puntoEnRect(px, py, rect) {
	return (
		px >= rect.x &&
		px <= rect.x + rect.ancho &&
		py >= rect.y &&
		py <= rect.y + rect.alto
	);
}

function dibujarDialogoDebugLimpieza() {
	const dw = 460;
	const dh = 186;
	const dx = canvas.width / 2 - dw / 2;
	const dy = canvas.height / 2 - dh / 2;

	ctx.save();
	ctx.fillStyle = "rgba(0, 0, 0, 0.74)";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	ctx.fillStyle = "#0f172a";
	ctx.fillRect(dx, dy, dw, dh);
	ctx.strokeStyle = "#f59e0b";
	ctx.lineWidth = 2;
	ctx.strokeRect(dx, dy, dw, dh);

	ctx.fillStyle = "#fbbf24";
	ctx.font = "bold 12px sans-serif";
	ctx.textAlign = "center";
	ctx.fillText("MODO DEBUG - RESET TOTAL", canvas.width / 2, dy + 26);

	ctx.fillStyle = "#f8fafc";
	ctx.font = "bold 15px sans-serif";
	ctx.fillText("¿Limpiar inventario, cofre, progreso, historia y diálogos?", canvas.width / 2, dy + 58);

	ctx.fillStyle = "#cbd5e1";
	ctx.font = "12px sans-serif";
	ctx.fillText("Borra localStorage de debug antes de deploy. En deploy no aparece.", canvas.width / 2, dy + 84);

	const gap = 24;
	const siX = canvas.width / 2 - botonLimpiarSi.ancho - gap / 2;
	const noX = canvas.width / 2 + gap / 2;
	const by = dy + 118;

	botonLimpiarSi = { x: siX, y: by, ancho: 124, alto: 36 };
	botonLimpiarNo = { x: noX, y: by, ancho: 124, alto: 36 };

	ctx.fillStyle = "#dc2626";
	ctx.fillRect(siX, by, botonLimpiarSi.ancho, botonLimpiarSi.alto);
	ctx.fillStyle = "#334155";
	ctx.fillRect(noX, by, botonLimpiarNo.ancho, botonLimpiarNo.alto);

	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 13px sans-serif";
	ctx.textBaseline = "middle";
	ctx.fillText("Sí, resetear", siX + botonLimpiarSi.ancho / 2, by + botonLimpiarSi.alto / 2);
	ctx.fillText("No, conservar", noX + botonLimpiarNo.ancho / 2, by + botonLimpiarNo.alto / 2);
	ctx.restore();
}

cargarEscenario("casa");

canvas.addEventListener("click", (e) => {
	const rect = canvas.getBoundingClientRect();
	const px = (e.clientX - rect.left) * (canvas.width / rect.width);
	const py = (e.clientY - rect.top) * (canvas.height / rect.height);

	if (mostrarDialogoLimpieza) {
		if (puntoEnRect(px, py, botonLimpiarSi)) {
			limpiarTodoDebug();
			mostrarDialogoLimpieza = false;
		} else if (puntoEnRect(px, py, botonLimpiarNo)) {
			mostrarDialogoLimpieza = false;
		}
		return;
	}

	escenarioActual?.manejarClick?.(px, py);
});

window.addEventListener("keydown", (e) => {
	const key = e.key.toLowerCase();

	if (mostrarDialogoLimpieza) {
		e.preventDefault();
		if (key === "enter" || key === "y" || key === "s") {
			limpiarTodoDebug();
			mostrarDialogoLimpieza = false;
		} else if (key === "escape" || key === "n") {
			mostrarDialogoLimpieza = false;
		}
		return;
	}

	if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
		e.preventDefault();
	}
	escenarioActual?.manejarKeyDown?.(key);
});

window.addEventListener("keyup", (e) => {
	escenarioActual?.manejarKeyUp?.(e.key.toLowerCase());
});

window.addEventListener("blur", () => {
	escenarioActual?.limpiarEntradas?.();
});

let ultimoTiempo = performance.now();

function loop(ahora) {
	const dt = Math.min(0.05, (ahora - ultimoTiempo) / 1000);
	ultimoTiempo = ahora;

	ctx.clearRect(0, 0, canvas.width, canvas.height);

	if (!mostrarDialogoLimpieza) {
		escenarioActual?.actualizar?.(dt);
	}
	escenarioActual?.dibujar?.(ctx);

	if (mostrarDialogoLimpieza) {
		dibujarDialogoDebugLimpieza();
	}

	requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

export { cargarEscenario, registrarEscenario, limpiarTodoDebug };
