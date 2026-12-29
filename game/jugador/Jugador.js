// Extensión de juego sobre la clase central Estudiente
import {
	Estudiente,
	SEXO_ESTUDIANTE,
	ESTILO_UNIFORME,
	ESTILO_CABELLO,
	TONOS_PIEL,
	COLORES_CABELLO,
	COLORES_UNIFORME,
} from "../../jugador/Estudiante.js";
import { Lapiz, TIPO_LAPIZ, COLORES_LAPIZ } from "../../objetos/Lapiz.js";
import { Diario, TIPO_DIARIO, COLORES_DIARIO } from "../../objetos/Diario.js";
import { Pluma, TIPO_PLUMA, COLORES_PLUMA } from "../../objetos/Pluma.js";
import { Celular, TIPO_CELULAR, COLORES_CELULAR } from "../../objetos/Celular.js";

export {
	SEXO_ESTUDIANTE,
	ESTILO_UNIFORME,
	ESTILO_CABELLO,
	TONOS_PIEL,
	COLORES_CABELLO,
	COLORES_UNIFORME,
};

export const CAPACIDAD_MANOS = 2;
export const CAPACIDAD_BOLSILLOS = 4;
export const CAPACIDAD_MOCHILA = 10;

export function crearObjetoPorId(id, tipo = null) {
	switch (id) {
		case "lapiz":
			return new Lapiz(0, 0, 1.5, 28, 28, COLORES_LAPIZ[tipo ?? TIPO_LAPIZ.GRAFITO], tipo ?? TIPO_LAPIZ.GRAFITO);
		case "diario":
			return new Diario(0, 0, 1.5, 28, 28, COLORES_DIARIO[tipo ?? TIPO_DIARIO.CLASICO], tipo ?? TIPO_DIARIO.CLASICO);
		case "pluma":
			return new Pluma(0, 0, 1.5, 28, 28, COLORES_PLUMA[tipo ?? TIPO_PLUMA.TINTA_AZUL], tipo ?? TIPO_PLUMA.TINTA_AZUL);
		case "celular":
			return new Celular(0, 0, 1.5, 28, 28, COLORES_CELULAR[tipo ?? TIPO_CELULAR.SMARTPHONE], tipo ?? TIPO_CELULAR.SMARTPHONE);
		default:
			return null;
	}
}

export function serializarObjeto(item) {
	if (!item || typeof item !== "object") return null;
	return {
		id: item.id,
		tipo: item.tipo ?? null,
	};
}

export function hidratarObjeto(data) {
	if (!data || typeof data !== "object") return null;
	return crearObjetoPorId(data.id, data.tipo ?? null);
}

export class Jugador extends Estudiente {
	manos = [];
	bolsillos = [];
	mochila = [];

	capacidadManos = CAPACIDAD_MANOS;
	capacidadBolsillos = CAPACIDAD_BOLSILLOS;
	capacidadMochila = CAPACIDAD_MOCHILA;

	dinero = 0;
	puntos = 0;
	vidas = 100;
	maxVidas = 100;
	maxEnergia = 100;
	estadoJuego = "activo"; // "activo" | "durmiendo" | "interactuando" | "bloqueado"
	interactivoCercano = null;

	constructor(
		x,
		y,
		z,
		ancho = 38,
		alto = 44,
		colores = COLORES_UNIFORME[ESTILO_UNIFORME.FORMAL],
		sexo = SEXO_ESTUDIANTE.MUJER,
		uniforme = ESTILO_UNIFORME.FORMAL,
		caracteristicas = {},
		nombre = "Valeria",
		edad = 9,
		opcionesJuego = {}
	) {
		super(
			x,
			y,
			z,
			ancho,
			alto,
			colores,
			sexo,
			uniforme,
			caracteristicas,
			nombre,
			edad
		);

		this.capacidadManos = opcionesJuego.capacidadManos ?? CAPACIDAD_MANOS;
		this.capacidadBolsillos = opcionesJuego.capacidadBolsillos ?? CAPACIDAD_BOLSILLOS;
		this.capacidadMochila = opcionesJuego.capacidadMochila ?? CAPACIDAD_MOCHILA;

		this.manos = Array.isArray(opcionesJuego.manos)
			? opcionesJuego.manos.slice(0, this.capacidadManos).map(hidratarObjeto)
			: [null, null];

		this.bolsillos = Array.isArray(opcionesJuego.bolsillos)
			? opcionesJuego.bolsillos.slice(0, this.capacidadBolsillos).map(hidratarObjeto)
			: [crearObjetoPorId("lapiz"), null, null, null];

		this.mochila = Array.isArray(opcionesJuego.mochila)
			? opcionesJuego.mochila.slice(0, this.capacidadMochila).map(hidratarObjeto)
			: [crearObjetoPorId("diario"), null, null, null, null, null, null, null, null, null];

		this.#normalizarRanuras();

		this.dinero = opcionesJuego.dinero ?? 0;
		this.puntos = opcionesJuego.puntos ?? 0;
		this.maxVidas = opcionesJuego.maxVidas ?? 100;
		this.vidas = opcionesJuego.vidas ?? this.maxVidas;
		this.maxEnergia = 100;
	}

	#normalizarRanuras() {
		while (this.manos.length < this.capacidadManos) this.manos.push(null);
		while (this.bolsillos.length < this.capacidadBolsillos) this.bolsillos.push(null);
		while (this.mochila.length < this.capacidadMochila) this.mochila.push(null);
	}

	get inventario() {
		return [
			...this.manos.filter(Boolean),
			...this.bolsillos.filter(Boolean),
			...this.mochila.filter(Boolean),
		];
	}

	get capacidadInventario() {
		return this.capacidadManos + this.capacidadBolsillos + this.capacidadMochila;
	}

	obtenerContenedor(destino) {
		if (destino === "manos") return this.manos;
		if (destino === "bolsillos") return this.bolsillos;
		if (destino === "mochila") return this.mochila;
		return null;
	}

	buscarHuecoLibre(destino) {
		const cont = this.obtenerContenedor(destino);
		if (!cont) return -1;
		return cont.findIndex((item) => item === null);
	}

	guardarItem(item, preferencia = "mochila") {
		if (!item) return false;
		const orden =
			preferencia === "manos"
				? ["manos", "bolsillos", "mochila"]
				: preferencia === "bolsillos"
					? ["bolsillos", "mochila", "manos"]
					: ["mochila", "bolsillos", "manos"];

		for (const zona of orden) {
			const idx = this.buscarHuecoLibre(zona);
			if (idx !== -1) {
				this.obtenerContenedor(zona)[idx] = item;
				return true;
			}
		}
		return false;
	}

	agregarItem(item) {
		return this.guardarItem(item, "mochila");
	}

	eliminarItem(zona, indice) {
		const cont = this.obtenerContenedor(zona);
		if (!cont || indice < 0 || indice >= cont.length) return null;
		const eliminado = cont[indice];
		cont[indice] = null;
		return eliminado;
	}

	tieneItem(idItem) {
		return this.inventario.some((item) =>
			typeof item === "string" ? item === idItem : item?.id === idItem
		);
	}

	sumarPuntos(cantidad = 1) {
		this.puntos += cantidad;
	}

	setInteractivoCercano(entidad = null) {
		this.interactivoCercano = entidad;
	}

	recuperarTodo() {
		this.energia = this.maxEnergia;
		this.vidas = this.maxVidas;
	}

	dormir() {
		this.estadoJuego = "durmiendo";
		this.setVelocidadVector(0, 0);
		this.recuperarTodo();
	}

	despertar() {
		if (this.estadoJuego === "durmiendo") {
			this.estadoJuego = "activo";
		}
	}

	actualizarJuego(dt = 0.016) {
		const d = Math.max(0, dt);

		if (this.estadoJuego === "bloqueado" || this.estadoJuego === "durmiendo") {
			this.setVelocidadVector(0, 0);
			this.tiempoCaminata = 0;
			return;
		}

		if (this.estaCaminando) {
			this.tiempoCaminata += d * 12;
			this.energia = Math.max(0, this.energia - d * 1.2);
		} else {
			this.tiempoCaminata = 0;
			this.energia = Math.min(this.maxEnergia, this.energia + d * 3);
		}
	}

	dibujar(ctx) {
		super.dibujar(ctx);

		if (!ctx || !this.interactivoCercano || this.estadoJuego !== "activo") return;

		const etiqueta = this.interactivoCercano.etiqueta ?? "E";
		const cx = this.x + this.ancho / 2;
		const topY = this.y - 10;

		ctx.save();
		ctx.font = "bold 11px sans-serif";
		ctx.textAlign = "center";
		ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
		ctx.fillRect(cx - 12, topY - 11, 24, 14);
		ctx.fillStyle = "#f8fafc";
		ctx.fillText(etiqueta, cx, topY);
		ctx.restore();
	}
}
