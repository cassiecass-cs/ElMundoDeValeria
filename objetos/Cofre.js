// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_COFRE = Object.freeze({
	MADERA: "Madera",
	HIERRO: "Hierro",
	DORADO: "Dorado",
});

export const ESTADO_COFRE = Object.freeze({
	CERRADO: "cerrado",
	ABIERTO: "abierto",
});

export const COLORES_COFRE = Object.freeze({
	[TIPO_COFRE.MADERA]: {
		madera: ["#7a4423", "#522b14"],
		herraje: "#d4af37",
		interior: "#ffd75a",
	},
	[TIPO_COFRE.HIERRO]: {
		madera: ["#4a4e54", "#2f3237"],
		herraje: "#9aa5b1",
		interior: "#7dd3fc",
	},
	[TIPO_COFRE.DORADO]: {
		madera: ["#9c6621", "#6b4212"],
		herraje: "#fde047",
		interior: "#fef08a",
	},
});

export class Cofre extends Element {
	tipo = TIPO_COFRE.MADERA;
	estado = ESTADO_COFRE.CERRADO;
	paleta = COLORES_COFRE[TIPO_COFRE.MADERA];

	progresoApertura = 0;
	objetivoApertura = 0;
	velocidadAnimacion = 4.5;

	constructor(
		x,
		y,
		z,
		ancho = 58,
		alto = 40,
		colores = COLORES_COFRE[TIPO_COFRE.MADERA],
		tipo = TIPO_COFRE.MADERA,
		estado = ESTADO_COFRE.CERRADO
	) {
		const paletaResuelta = Cofre.#resolverPaleta(colores, tipo);
		const listaColores = [...paletaResuelta.madera];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.paleta = paletaResuelta;
		this.setEstado(estado, true);
	}

	static #resolverPaleta(colores, tipo) {
		const base = COLORES_COFRE[tipo] ?? COLORES_COFRE[TIPO_COFRE.MADERA];
		if (!colores) return base;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				madera: Array.isArray(colores.madera) && colores.madera.length ? colores.madera : base.madera,
				herraje: colores.herraje ?? base.herraje,
				interior: colores.interior ?? base.interior,
			};
		}
		if (Array.isArray(colores) && colores.length >= 2) {
			return { ...base, madera: [colores[0], colores[1]] };
		}
		return base;
	}

	setEstado(estado, instantaneo = false) {
		this.estado = estado;
		this.objetivoApertura = estado === ESTADO_COFRE.ABIERTO ? 1 : 0;
		if (instantaneo) {
			this.progresoApertura = this.objetivoApertura;
		}
	}

	alternar() {
		if (this.objetivoApertura > 0) {
			this.setEstado(ESTADO_COFRE.CERRADO, false);
		} else {
			this.setEstado(ESTADO_COFRE.ABIERTO, false);
		}
	}

	actualizar(dt = 0.016) {
		const paso = this.velocidadAnimacion * Math.max(0, dt);
		if (this.progresoApertura < this.objetivoApertura) {
			this.progresoApertura = Math.min(this.objetivoApertura, this.progresoApertura + paso);
		} else if (this.progresoApertura > this.objetivoApertura) {
			this.progresoApertura = Math.max(this.objetivoApertura, this.progresoApertura - paso);
		}
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const { madera, herraje, interior } = this.paleta;
		const apertura = this.progresoApertura * (this.alto * 0.38);

		ctx.save();

		// Base
		ctx.fillStyle = madera[1] ?? madera[0];
		ctx.fillRect(this.x, this.y + apertura * 0.4, this.ancho, this.alto - apertura * 0.4);

		// Interior al abrirse
		if (this.progresoApertura > 0.05) {
			ctx.fillStyle = interior;
			ctx.globalAlpha = 0.85 * this.progresoApertura;
			ctx.fillRect(this.x + 5, this.y + apertura * 0.45, this.ancho - 10, 9);
			ctx.globalAlpha = 1;
		}

		// Tapa
		ctx.fillStyle = madera[0];
		ctx.fillRect(this.x, this.y - apertura * 0.35, this.ancho, this.alto * 0.55);

		// Herrajes
		ctx.fillStyle = herraje;
		ctx.fillRect(this.x + 8, this.y - apertura * 0.35, 5, this.alto * 0.9);
		ctx.fillRect(this.x + this.ancho - 13, this.y - apertura * 0.35, 5, this.alto * 0.9);
		ctx.fillRect(this.x + this.ancho / 2 - 4, this.y + this.alto * 0.38, 8, 8);

		ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		ctx.restore();
	}
}
