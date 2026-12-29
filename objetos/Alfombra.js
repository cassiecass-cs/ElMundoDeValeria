// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_ALFOMBRA = Object.freeze({
	PERSA: "Persa",
	RUSTICA: "Rustica",
	LANA: "Lana",
	MODERNA: "Moderna",
});

export const ESTILO_ALFOMBRA = Object.freeze({
	MEDALLON: "medallon",
	LISA: "lisa",
	RAYAS: "rayas",
	BORDADA: "bordada",
});

export const COLORES_ALFOMBRA = Object.freeze({
	[TIPO_ALFOMBRA.PERSA]: {
		base: ["#7c2d2a", "#9c3d38", "#b85a4a"],
		borde: "#3d1816",
		fleco: "#d8cbb8",
	},
	[TIPO_ALFOMBRA.RUSTICA]: {
		base: ["#8f6b4b", "#735439", "#593f29"],
		borde: "#3e2b1b",
		fleco: "#cfc2ad",
	},
	[TIPO_ALFOMBRA.LANA]: {
		base: ["#c9bea9", "#b3a68e", "#9a8c74"],
		borde: "#6e624f",
		fleco: "#e6dfd3",
	},
	[TIPO_ALFOMBRA.MODERNA]: {
		base: ["#364f6b", "#2a3e54", "#4e6d8c"],
		borde: "#1b2836",
		fleco: "#cbd5e1",
	},
});

export class Alfombra extends Element {
	tipo = TIPO_ALFOMBRA.PERSA;
	estilo = ESTILO_ALFOMBRA.MEDALLON;
	paleta = COLORES_ALFOMBRA[TIPO_ALFOMBRA.PERSA];
	colorBorde = "#3d1816";
	colorFleco = "#d8cbb8";

	constructor(
		x,
		y,
		z,
		ancho,
		alto,
		colores = COLORES_ALFOMBRA[TIPO_ALFOMBRA.PERSA],
		tipo = TIPO_ALFOMBRA.PERSA,
		estilo = ESTILO_ALFOMBRA.MEDALLON,
		colorBorde = null,
		colorFleco = null
	) {
		const paletaResuelta = Alfombra.#resolverPaleta(colores, tipo);
		const listaColores = [...paletaResuelta.base];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.estilo = estilo;
		this.paleta = paletaResuelta;
		this.colorBorde = colorBorde ?? paletaResuelta.borde;
		this.colorFleco = colorFleco ?? paletaResuelta.fleco;
	}

	static #resolverPaleta(colores, tipo) {
		const basePaleta = COLORES_ALFOMBRA[tipo] ?? COLORES_ALFOMBRA[TIPO_ALFOMBRA.PERSA];

		if (!colores) return basePaleta;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				base: Array.isArray(colores.base) && colores.base.length ? colores.base : basePaleta.base,
				borde: colores.borde ?? basePaleta.borde,
				fleco: colores.fleco ?? basePaleta.fleco,
			};
		}
		if (Array.isArray(colores) && colores.length > 0) {
			return {
				...basePaleta,
				base: colores,
			};
		}
		return basePaleta;
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const [base, interior, acento] = this.paleta.base;

		ctx.save();

		// Flecos laterales
		ctx.fillStyle = this.colorFleco;
		const fleco = 6;
		for (let y = this.y + 4; y < this.y + this.alto - 4; y += 6) {
			ctx.fillRect(this.x - fleco, y, fleco, 2);
			ctx.fillRect(this.x + this.ancho, y, fleco, 2);
		}

		// Marco exterior
		ctx.fillStyle = this.colorBorde;
		ctx.fillRect(this.x, this.y, this.ancho, this.alto);

		// Cuerpo interior
		const pad = Math.max(6, Math.min(this.ancho, this.alto) * 0.08);
		ctx.fillStyle = base;
		ctx.fillRect(this.x + pad, this.y + pad, this.ancho - pad * 2, this.alto - pad * 2);

		if (this.estilo === ESTILO_ALFOMBRA.MEDALLON) {
			ctx.strokeStyle = acento ?? interior ?? base;
			ctx.lineWidth = 2;
			ctx.strokeRect(this.x + pad * 2, this.y + pad * 2, this.ancho - pad * 4, this.alto - pad * 4);

			ctx.fillStyle = interior ?? base;
			ctx.beginPath();
			ctx.ellipse(
				this.x + this.ancho / 2,
				this.y + this.alto / 2,
				Math.max(8, (this.ancho - pad * 5) * 0.28),
				Math.max(8, (this.alto - pad * 5) * 0.28),
				0,
				0,
				Math.PI * 2
			);
			ctx.fill();
		} else if (this.estilo === ESTILO_ALFOMBRA.RAYAS) {
			const franjas = 5;
			const paso = (this.alto - pad * 2) / franjas;
			for (let i = 0; i < franjas; i++) {
				ctx.fillStyle = this.paleta.base[i % this.paleta.base.length];
				ctx.fillRect(this.x + pad, this.y + pad + i * paso, this.ancho - pad * 2, paso * 0.7);
			}
		} else if (this.estilo === ESTILO_ALFOMBRA.BORDADA) {
			ctx.strokeStyle = acento ?? interior ?? base;
			ctx.lineWidth = 2;
			ctx.strokeRect(this.x + pad * 1.6, this.y + pad * 1.6, this.ancho - pad * 3.2, this.alto - pad * 3.2);
		}

		ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		ctx.restore();
	}
}
