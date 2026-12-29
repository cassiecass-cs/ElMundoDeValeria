// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_BURO_PECES = Object.freeze({
	MADERA: "Madera",
	OSCURO: "Oscuro",
	CLARO: "Claro",
});

export const ESTILO_BURO_PECES = Object.freeze({
	CLASICA: "clasica",
	PLANTADA: "plantada",
});

export const COLORES_BURO_PECES = Object.freeze({
	[TIPO_BURO_PECES.MADERA]: {
		madera: ["#6e472b", "#56351f"],
		agua: "#46a6b8",
		peces: ["#ff7b54", "#ffd166"],
	},
	[TIPO_BURO_PECES.OSCURO]: {
		madera: ["#3d2a20", "#2a1c15"],
		agua: "#348aa7",
		peces: ["#ff9f1c", "#ffbf69"],
	},
	[TIPO_BURO_PECES.CLARO]: {
		madera: ["#a67c52", "#8a623c"],
		agua: "#5bc0be",
		peces: ["#f25f5c", "#ffe066"],
	},
});

export class BuroPecera extends Element {
	tipo = TIPO_BURO_PECES.MADERA;
	estilo = ESTILO_BURO_PECES.CLASICA;
	paleta = COLORES_BURO_PECES[TIPO_BURO_PECES.MADERA];
	tiempo = 0;

	peces = [
		{ x: 0.25, y: 0.45, vel: 0.28, dir: 1 },
		{ x: 0.72, y: 0.68, vel: 0.2, dir: -1 },
	];
	burbujas = [
		{ x: 0.35, fase: 0 },
		{ x: 0.65, fase: 1.7 },
	];

	constructor(
		x,
		y,
		z,
		ancho = 54,
		alto = 54,
		colores = COLORES_BURO_PECES[TIPO_BURO_PECES.MADERA],
		tipo = TIPO_BURO_PECES.MADERA,
		estilo = ESTILO_BURO_PECES.CLASICA
	) {
		const paletaResuelta = BuroPecera.#resolverPaleta(colores, tipo);
		const listaColores = [paletaResuelta.madera[0], paletaResuelta.agua];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.estilo = estilo;
		this.paleta = paletaResuelta;
	}

	static #resolverPaleta(colores, tipo) {
		const base = COLORES_BURO_PECES[tipo] ?? COLORES_BURO_PECES[TIPO_BURO_PECES.MADERA];
		if (!colores) return base;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				madera: Array.isArray(colores.madera) && colores.madera.length ? colores.madera : base.madera,
				agua: colores.agua ?? base.agua,
				peces: Array.isArray(colores.peces) && colores.peces.length ? colores.peces : base.peces,
			};
		}
		if (Array.isArray(colores) && colores.length >= 2) {
			return { ...base, madera: [colores[0], colores[0]], agua: colores[1] };
		}
		return base;
	}

	actualizar(dt = 0.016) {
		const d = Math.max(0, dt);
		this.tiempo += d;

		for (const pez of this.peces) {
			pez.x += pez.dir * pez.vel * d;
			if (pez.x > 0.88) {
				pez.x = 0.88;
				pez.dir = -1;
			} else if (pez.x < 0.12) {
				pez.x = 0.12;
				pez.dir = 1;
			}
		}
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const { madera, agua, peces } = this.paleta;

		ctx.save();

		// Sombra y mueble
		ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
		ctx.fillRect(this.x + 3, this.y + 4, this.ancho, this.alto);

		ctx.fillStyle = madera[0];
		ctx.fillRect(this.x, this.y, this.ancho, this.alto);
		ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		// Pecera
		const pad = 7;
		const px = this.x + pad;
		const py = this.y + pad;
		const pw = this.ancho - pad * 2;
		const ph = this.alto - pad * 2;

		ctx.fillStyle = agua;
		ctx.fillRect(px, py, pw, ph);

		if (this.estilo === ESTILO_BURO_PECES.PLANTADA) {
			ctx.fillStyle = "#2d6a4f";
			ctx.fillRect(px + 4, py + ph - 11, 5, 10);
			ctx.fillRect(px + pw - 10, py + ph - 13, 5, 12);
		}

		// Peces animados
		this.peces.forEach((pez, idx) => {
			const zx = px + pez.x * pw;
			const zy = py + (pez.y + Math.sin(this.tiempo * 3 + pez.x * 10) * 0.06) * ph;

			ctx.fillStyle = peces[idx % peces.length];
			ctx.beginPath();
			ctx.ellipse(zx, zy, 5, 2.8, 0, 0, Math.PI * 2);
			ctx.fill();

			ctx.beginPath();
			ctx.moveTo(zx - pez.dir * 4, zy);
			ctx.lineTo(zx - pez.dir * 9, zy - 3);
			ctx.lineTo(zx - pez.dir * 9, zy + 3);
			ctx.closePath();
			ctx.fill();
		});

		// Burbujas
		ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
		for (const b of this.burbujas) {
			const progreso = (this.tiempo * 0.45 + b.fase) % 1;
			const bx = px + b.x * pw;
			const by = py + ph - progreso * (ph - 4);
			ctx.beginPath();
			ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
			ctx.fill();
		}

		// Cristal
		ctx.strokeStyle = "rgba(220, 248, 255, 0.72)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(px, py, pw, ph);

		ctx.restore();
	}
}
