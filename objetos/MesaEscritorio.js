// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_ESCRITORIO = Object.freeze({
	MADERA: "Madera",
	ROBLE: "Roble",
	NOGAL: "Nogal",
});

export const ESTILO_ESCRITORIO = Object.freeze({
	VELA: "vela",
	LECTURA: "lectura",
});

export const COLORES_ESCRITORIO = Object.freeze({
	[TIPO_ESCRITORIO.MADERA]: {
		madera: "#6b4226",
		papel: "#f4e8c1",
		llama: "#fff7d6",
	},
	[TIPO_ESCRITORIO.ROBLE]: {
		madera: "#8b5a2b",
		papel: "#efe5c8",
		llama: "#ffedd5",
	},
	[TIPO_ESCRITORIO.NOGAL]: {
		madera: "#4a3222",
		papel: "#e6dcc2",
		llama: "#fde68a",
	},
});

export class MesaEscritorio extends Element {
	tipo = TIPO_ESCRITORIO.MADERA;
	estilo = ESTILO_ESCRITORIO.VELA;
	paleta = COLORES_ESCRITORIO[TIPO_ESCRITORIO.MADERA];
	tiempo = 0;

	constructor(
		x,
		y,
		z,
		ancho = 112,
		alto = 54,
		colores = COLORES_ESCRITORIO[TIPO_ESCRITORIO.MADERA],
		tipo = TIPO_ESCRITORIO.MADERA,
		estilo = ESTILO_ESCRITORIO.VELA
	) {
		const paletaResuelta = MesaEscritorio.#resolverPaleta(colores, tipo);
		const listaColores = [paletaResuelta.madera, paletaResuelta.papel];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.estilo = estilo;
		this.paleta = paletaResuelta;
	}

	static #resolverPaleta(colores, tipo) {
		const base = COLORES_ESCRITORIO[tipo] ?? COLORES_ESCRITORIO[TIPO_ESCRITORIO.MADERA];
		if (!colores) return base;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				madera: colores.madera ?? base.madera,
				papel: colores.papel ?? base.papel,
				llama: colores.llama ?? base.llama,
			};
		}
		if (Array.isArray(colores) && colores.length >= 2) {
			return { ...base, madera: colores[0], papel: colores[1] };
		}
		return base;
	}

	actualizar(dt = 0.016) {
		this.tiempo += Math.max(0, dt);
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const { madera, papel, llama } = this.paleta;

		ctx.save();

		ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
		ctx.fillRect(this.x + 3, this.y + 4, this.ancho, this.alto);

		ctx.fillStyle = madera;
		ctx.fillRect(this.x, this.y, this.ancho, this.alto);
		ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		// Pergamino / libreta
		ctx.fillStyle = papel;
		ctx.fillRect(this.x + 14, this.y + 12, 28, 22);

		if (this.estilo === ESTILO_ESCRITORIO.LECTURA) {
			ctx.fillStyle = "#8b2635";
			ctx.fillRect(this.x + 50, this.y + 16, 16, 14);
		}

		// Vela parpadeante
		const vx = this.x + this.ancho - 24;
		const vy = this.y + this.alto / 2;
		const radioLuz = 12 + Math.sin(this.tiempo * 9) * 2.2;

		const glow = ctx.createRadialGradient(vx, vy, 1, vx, vy, radioLuz);
		glow.addColorStop(0, "rgba(255, 220, 120, 0.85)");
		glow.addColorStop(1, "rgba(255, 160, 40, 0)");
		ctx.fillStyle = glow;
		ctx.beginPath();
		ctx.arc(vx, vy, radioLuz, 0, Math.PI * 2);
		ctx.fill();

		ctx.fillStyle = llama;
		ctx.beginPath();
		ctx.arc(vx, vy, 3, 0, Math.PI * 2);
		ctx.fill();

		ctx.restore();
	}
}
