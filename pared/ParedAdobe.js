// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_ADOBE = Object.freeze({
	TRADICIONAL: "Tradicional",
	PAJA: "Paja",
	ARCILLA_ROJA: "Arcilla Roja",
	CAL: "Cal",
});

export const ACABADO_ADOBE = Object.freeze({
	RUSTICO: "rustico",
	SUAVIZADO: "suavizado",
	ENCALADO: "encalado",
	SELLADO: "sellado",
});

export const APAREJO_ADOBE = Object.freeze({
	HILADA: "hilada",
	TRAVADO: "travado",
	VERTICAL: "vertical",
});

export const COLORES_ADOBE = Object.freeze({
	[TIPO_ADOBE.TRADICIONAL]: ["#c69267", "#b27c51", "#9b673f"],
	[TIPO_ADOBE.PAJA]: ["#d2a679", "#be8e61", "#a6764b"],
	[TIPO_ADOBE.ARCILLA_ROJA]: ["#b5654b", "#9d523a", "#83412c"],
	[TIPO_ADOBE.CAL]: ["#dfd4c3", "#cfc2ae", "#bdb09b"],
});

export class ParedAdobe extends Element {
	tipo = TIPO_ADOBE.TRADICIONAL;
	acabado = ACABADO_ADOBE.RUSTICO;
	filas = 6;
	columnas = 4;
	aparejo = APAREJO_ADOBE.TRAVADO;

	constructor(
		x,
		y,
		z,
		ancho,
		alto,
		colores = COLORES_ADOBE[TIPO_ADOBE.TRADICIONAL],
		tipo = TIPO_ADOBE.TRADICIONAL,
		acabado = ACABADO_ADOBE.RUSTICO,
		filas = 6,
		aparejo = APAREJO_ADOBE.TRAVADO,
		columnas = 4
	) {
		const listaColores =
			Array.isArray(colores) && colores.length > 0
				? colores
				: COLORES_ADOBE[tipo] ?? COLORES_ADOBE[TIPO_ADOBE.TRADICIONAL];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.acabado = acabado;
		this.filas = Math.max(1, Number(filas) || 1);
		this.columnas = Math.max(1, Number(columnas) || 1);
		this.aparejo = aparejo;
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const colores =
			Array.isArray(this.colores) && this.colores.length > 0
				? this.colores
				: COLORES_ADOBE[this.tipo] ?? COLORES_ADOBE[TIPO_ADOBE.TRADICIONAL];

		const totalFilas = Math.max(1, Math.floor(this.filas));
		const totalCols = Math.max(1, Math.floor(this.columnas));
		const junta = Math.max(1.5, Math.min(this.ancho, this.alto) * 0.012);

		ctx.save();

		// Recorte al área de la pared
		ctx.beginPath();
		ctx.rect(this.x, this.y, this.ancho, this.alto);
		ctx.clip();

		// Mortero / junta base
		ctx.fillStyle = "#8d7b68";
		ctx.fillRect(this.x, this.y, this.ancho, this.alto);

		if (this.aparejo === APAREJO_ADOBE.VERTICAL) {
			const anchoBloque = this.ancho / totalCols;
			const altoBloque = this.alto / totalFilas;

			for (let c = 0; c < totalCols; c++) {
				const offsetCol = (c % 2) * (altoBloque * 0.5);
				const bx = this.x + c * anchoBloque;

				for (let f = -1; f <= totalFilas; f++) {
					const by = this.y + f * altoBloque + offsetCol;
					this.#dibujarBloque(
						ctx,
						bx + junta * 0.5,
						by + junta * 0.5,
						anchoBloque - junta,
						altoBloque - junta,
						colores,
						f,
						c
					);
				}
			}
		} else {
			const altoBloque = this.alto / totalFilas;
			const anchoBloque = this.ancho / totalCols;

			for (let f = 0; f < totalFilas; f++) {
				const offsetFila =
					this.aparejo === APAREJO_ADOBE.TRAVADO && f % 2 === 1
						? anchoBloque * 0.5
						: 0;
				const by = this.y + f * altoBloque;

				for (let c = -1; c <= totalCols; c++) {
					const bx = this.x + c * anchoBloque + offsetFila;
					this.#dibujarBloque(
						ctx,
						bx + junta * 0.5,
						by + junta * 0.5,
						anchoBloque - junta,
						altoBloque - junta,
						colores,
						f,
						c
					);
				}
			}
		}

		// Efecto del acabado superficial
		this.#aplicarAcabado(ctx);

		// Borde exterior de la pared
		ctx.strokeStyle = "rgba(43, 27, 18, 0.45)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		ctx.restore();
	}

	#dibujarBloque(ctx, x, y, ancho, alto, colores, fila, col) {
		if (ancho <= 0 || alto <= 0) return;

		const semilla = Math.abs(Math.floor(fila * 11 + col * 17));
		const colorBase = colores[semilla % colores.length];
		const colorDetalle = colores[(semilla + 1) % colores.length];

		ctx.fillStyle = colorBase;
		ctx.fillRect(x, y, ancho, alto);

		// Fibras de paja / granulado sutil del adobe
		ctx.save();
		ctx.beginPath();
		ctx.rect(x, y, ancho, alto);
		ctx.clip();

		ctx.strokeStyle = colorDetalle;
		ctx.globalAlpha = 0.28;
		ctx.lineWidth = 1;

		const trazos = 3;
		for (let i = 0; i < trazos; i++) {
			const px = x + ((semilla * 13 + i * 29) % Math.max(1, Math.floor(ancho)));
			const py = y + ((semilla * 7 + i * 19) % Math.max(1, Math.floor(alto)));
			ctx.beginPath();
			ctx.moveTo(px, py);
			ctx.lineTo(px + Math.min(12, ancho * 0.25), py + (i % 2 === 0 ? 2 : -2));
			ctx.stroke();
		}

		// Sombra inferior y luz superior ligera por bloque
		ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
		ctx.fillRect(x, y, ancho, 2);
		ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
		ctx.fillRect(x, y + alto - 2, ancho, 2);

		ctx.restore();
	}

	#aplicarAcabado(ctx) {
		switch (this.acabado) {
			case ACABADO_ADOBE.ENCALADO: {
				ctx.fillStyle = "rgba(250, 246, 238, 0.26)";
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
			case ACABADO_ADOBE.SUAVIZADO: {
				ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
			case ACABADO_ADOBE.SELLADO: {
				const grad = ctx.createLinearGradient(
					this.x,
					this.y,
					this.x + this.ancho,
					this.y + this.alto
				);
				grad.addColorStop(0, "rgba(255, 255, 255, 0.16)");
				grad.addColorStop(1, "rgba(40, 20, 10, 0.12)");
				ctx.fillStyle = grad;
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
			case ACABADO_ADOBE.RUSTICO:
			default: {
				ctx.fillStyle = "rgba(45, 25, 12, 0.08)";
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
		}
	}
}
