// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_VENTANA = Object.freeze({
	DIURNA: "Diurna",
	ATARDECER: "Atardecer",
	NOCTURNA: "Nocturna",
});

export const ESTILO_VENTANA = Object.freeze({
	CLASICA: "clasica",
	ARCO: "arco",
	DOBLE: "doble",
});

export const COLORES_VENTANA = Object.freeze({
	[TIPO_VENTANA.DIURNA]: {
		cielo: "#87ceeb",
		marco: "#4b3621",
		luz: [255, 236, 185],
	},
	[TIPO_VENTANA.ATARDECER]: {
		cielo: "#f4a261",
		marco: "#3e2723",
		luz: [255, 196, 130],
	},
	[TIPO_VENTANA.NOCTURNA]: {
		cielo: "#2c3e50",
		marco: "#2b2118",
		luz: [155, 195, 255],
	},
});

export class VentanaLuz extends Element {
	tipo = TIPO_VENTANA.DIURNA;
	estilo = ESTILO_VENTANA.CLASICA;
	paleta = COLORES_VENTANA[TIPO_VENTANA.DIURNA];
	largoLuz = 135;
	intensidadLuz = 0.28;
	tiempo = 0;

	constructor(
		x,
		y,
		z,
		ancho,
		alto,
		colores = COLORES_VENTANA[TIPO_VENTANA.DIURNA],
		tipo = TIPO_VENTANA.DIURNA,
		estilo = ESTILO_VENTANA.CLASICA,
		largoLuz = 135,
		intensidadLuz = 0.28
	) {
		const paletaResuelta = VentanaLuz.#resolverPaleta(colores, tipo);
		const listaColores = [paletaResuelta.cielo, paletaResuelta.marco];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.estilo = estilo;
		this.paleta = paletaResuelta;
		this.largoLuz = largoLuz;
		this.intensidadLuz = intensidadLuz;
	}

	static #resolverPaleta(colores, tipo) {
		const base = COLORES_VENTANA[tipo] ?? COLORES_VENTANA[TIPO_VENTANA.DIURNA];
		if (!colores) return base;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				cielo: colores.cielo ?? base.cielo,
				marco: colores.marco ?? base.marco,
				luz: Array.isArray(colores.luz) && colores.luz.length === 3 ? colores.luz : base.luz,
			};
		}
		if (Array.isArray(colores) && colores.length >= 2) {
			return { ...base, cielo: colores[0], marco: colores[1] };
		}
		return base;
	}

	actualizar(dt = 0.016) {
		this.tiempo += Math.max(0, dt);
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const { cielo, marco, luz } = this.paleta;
		const [r, g, b] = luz;
		const pulso = 0.92 + Math.sin(this.tiempo * 1.4) * 0.08;

		ctx.save();

		// Haz de luz proyectado hacia el interior
		const grad = ctx.createLinearGradient(0, this.y + this.alto, 0, this.y + this.alto + this.largoLuz);
		grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${this.intensidadLuz * pulso})`);
		grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

		ctx.fillStyle = grad;
		ctx.beginPath();
		ctx.moveTo(this.x + 6, this.y + this.alto);
		ctx.lineTo(this.x + this.ancho - 6, this.y + this.alto);
		ctx.lineTo(this.x + this.ancho + 24, this.y + this.alto + this.largoLuz);
		ctx.lineTo(this.x - 24, this.y + this.alto + this.largoLuz);
		ctx.closePath();
		ctx.fill();

		// Marco y cristal
		ctx.fillStyle = marco;
		ctx.fillRect(this.x, this.y, this.ancho, this.alto);

		const pad = 5;
		ctx.fillStyle = cielo;
		ctx.fillRect(this.x + pad, this.y + pad, this.ancho - pad * 2, this.alto - pad * 2);

		// Travesaños
		ctx.fillStyle = marco;
		if (this.estilo === ESTILO_VENTANA.DOBLE) {
			const tercio = (this.ancho - pad * 2) / 3;
			ctx.fillRect(this.x + pad + tercio, this.y + pad, 3, this.alto - pad * 2);
			ctx.fillRect(this.x + pad + tercio * 2, this.y + pad, 3, this.alto - pad * 2);
		} else {
			ctx.fillRect(this.x + this.ancho / 2 - 2, this.y + pad, 4, this.alto - pad * 2);
		}
		ctx.fillRect(this.x + pad, this.y + this.alto / 2 - 2, this.ancho - pad * 2, 4);

		ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		ctx.restore();
	}
}
